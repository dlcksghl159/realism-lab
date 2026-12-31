"""Summarize two public sound and collision studies. No imported study code."""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import itertools
import random
from collections import Counter
from fractions import Fraction as Q
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen
from zipfile import ZipFile


HERE = Path(__file__).resolve().parent
ARCHIVES = {
    1: ("7exp3", 169058, "15d896c86aaa8c240674f12aa870c4ffeaec2b87a3f96351d0f15be7ea9815e5"),
    4: ("nr38a", 179089, "a0507550081bce4084e7e3ac1f77dcf9373f1bb4b8c804a7540d90af783a14a0"),
}
NAMES = {
    1: {0: "silent", 5: "steady", 6: "gap", 1: "tone", 7: "on", 8: "off"},
    4: {0: "silent", 5: "steady", 51: "gap", 41: "tone", 54: "long_gap", 44: "long_tone"},
}
METHODS = ("gap_steady", "gap_silent", "tone_silent", "gap_change_minus_tone_change")
PREDICTORS = ("tone", "gap", "others", "zero")
BLOCKS = tuple(range(1, 11))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def download(exp):
    token, size, digest = ARCHIVES[exp]
    for trial in range(3):
        try:
            with urlopen(f"https://osf.io/download/{token}/", timeout=35) as f:
                require(f.status == 200 and f.url.startswith("https://"), "Unexpected response")
                raw = f.read(size + 1)
            break
        except (URLError, TimeoutError, ConnectionError):
            if trial == 2:
                raise
    require(len(raw) == size and hashlib.sha256(raw).hexdigest() == digest, "Recheck public archive")
    return raw


def eligible(raw, exp):
    lines = io.StringIO(raw.decode("utf-8-sig", errors="replace"))
    reader = csv.reader(lines, delimiter=";")
    fields = next(reader)
    indices = [fields.index(name) for name in ("block", "trial", "transient", "answer")]
    by_block = {b: Counter() for b in range(11)}
    observed = set()
    for row in reader:
        if not row:
            continue
        if len(row) <= max(indices):
            return None
        block, trial, code, answer = (row[i].strip() for i in indices)
        require(code.isdecimal() and int(code) in NAMES[exp], "Unrecognized sound code")
        if not block.isdecimal() or not trial.isdecimal() or answer not in ("a", "v"):
            return None
        b, t, k = int(block), int(trial), int(code)
        if b not in by_block or not 0 <= t < 24 or (b, t) in observed:
            return None
        observed.add((b, t))
        by_block[b][k, answer] += 1
    for block in by_block.values():
        if any(block[k, "a"] + block[k, "v"] != 4 for k in NAMES[exp]):
            return None
    return {b: {label: by_block[b][k, "a"] for k, label in NAMES[exp].items()} for b in BLOCKS}


def read(exp):
    with ZipFile(io.BytesIO(download(exp))) as z:
        names = sorted(n for n in z.namelist() if n.endswith(".txt") and not n.startswith("__"))
        require(len(names) == len(set(names)) == 24, "Expected 24 response files")
        require(all(z.getinfo(n).file_size < 200000 for n in names), "Unexpected file size")
        people, seen = [], set()
        for name in names:
            blob = z.read(name)
            digest = hashlib.sha256(blob).digest()
            require(digest not in seen, "Duplicate file")
            seen.add(digest)
            response = eligible(blob, exp)
            if response is not None:
                people.append(response)
    require(len(people) > 1, "Too few complete listeners")
    return people


def scores(person, blocks):
    return {label: sum(person[j][label] for j in blocks) for label in person[1]}


def differences(x):
    gap = x["gap"] - x["steady"]
    tone = x["tone"] - x["silent"]
    return gap, x["gap"] - x["silent"], tone, gap - tone


def signs(data):
    return sum(v > 0 for v in data), sum(v == 0 for v in data), sum(v < 0 for v in data)


def average(data):
    seq = list(data)
    return Q(sum(seq), len(seq))


def omit(data):
    return [(sum(data) - x) / Q(len(data) - 1) for x in data]


