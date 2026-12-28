"""Score two HUDs against the same live reservations, with hidden spans and guide lines."""

from argparse import ArgumentParser
from collections import Counter
from itertools import product
from pathlib import Path
from math import ceil, dist, isfinite
from statistics import median
import gzip
import json

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local/docks/orbit"
TILTS = ((0.111, 0.299, 1.231), (0.18, 0.51, 0.84))
STOPS = (1, 80, 127, 328)
MODES = ("keyboard", "controller", "touch")


def records(source):
    if source.suffix == ".gz":
        raw = gzip.decompress(source.read_bytes())
    else:
        raw = source.read_bytes()
    return [json.loads(row) for row in raw.splitlines()]


def bad_box(p, bounds, occupied, radius):
    x, y = p
    return (
        x < radius
        or y < radius
        or x + radius > bounds[0]
        or y + radius > bounds[1]
        or any(
            left - radius < x < right + radius and top - radius < y < bottom + radius
            for left, top, right, bottom in occupied
        )
    )


def blocked(a, b, occupied, gap=5):
    # Clip the closed segment to the enlarged slabs in parameter space.
    for box in occupied:
        lo, hi = 0.0, 1.0
        for i in (0, 1):
            u, v = box[i] - gap, box[i + 2] + gap
            d = b[i] - a[i]
            if d == 0:
                if a[i] < u or a[i] > v:
                    hi = -1
                    break
            else:
                p, q = (u - a[i]) / d, (v - a[i]) / d
                lo, hi = max(lo, min(p, q)), min(hi, max(p, q))
        if lo <= hi:
            return True
    return False


def metrics(pans, after, steps=120):
    counts = Counter()
    step = []
    offset = []
    for _, _, _, _, width, height, frames in pans:
        last = None
        missing = 0
        unit = min(width, height)
        assert width > 0 and height > 0 and len(frames) == steps
        for x, y, clipped, u, v, occupied, slot in frames:
            target = (x, y)
            assert (
                0 <= x <= width
                and 0 <= y <= height
                and all(map(isfinite, [x, y, u, v]))
            )
            assert occupied and clipped in (0, 1)
            counts["eligible"] += 1
            if after and not slot:
                last = None
                missing += 1
                counts["hidden"] += 1
                counts["longest"] = max(counts["longest"], missing)
                continue
            missing = 0
            p = tuple(slot[:2]) if after else (u, v)
            line = bool(slot[2]) if after else not clipped and dist(p, target) > 29
            counts["links"] += int(line)
            counts["blocked"] += int(line and blocked(p, target, occupied))
            counts["outer"] += int(bad_box(p, (width, height), occupied, 39))
            counts["inner"] += int(bad_box(p, (width, height), occupied, 29))
            offset.append(dist(p, target) / unit)
            if last:
                delta = dist(last, p) / unit
                step.append(delta)
                counts["hops"] += int(delta > 0.2)
            last = p

    def p95(values):
        return sorted(values)[ceil(0.95 * len(values)) - 1]

    return {
        **{
            k: counts[k]
            for k in (
                "eligible",
                "hidden",
                "longest",
                "inner",
                "outer",
                "links",
                "blocked",
                "hops",
            )
        },
        "adjacent": len(step),
        "hop_rate": counts["hops"] / len(step),
        "median": median(offset),
        "p95": p95(offset),
        "travel95": p95(step),
        "max": max(step),
    }


def decide(a, b):
    better = any(b[k] < a[k] for k in ("outer", "hidden", "blocked", "p95", "hop_rate"))
    return bool(
        better
        and b["outer"] == 0
        and b["hidden"] <= 0.01 * b["eligible"]
        and b["p95"] - a["p95"] <= 0.05
        and b["hop_rate"] - a["hop_rate"] <= 0.01
    )


def score(pans, held):
    screens = range(4, 12) if held else range(4)
    want = set(product(screens, range(3), STOPS, TILTS[int(held)]))
    keys = {(s, m, t, round(tilt, 3)) for s, m, t, tilt, *_ in pans}
    assert len(pans) == len(want) and keys == want
    groups = [("all", pans)]
    groups += [(name, [r for r in pans if r[1] == i]) for i, name in enumerate(MODES)]
    groups += [(str(i), [r for r in pans if r[0] == i]) for i in screens]
    report = {}
    for group, group_pans in groups:
        a, b = [metrics(group_pans, flag) for flag in (False, True)]
        decision = decide(a, b)
        for result in (a, b):
            for k, v in result.items():
                if type(v) is float:
                    result[k] = round(v, 10)
        report[group] = {"old": a, "new": b, "accept": decision}
    return report


def run(capture=False, initial_only=False):
    table = {}
    for key in ("initial",) if initial_only else ("initial", "held"):
        name = "guide-" + key + ".jsonl.gz"
        if capture:
            data = (CACHE / f"{key}.jsonl").read_bytes()
            (CACHE / name).write_bytes(gzip.compress(data, 6, mtime=0))
        pans = records((CACHE if capture else HERE) / name)
        table[key] = score(pans, key == "held")
        print(key, table[key]["all"])
    data = (json.dumps(table, indent=2, allow_nan=False) + "\n").encode()
    if capture:
        (CACHE / "guide-summary.json").write_bytes(data)
    else:
        assert (HERE / "guide-summary.json").read_bytes() == data


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--capture", choices=("initial", "both"))
    args = cli.parse_args()
    run(bool(args.capture), args.capture == "initial")
