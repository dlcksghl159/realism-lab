#!/usr/bin/env python3
"""Stream two pinned FUTO files and publish only verified aggregate tables."""

import argparse
import csv
import hashlib
import io
import json
from collections import Counter
from decimal import Decimal, Inexact, localcontext
from fractions import Fraction
from itertools import chain
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen


HERE = Path(__file__).resolve().parent
REVISION = "d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566"
BASE = f"https://huggingface.co/datasets/futo-org/swipe.futo.org/resolve/{REVISION}"
# Filename, size and SHA-256 from the pinned dataset tree. No train or dev split.
SOURCES = {
    "swipe1-test": ("test.jsonl", 269612671,
                    "d4e42e34ced1cae925a5ec94672bdaf48b4532598a1e39d72884f9c7b588721e"),
    "swipe2": ("swipe-2/swipe2.jsonl", 105042658,
               "c59beca97ba7014b3a882597208af115de0d38390960d1f91bb74153574dc967"),
}
ROWS = ("qwertyuiop", "asdfghjkl", "zxcvbnm")
KEYS = {key: (i, j) for i, row in enumerate(ROWS) for j, key in enumerate(row)}
GROUPS = ("ABA", "ABC", "adjacent", "farther")
PITCHES = tuple(map(Decimal, ("0.25", "0.5", "1", "2")))
SKIP = ("missing_word", "other_length", "nonletter_or_nonascii", "other_three",
        "two_same", "two_rows")
REJECT = ("missing_canvas", "invalid_canvas", "missing_data", "invalid_data",
          "short", "missing_txy", "invalid_txy", "reversed_time")
FLAGS = ("stationary", "tied_time", "outside_unit_square", "repeat_geometry")


class StudyError(ValueError):
    """A check failed, with a static message safe to display."""


def require(ok, reason):
    if not ok:
        raise StudyError(reason)


def unique_fields(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "Repeated JSON key")
    return obj


def parse(line):
    obj = json.loads(line, parse_float=Decimal, parse_int=Decimal,
                     parse_constant=Decimal, object_pairs_hook=unique_fields)
    require(isinstance(obj, dict), "Expected a JSON object")
    return obj


def category(word):
    if not isinstance(word, str):
        return "missing_word"
    if len(word) not in (2, 3):
        return "other_length"
    if not word.isascii() or not word.isalpha():
        return "nonletter_or_nonascii"
    letters = word.casefold()
    if len(letters) == 3:
        a, b, c = letters
        if a == c and a != b:
            return "ABA"
        return "ABC" if len(set(letters)) == 3 else "other_three"
    a, b = letters
    if a == b:
        return "two_same"
    (r, i), (s, j) = KEYS[a], KEYS[b]
    if r != s:
        return "two_rows"
    return "adjacent" if abs(i - j) == 1 else "farther"


def finite(value):
    return isinstance(value, Decimal) and value.is_finite()


def screen(obj):
    """Return the first exclusion reason, or a canvas and timed points."""
    w, h = obj.get("canvas_width"), obj.get("canvas_height")
    if w is None or h is None:
        return "missing_canvas"
    if not (finite(w) and finite(h) and w > 0 and h > 0):
        return "invalid_canvas"
    data = obj.get("data")
    if data is None:
        return "missing_data"
    if not isinstance(data, list):
        return "invalid_data"
    if len(data) < 2:
        return "short"
    points = []
    for p in data:
        if not isinstance(p, dict):
            return "invalid_txy"
        t, x, y = p.get("t"), p.get("x"), p.get("y")
        if t is None or x is None or y is None:
            return "missing_txy"
        if not (finite(t) and finite(x) and finite(y)):
            return "invalid_txy"
        if points and t < points[-1][0]:
            return "reversed_time"
        points.append((t, x, y))
    return w, h, points


def audit(path, seen):
    w, h, points = path
    if all(p[1:] == points[0][1:] for p in points):
        yield "stationary"
    if any(a[0] == b[0] for a, b in zip(points, points[1:])):
        yield "tied_time"
    if any(not (0 <= x <= 1 and 0 <= y <= 1) for _, x, y in points):
        yield "outside_unit_square"
    # Compare numeric values, including dimensions and timing. The transient set
    # never contains a prompt, session, contributor field or original sequence.
    digest = hashlib.sha256()
    for sample in chain(((w, h),), points):
        for value in sample:
            digest.update(str(value.normalize() if value else 0).encode("ascii") + b",")
    key = digest.digest()
    if key in seen:
        yield "repeat_geometry"
    seen.add(key)


