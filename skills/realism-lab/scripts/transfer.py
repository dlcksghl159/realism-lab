#!/usr/bin/env python3
"""Compare matching marker captures in metres. Report sampled errors in millimetres."""

import argparse
import csv
from decimal import Decimal, InvalidOperation
import json
import math
from pathlib import Path

FIELDS = ("sample", "time_s", "marker", "x_m", "y_m", "z_m")
PLANES = ("xy", "xz", "yz", "xyz")


def read(path):
    frames = {}
    with Path(path).open("r", encoding="utf-8-sig", newline="") as stream:
        parser = csv.DictReader(stream)
        fields = parser.fieldnames or []
        if len(set(fields)) != len(fields) or not set(FIELDS).issubset(fields):
            raise ValueError("Required columns: " + ",".join(FIELDS))
        for row in parser:
            try:
                if None in row or None in row.values():
                    raise ValueError()
                sample = int(row["sample"])
                t = Decimal(row["time_s"])
                name = row["marker"].strip()
                pos = tuple(Decimal(row[key]) for key in FIELDS[-3:])
                if (
                    sample < 0
                    or not name
                    or not t.is_finite()
                    or not all(
                        x.is_finite() and math.isfinite(x) and (not x or x.adjusted() >= -300)
                        for x in pos
                    )
                ):
                    raise ValueError()
            except (InvalidOperation, ValueError) as error:
                raise ValueError(f"Invalid sample at line {parser.line_num}") from error
            clock, cloud = frames.setdefault(sample, (t, {}))
            if name in cloud or clock != t:
                raise ValueError(f"Duplicate marker or conflicting time at sample {sample}")
            cloud[name] = pos
    if not frames:
        raise ValueError("Empty take")
    names = frames[min(frames)][1].keys()
    if any(points.keys() != names for _, points in frames.values()):
        raise ValueError("Every sample must have the same marker set")
    return frames


def mm(a, b):
    # Subtract the written coordinates before converting to binary. A common origin
    # and an exact millimetre on the budget boundary should not flip a decision.
    value = math.hypot(*(float((x - y) * 1000) for x, y in zip(a, b, strict=True)))
    if not math.isfinite(value):
        raise ValueError("Unrepresentable marker displacement")
    return value


def record(stats, key, value, sample, clock, marker=None):
    if key not in stats or stats[key]["mm"] < value:
        peak = {"mm": value, "sample": sample, "time_s": str(clock)}
        if marker is not None:
            peak["marker"] = marker
        stats[key] = peak


def compare(reference, trial, pairs=(), limit_mm=None):
    if reference.keys() != trial.keys() or not reference:
        raise ValueError("Sample IDs differ or are empty")
    if limit_mm is not None and (not math.isfinite(limit_mm) or limit_mm < 0):
        raise ValueError("Expected a nonnegative finite budget")
    labels = sorted(reference[min(reference)][1])
    links = []
    for a, b, plane in pairs:
        if a == b or a not in labels or b not in labels or plane not in PLANES:
            raise ValueError("Check marker pair and plane (xy, xz, yz or xyz)")
        links.append({"a": a, "b": b, "plane": plane})
    result = {"samples": len(trial), "markers": len(labels), "pairs": links}
    earliest = {}
    repeats = 0
    for i in sorted(reference):
        t, before = reference[i]
        actual, after = trial[i]
        if actual != t or before.keys() != after.keys():
            raise ValueError(f"Time or marker mismatch at sample {i}")
        previous = earliest.setdefault(t, i)
        repeats += int(previous != i)
        for name in labels:
            record(result, "position", mm(before[name], after[name]), i, t, name)
            if previous != i:
                for key, take in [("reference_repeat", reference), ("trial_repeat", trial)]:
                    record(result, key, mm(take[previous][1][name], take[i][1][name]), i, t, name)
        for link in links:
            indices = ["xyz".index(axis) for axis in link["plane"]]

            def delta(cloud):
                a, b = cloud[link["a"]], cloud[link["b"]]
                return [b[j] - a[j] for j in indices]

            old, new = delta(before), delta(after)
            record(link, "reference_gap", mm(old, [0] * len(old)), i, t)
            record(link, "trial_gap", mm(new, [0] * len(new)), i, t)
            record(link, "relative_change", mm(old, new), i, t)
    result["repeats"] = repeats
    if limit_mm is not None:
        # A designed gap may be large. Limit changes in separation vectors, never the gap itself.
        result["limit_mm"] = limit_mm
        result["within_change_budget"] = result["position"]["mm"] <= limit_mm and all(
            p["relative_change"]["mm"] <= limit_mm for p in links
        )
    return result


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("reference", type=Path)
    cli.add_argument("trial", type=Path)
    cli.add_argument("--pair", nargs=3, metavar=("A", "B", "PLANE"), action="append", default=[])
    cli.add_argument("--max-mm", type=float, help="Maximum change in position and pair vectors")
    args = cli.parse_args()
    try:
        result = compare(read(args.reference), read(args.trial), args.pair, args.max_mm)
    except (OSError, ValueError, csv.Error) as error:
        cli.error(str(error))
    print(json.dumps(result, allow_nan=False, indent=2))
    return int(not result.get("within_change_budget", True))


if __name__ == "__main__":
    raise SystemExit(main())
