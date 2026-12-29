#!/usr/bin/env python3
"""Compare frame intervals by run. CSV header run,frame_ms. No dependencies."""

import argparse
from collections import defaultdict
import csv
import json
import math
from pathlib import Path
from statistics import median, fmean

from controls import TIME_KEYS, verify


def read(path, warmup, field):
    if warmup < 0:
        raise ValueError("warmup must be non-negative")
    data = defaultdict(list)
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        rows = csv.DictReader(f)
        if (
            not rows.fieldnames
            or len(set(rows.fieldnames)) != len(rows.fieldnames)
            or not {"run", field}.issubset(rows.fieldnames)
        ):
            raise ValueError(f"expected distinct CSV columns including run,{field}")
        for i, row in enumerate(rows, 2):
            key = (row["run"] or "").strip()
            if not key or not row.get(field) or None in row:
                raise ValueError(f"incomplete or misaligned row {i}")
            try:
                value = float(row[field])
            except ValueError as exc:
                raise ValueError(f"nonnumeric time at row {i}") from exc
            if not math.isfinite(value) or value <= 0:
                raise ValueError(f"need finite positive times at row {i}")
            data[key].append(value)
    if not data or min(map(len, data.values())) <= warmup:
        raise ValueError("at least one run is empty after warmup")
    return {k: d[warmup:] for k, d in data.items()}


def quantile(ordered, q):
    index = q * (len(ordered) - 1)
    i = math.floor(index)
    return ordered[i] + (index - i) * (ordered[math.ceil(index)] - ordered[i])


def summarize(data, budget):
    times = sorted(data)
    return dict(
        frames=len(times),
        p50_ms=quantile(times, 0.5),
        p95_ms=quantile(times, 0.95),
        p99_ms=quantile(times, 0.99),
        mean_ms=fmean(times),
        max_ms=max(times),
        over_budget_pct=100 * sum(t > budget for t in times) / len(times),
    )


def report(a, b, budget, field, checked, warmup):
    if not math.isfinite(budget) or budget <= 0:
        raise ValueError("budget must be a positive finite number")
    if set(a) != set(b):
        raise ValueError("paired run identifiers differ")
    groups = []
    notes = []
    if not checked:
        notes.append("No matching sidecars. Treat this as a descriptive comparison only.")
    if len(a) < 3:
        notes.append("Fewer than three independent run pairs. Repeat with interleaved order.")
    if min(map(len, [*a.values(), *b.values()])) < 100:
        notes.append("Fewer than 100 samples in at least one run. Tail percentiles are fragile.")
    if any(len(a[k]) != len(b[k]) for k in a):
        notes.append(
            "Counts differ. Verify replay duration and coverage before interpreting deltas."
        )
    if field != "frame_ms":
        notes.append("Component timing only. Over-budget percentage is not a missed-display count.")
    for key in sorted(a):
        x, y = (summarize(d[key], budget) for d in (a, b))
        delta = {k: y[k] - x[k] for k in x if k != "frames"}
        delta["over_budget_pp"] = delta.pop("over_budget_pct")
        groups.append(dict(run=key, before=x, after=y, delta=delta))
    deltas = {k: median(row["delta"][k] for row in groups) for k in groups[0]["delta"]}
    return dict(
        field=field,
        budget_ms=budget,
        warmup_per_run=warmup,
        controls="matched records" if checked else "unverified",
        notes=notes,
        convention="after minus before, linear quantiles, no outlier rejection",
        median_paired_delta=deltas,
        runs=groups,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("before", type=Path)
    p.add_argument("after", type=Path)
    p.add_argument("--budget-ms", type=float, required=True)
    p.add_argument(
        "--warmup", type=int, default=0, help="discard the first N rows per run in both arms"
    )
    p.add_argument(
        "--field", choices=("frame_ms", "gpu_ms", "cpu_ms", "submit_ms"), default="frame_ms"
    )
    p.add_argument("--meta", nargs=2, type=Path, metavar=("LEFT", "RIGHT"))
    args = p.parse_args()
    try:
        a, b = [read(path, args.warmup, args.field) for path in (args.before, args.after)]
        result = report(a, b, args.budget_ms, args.field, verify(args.meta, TIME_KEYS), args.warmup)
        print(json.dumps(result, indent=2, allow_nan=False))
    except (ValueError, OSError, csv.Error, RecursionError) as exc:
        p.exit(2, f"frames: {exc}\n")


if __name__ == "__main__":
    main()