def pixel_radii_squared(path):
    w, h, points = path
    _, x0, y0 = points[0]
    return [((x - x0) * w) ** 2 + ((y - y0) * h) ** 2 for _, x, y in points]


def normalized_radii_squared(path):
    """Independent calculation in fractions of a canvas width."""
    w, h, points = path
    ratio = Fraction(h) / Fraction(w)
    x0, y0 = map(Fraction, points[0][1:])
    return [(Fraction(x) - x0) ** 2 + ((Fraction(y) - y0) * ratio) ** 2
            for _, x, y in points]


def events(path):
    px = pixel_radii_squared(path)
    peak, end = max(px), px[-1]
    ref = normalized_radii_squared(path)
    for pitch in PITCHES:
        boundary = (path[0] * pitch / 10) ** 2
        ever, last = peak > boundary, end > boundary
        # Test each recorded point independently, including equality on return.
        limit = (Fraction(pitch) / 10) ** 2
        middle = any(r > limit for r in ref[1:-1])
        outside = ref[-1] > limit
        require(ever == (middle or outside) and last == outside and
                ever - last == (middle and not outside), "Radius checks disagree")
        yield pitch, ever, last


def scan(collection, observe):
    """Stream one file. Reject truncated, substituted or repeated downloads."""
    filename, size, sha256 = SOURCES[collection]
    received = 0
    checksum = hashlib.sha256()
    flow = Counter()
    quality = {g: Counter() for g in GROUPS}
    seen = set()
    with urlopen(f"{BASE}/{filename}", timeout=90) as stream:
        require(stream.status == 200 and stream.url.startswith("https://"), "Bad response")
        for line in stream:
            received += len(line)
            require(received <= size, "Oversized download")
            checksum.update(line)
            obj = parse(line)
            group = category(obj.get("word"))
            flow[group] += 1
            if group in quality:
                path = screen(obj)
                stats = quality[group]
                if isinstance(path, str):
                    stats[path] += 1
                else:
                    stats["valid"] += 1
                    stats.update(audit(path, seen))
                    observe(collection, group, path)
    require(received == size and checksum.hexdigest() == sha256, "File integrity failure")
    for group, stats in quality.items():
        require(stats["valid"] + sum(stats[k] for k in REJECT) == flow[group],
                "Eligibility counts disagree")
    return flow, quality


def percentage(count, n):
    return f"{100 * count / n:.3f}" if n else ""


def main_tables():
    prompts = [["collection", "records", *SKIP, *GROUPS]]
    paths = [["collection", "group", "candidates", *REJECT, "valid", *FLAGS]]
    counts = [["collection", "group", "pitch", "valid", "ever", "last",
               "returned", "returned_pct"]]
    totals = Counter()

    def measure(source, group, path):
        for pitch, ever, last in events(path):
            totals[source, group, pitch, "ever"] += ever
            totals[source, group, pitch, "last"] += last

    for source in SOURCES:
        flow, quality = scan(source, measure)
        prompts.append([source, flow.total(), *(flow[k] for k in SKIP + GROUPS)])
        for group in GROUPS:
            stats = quality[group]
            n = stats["valid"]
            paths.append([source, group, flow[group], *(stats[k] for k in REJECT),
                          n, *(stats[k] for k in FLAGS)])
            for pitch in PITCHES:
                ever = totals[source, group, pitch, "ever"]
                last = totals[source, group, pitch, "last"]
                counts.append([source, group, pitch, n, ever, last, ever - last,
                               percentage(ever - last, n)])
        print(f"{source} verified. {flow.total()} records.")
    return {"prompts.csv": prompts, "paths.csv": paths, "counts.csv": counts}


def publish(tables, verify):
    for name, rows in tables.items():
        buffer = io.StringIO()
        csv.writer(buffer, lineterminator="\n").writerows(rows)
        output = HERE / name
        if verify:
            require(output.read_text(encoding="utf-8") == buffer.getvalue(),
                    "Saved table differs")
        else:
            output.write_text(buffer.getvalue(), encoding="utf-8", newline="")


def run(build):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="compare without writing")
    args = parser.parse_args()
    try:
        with localcontext() as ctx:
            ctx.prec = 100
            ctx.traps[Inexact] = True
            publish(build(), args.verify)
    except StudyError as err:
        raise SystemExit(str(err)) from None
    except HTTPError as err:
        raise SystemExit(f"Source request failed (HTTP {err.code}).") from None
    except Exception as err:
        # Never echo source text, a row, a signed URL or an exception payload.
        raise SystemExit(f"Stopped during {build.__name__} ({type(err).__name__}).") from None


if __name__ == "__main__":
    run(main_tables)
