"""Recount the transfer test. Standard library only. Bootstrap whole materials within category."""

import argparse
from collections import defaultdict
import csv
import json
import math
from pathlib import Path
from random import Random
from statistics import fmean, median

HERE = Path(__file__).resolve().parent


def pct(base, new):
    return (new / base - 1) * 100.0 if base else None


def compare(rows, candidate="variance", bootstrap=False):
    groups = defaultdict(list)
    for row in rows:
        groups[(row["category"], row["material"])].append(row)
    pairs = {
        key: (fmean(float(r["mean"]) for r in g), fmean(float(r[candidate]) for r in g))
        for key, g in groups.items()
    }
    grouped = defaultdict(list)
    for (cat, material), pair in pairs.items():
        grouped[cat].append(pair)
    before, after = map(fmean, zip(*pairs.values()))
    individual = sorted((pct(a, b), name) for (_, name), (a, b) in pairs.items() if a > 0)
    result = dict(
        materials=len(pairs),
        cells=len(rows),
        before=round(before, 10),
        after=round(after, 10),
        mean_change_pct=round(pct(before, after), 3),
        median_material_pct=round(median(p for p, _ in individual), 3),
        improved=sum(a > b for a, b in pairs.values()),
        worse=sum(a < b for a, b in pairs.values()),
        ties=sum(a == b for a, b in pairs.values()),
    )
    if bootstrap:
        rng = Random(451)
        draws = []
        for _ in range(5000):
            draw = [rng.choice(block) for block in grouped.values() for _ in block]
            draws.append(pct(*map(fmean, zip(*draw))))
        draws.sort()
        result["bootstrap_p025_p975"] = [round(draws[k], 3) for k in (124, 4874)]
        result["extremes"] = [
            dict(id=name, pct=round(p, 3), base=round(pairs[key][0], 10))
            for p, name in (individual[:3] + individual[-3:])
            for key in pairs
            if key[1] == name
        ]
    return result


def report(folder):
    cohort = json.loads((HERE / "cohort.json").read_bytes())
    with (folder / "measurements.csv").open("r", encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f))
    cell = {
        (r["material"], int(r["view"]), int(r["light"]), int(r["axis"]), int(r["block"]))
        for r in rows
    }
    expected = {
        (k, v, l, a, b)
        for k in cohort
        for v in (0, 25, 55)
        for l in ((8, 30, 60) if v == 0 else (-55, -25, 8, 30, 60))
        for a in ((0,) if v == 0 else (0, 90))
        for b in (4, 16)
    }
    if cell != expected or len(rows) != len(expected):
        raise ValueError("Missing or duplicate cells")
    if any(
        cohort[row["material"]] != row["category"]
        or not all(
            math.isfinite(float(row[k])) and float(row[k]) >= 0
            for k in ("mean", "variance", "constant", "reference")
        )
        for row in rows
    ):
        raise ValueError("Invalid records")
    out = {
        "all": compare(rows, bootstrap=True),
        "constant": compare(rows, "constant", True),
        "oblique": compare([r for r in rows if r["view"] != "0"], bootstrap=True),
    }
    for key in ("view", "block", "category"):
        out[key] = {
            k: compare([r for r in rows if r[key] == k]) for k in sorted(set(r[key] for r in rows))
        }
    out["mirror"] = compare([r for r in rows if int(r["view"]) == -int(r["light"])], bootstrap=True)
    baselines = {k: fmean(float(r["mean"]) for r in rows if r["material"] == k) for k in cohort}
    largest = max(baselines, key=baselines.get)
    out["influence"] = {
        "largest_baseline": largest,
        "share_pct": round(100 * baselines[largest] / sum(baselines.values()), 3),
        "without_largest": compare([r for r in rows if r["material"] != largest]),
        "no_exact_mirror": compare([r for r in rows if int(r["view"]) != -int(r["light"])]),
    }
    return out


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    args = p.parse_args()
    path = HERE.parents[1] / ".local" / "filter" if args.live_cache else HERE / "snapshot"
    result = report(path)
    if args.live_cache:
        (path / "summary.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf8")
    elif result != json.loads((path / "summary.json").read_bytes()):
        raise SystemExit("Summary differs from measurements")
    print(result["all"])
    for key in ("view", "category", "block"):
        for k, r in result[key].items():
            print(key, k, r["improved"], r["worse"], r["mean_change_pct"], r["median_material_pct"])