def percentile(data, q):
    values = sorted(data)
    t = q * (len(values) - 1)
    i = int(t)
    return values[i] + (values[i + 1] - values[i]) * (t - i)


def bootstrap(changes, exp):
    n = len(changes)
    randomizer = random.Random(152 + exp)
    runs = [[] for _ in METHODS]
    for j in range(10000):
        picked = [changes[randomizer.randrange(n)] for _ in range(n)]
        for column, results in zip(zip(*picked), runs):
            results.append(sum(column))
    return [(percentile(seq, Q(1, 40)) / n, percentile(seq, Q(39, 40)) / n) for seq in runs]


def forecast(people, first, last):
    require(not set(first) & set(last) and set(first) | set(last) == set(BLOCKS), "Invalid split")
    require(len(first) == len(last), "Unequal split")
    gap, _, tone, _ = zip(*(differences(scores(p, first)) for p in people))
    observed = [differences(scores(p, last))[0] for p in people]
    others = omit(gap)
    unit = Q(100, 4 * len(last))
    errors = []
    for predictions in (tone, gap, others, [0] * len(tone)):
        errors.append([unit * abs(a - b) for a, b in zip(predictions, observed)])
    for label, err in zip(PREDICTORS, errors):
        margins = [a - b for a, b in zip(errors[0], err)]
        high, ties, low = signs(margins)
        drop = omit(margins)
        yield label, len(err), average(err), average(margins), low, ties, high, min(drop), max(drop)


def table(rows):
    def text(value):
        return f"{float(value):.6f}" if isinstance(value, Q) else str(value)
    return "".join("\t".join(map(text, row)) + "\n" for row in rows)


def outputs():
    counts = [("experiment", "condition", "code", "listeners", "bounce", "stream", "percent")]
    delta = [("experiment", "comparison", "mean_pp", "higher", "same", "lower",
              "omit_min", "omit_max", "boot_low", "boot_high")]
    cross = [("experiment", "gap_minus_steady", "tone_minus_silent", "files")]
    prediction = [("experiment", "split", "forecast", "files", "mean_abs_error_pp",
                   "tone_error_minus_forecast", "tone_better", "same", "tone_worse",
                   "diff_omit_min", "diff_omit_max")]
    for exp in ARCHIVES:
        people = read(exp)
        print("Experiment", exp, len(people), "complete files,", 24 - len(people), "excluded")
        totals = [scores(p, BLOCKS) for p in people]
        changes = list(map(differences, totals))
        repeats = len(BLOCKS) * 4
        for code, label in NAMES[exp].items():
            total = len(people) * repeats
            bounce = sum(p[label] for p in totals)
            counts.append((exp, label, code, len(people), bounce, total - bounce, Q(bounce * 100, total)))
        def name(d):
            return "up" if d > 0 else "down" if d < 0 else "equal"
        both = Counter((name(x[0]), name(x[2])) for x in changes)
        for a, b in itertools.product(("up", "equal", "down"), repeat=2):
            cross.append((exp, a, b, both[a, b]))
        ci = bootstrap(changes, exp)
        unit = Q(100, repeats)
        for key, column, interval in zip(METHODS, zip(*changes), ci):
            drop = omit(column)
            delta.append((exp, key, unit * average(column), *signs(column),
                          min(drop) * unit, max(drop) * unit, *(x * unit for x in interval)))
        for split, start in (("later", BLOCKS[:5]), ("even", BLOCKS[::2])):
            end = tuple(b for b in BLOCKS if b not in start)
            prediction.extend((exp, split, *r) for r in forecast(people, start, end))
    return {"counts.tsv": table(counts), "changes.tsv": table(delta),
            "joint.tsv": table(cross), "predict.tsv": table(prediction)}


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    group = cli.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true", help="Read public data in memory and write the aggregate tables")
    group.add_argument("--verify", action="store_true", help="Read public data in memory and compare every table")
    args = cli.parse_args()
    for filename, expected in outputs().items():
        path = HERE / filename
        if args.write:
            path.write_text(expected, encoding="utf-8", newline="\n")
        require(path.read_text(encoding="utf-8") == expected, "Check " + filename)
    print("Two baselines and later reports checked.")
