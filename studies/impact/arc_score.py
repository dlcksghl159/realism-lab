"""Recompute first contact from the polar construction without using the ES module."""

import argparse
from collections import Counter
from gzip import decompress
import json
import math
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
METHODS = ("sample", "tip", "seven", "expanded", "rotation")
HZ = (24, 30, 60, 120, 144)
PHASES = (0, 0.23, 0.5, 0.79)
ZONES = ("inside", "root", "middle", "tip", "beyond")
LEVELS = ("middle", "raised", "over")
EXPECTED = 9882
LIMIT_NS = 50000


def cases():
    for duration in (100, 186, 330):
        for mm in (35, 105):
            r = mm + 16
            for height, y in zip(LEVELS, (0, 180 + 0.6 * r, 180 + 1.01 * r)):
                ds = (190 - r - 2, 190 - r + 2, 190, 355, 640, 875, 1090, 1090 + r - 2, 1090 + r + 2)
                for d, zone in zip(
                    ds, ("inside", "root", "root", "middle", "middle", "middle", "tip", "tip", "beyond")
                ):
                    for i in range(61):
                        yield duration, mm, y, d, (-96000 + 3200 * i + 317) / 1000, height, zone


def entry_ns(duration, mm, y, d, angle):
    """Blade endpoints 190 and 1090 mm. Work in mm and degrees here."""
    q2 = (16 + mm) ** 2 - max(0, y - 180) ** 2
    if q2 < 0:
        return None
    best_r = min(1090, max(190, math.sqrt(max(0, d * d - q2))))
    cosine = (best_r**2 + d**2 - q2) / (2 * best_r * d)
    if cosine > 1:
        return None
    arc = math.degrees(math.acos(max(-1, cosine)))
    if angle + arc < -68 or angle - arc > 68:
        return None
    return round(duration * 1e6 * max(0, angle - arc + 68) / 136)


def summary(values, unit=1):
    if not values:
        return None
    values.sort()
    return [
        round(x / unit, 7)
        for x in (median(values), values[math.ceil(0.95 * len(values)) - 1], values[-1])
    ]


def check_row(row, maximum):
    if len(row) != 12 or any(type(k) is not int for k in row):
        raise ValueError("Row format")
    a, b, c, d, lo, hi, flags, *work = row
    if not all(-1 <= val <= maximum for val in row[:6]):
        raise ValueError("Invalid time")
    if not all(k > 0 for k in work) or not 0 <= flags <= 15:
        raise ValueError("Invalid work or status")
    if hi >= 0 and not 0 <= lo <= hi:
        raise ValueError("Reversed interval")
    if lo >= 0 and hi < 0 and not flags & 4:
        raise ValueError("Lost witness")
    return a, b, c, d, hi


def compute(rows):
    if len(rows) != EXPECTED:
        raise ValueError("Missing geometry")
    groups = {}
    temporal = [[[], []] for _ in METHODS]
    worst = [None] * len(METHODS)
    first = [[None, None] for _ in METHODS]
    switches = Counter()
    sample_flags = Counter()
    outside = late = 0
    widths = []
    for idx, (cfg, runs) in enumerate(zip(cases(), rows, strict=True)):
        dur, mm, y, d, angle, level, zone = cfg
        expected = entry_ns(*cfg[:5])
        if len(runs) != 20:
            raise ValueError("Missing schedule")
        changed = [0] * len(METHODS)
        fixed = ("all", "ms" + str(dur), "mm" + str(mm), "y_" + level, "d_" + zone)
        for sequence, row in enumerate(runs):
            hz = HZ[sequence // 4]
            values = check_row(row, dur * 1000000)
            sample_flags[str(row[6])] += 1
            if row[5] >= 0:
                widths.append(row[5] - row[4])
                outside += int(expected is None or not row[4] <= expected <= row[5])
                late += int(row[5] - row[4] > LIMIT_NS)
            checks = []
            for m, value in enumerate(values):
                changed[m] += int(value >= 0)
                # In order: true hit, false hit, miss, true clear.
                decision = (2 if value < 0 else 0) + int(expected is None)
                checks.append(4 * m + decision)
                if decision in (1, 2) and first[m][decision - 1] is None:
                    first[m][decision - 1] = [idx, sequence]
                if decision == 0:
                    error = abs(value - expected)
                    temporal[m][0].append(error)
                    if worst[m] is None or error > worst[m][0]:
                        worst[m] = [error, idx, sequence, value, expected]
                temporal[m][1].append(row[7 + m])
            for key in (*fixed, "hz" + str(hz)):
                bucket = groups.get(key)
                if bucket is None:
                    bucket = groups[key] = [0] * 20
                for k in checks:
                    bucket[k] += 1
        for m, value in enumerate(changed):
            if 0 < value < 20:
                switches[METHODS[m]] += 1
    totals = {}
    for m, method in enumerate(METHODS):
        tp, fp, fn, tn = groups["all"][4 * m : 4 * m + 4]
        errors, cost = temporal[m]
        totals[method] = dict(
            hit=tp,
            false_hit=fp,
            miss=fn,
            clear=tn,
            flips=switches[method],
            absolute_ms=summary(errors, 1e6),
            worst_ns=worst[m],
            work=summary(cost),
            first_false=first[m][0],
            first_miss=first[m][1],
        )
    score = totals["rotation"]
    return dict(
        geometries=EXPECTED,
        rows=sum(sample_flags.values()),
        totals=totals,
        window_ms=summary(widths, 1e6),
        flags=dict(sample_flags),
        outside=outside,
        wide=late,
        accepted=not (
            score["false_hit"]
            or score["miss"]
            or outside
            or late
            or any(k != "0" for k in sample_flags)
            or score["worst_ns"][0] > LIMIT_NS
        ),
        groups={k: [v[i : i + 4] for i in range(0, 20, 4)] for k, v in sorted(groups.items())},
    )


def read():
    return json.loads(decompress((HERE / "arc-runs.json.gz").read_bytes()))


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--write", action="store_true")
    arg = cli.parse_args()
    result = compute(read())
    out = HERE / "arc.json"
    if arg.write:
        out.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    elif result != json.loads(out.read_bytes()):
        raise SystemExit("Arc results changed")
    for k, v in result.items():
        if k != "groups":
            print(k, v)
