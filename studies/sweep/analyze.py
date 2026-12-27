"""Replay the preregistered moving-light contrasts using the included measurement ledger."""

import argparse
import csv
import json
import math
from pathlib import Path
from statistics import median, fmean

HERE = Path(__file__).resolve().parent


def paired(rows, experiment, base):
    by_asset = {}
    for r in rows:
        pair = by_asset.setdefault(r["asset"], {})
        pair.setdefault(r["method"], []).append(r)
    both = 0
    out = {}
    for key in ["value", "difference"]:
        changes = []
        for item, pair in by_asset.items():
            before, after = [fmean(float(r[key]) for r in pair[m]) for m in (base, experiment)]
            changes.append((item, before, after))
        per_asset = [(100 * (b / a - 1), item) for item, a, b in changes if a > 0]
        avg_a, avg_b = fmean(a for item, a, b in changes), fmean(b for item, a, b in changes)
        current = set(item for item, a, b in changes if b < a)
        if key == "value":
            improved = current
        else:
            both = len(improved & current)
        out[key] = dict(
            before=round(avg_a, 10),
            after=round(avg_b, 10),
            pooled_pct=round(100 * (avg_b / avg_a - 1), 3) if avg_a else None,
            median_pct=round(median(p for p, item in per_asset), 3) if per_asset else None,
            wins=len(current),
            losses=sum(b > a for item, a, b in changes),
            ties=sum(b == a for item, a, b in changes),
            zero_baselines=len(changes) - len(per_asset),
            largest_relative_increase=max(per_asset)[1]
            if per_asset and max(per_asset)[0] > 0
            else None,
        )
    return dict(n=len(by_asset), both=both, **out)


def analyze(path):
    ids = json.loads((HERE / "inputs.json").read_bytes())
    cohort = json.loads((HERE / "cohort.json").read_bytes())
    with (path / "measurements.csv").open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    keys = {(r["asset"], int(r["block"]), int(r["axis"]), r["method"]) for r in rows}
    if len(keys) != len(rows) or keys != {
        (k, s, a, m)
        for k in ids
        for s in (4, 16)
        for a in (0, 90)
        for m in ("mean", "variance", "four")
    }:
        raise ValueError("Missing or duplicated row")
    for r in rows:
        if r["category"] != cohort[r["asset"]] or not all(
            math.isfinite(float(r[k])) and float(r[k]) >= 0.0
            for k in ("value", "difference", "max_frame", "max_step")
        ):
            raise ValueError("Invalid record")
    result = {"planned": len(cohort), "omitted": sorted(set(cohort) - set(ids)), "cells": len(rows)}
    for method, base in [("variance", "mean"), ("four", "mean"), ("four", "variance")]:
        key = method + "_vs_" + base
        result[key] = paired(rows, method, base)
    for field in ("block", "category"):
        result[field] = {
            c: paired([r for r in rows if r[field] == c], "four", "mean")
            for c in sorted({r[field] for r in rows})
        }
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    args = p.parse_args()
    path = HERE.parents[1] / ".local" / "ambient" if args.live_cache else HERE / "snapshot"
    result = analyze(path)
    if args.live_cache:
        (path / "summary.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf8")
    elif result != json.loads((path / "summary.json").read_bytes()):
        raise SystemExit("Summary differs from measurement rows")
    for key in ("variance_vs_mean", "four_vs_mean", "four_vs_variance"):
        print(key, result[key])
