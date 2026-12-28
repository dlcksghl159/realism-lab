"""Score each matched triplet schedule after solving. No third-party dependencies."""

from itertools import product
from pathlib import Path
from math import ceil, isfinite
from statistics import median
import gzip
import json
import sys

HERE = Path(__file__).resolve().parent
ROUTES = "straight strafe pivot orbit weave stop reverse corner".split()
METHODS = "under chord arc touch track".split()
FREQUENCIES = [60, 90, 120, 240]
METRICS = "clipped mm95 mmMax gap knee toe".split()
CELLS = list(product(ROUTES, (1, 2, 3), FREQUENCIES, (0, 25, 50, 75), (0, 1)))


def load():
    return json.loads(gzip.decompress((HERE / "tripod-runs.json.gz").read_bytes()))


def pair(rows):
    groups = {k: {} for k in CELLS}
    for row in rows:
        key = tuple(row[k] for k in ["route", "k", "hz", "offset", "first"])
        group = groups[key]
        m = row["method"]
        assert m not in group
        assert row["total"] == (1 + row["hz"] // 10) * 165
        assert type(row["clipped"]) is int and row["clipped"] <= row["total"]
        assert all(isfinite(row[k]) and row[k] >= 0 for k in METRICS)
        assert row["mmMax"] >= row["mm95"]
        group[m] = row
    assert all(set(g) == set(METHODS) for g in groups.values())
    return groups


def summary(rows):
    field = {}
    for k in METRICS:
        x = sorted(r[k] for r in rows)
        field[k] = [round(median(x), 6), x[ceil(0.95 * len(x)) - 1], max(x)]
    return dict(
        runs=len(rows),
        clips=sum(r["clipped"] for r in rows),
        n=sum(r["total"] for r in rows),
        clean=sum(r["clipped"] == 0 for r in rows),
        **field,
    )


def contrast(groups, a, b):
    return {
        metric: [
            sum(g[a][metric] < g[b][metric] for g in groups),
            sum(g[a][metric] > g[b][metric] for g in groups),
        ]
        for metric in METRICS
    }


def score(rows):
    groups = pair(rows)

    def stats(sub):
        return {m: summary([g[m] for g in sub]) for m in METHODS}

    return dict(
        rows=len(rows),
        pairs=len(groups),
        all=stats(groups.values()),
        route={r: stats([g for k, g in groups.items() if k[0] == r]) for r in ROUTES},
        intensity={
            str(i): stats([g for k, g in groups.items() if k[1] == i]) for i in [1, 2, 3]
        },
        hz={str(h): stats([g for k, g in groups.items() if k[2] == h]) for h in FREQUENCIES},
        comparisons={
            f"{a}-{b}": contrast(groups.values(), a, b)
            for a, b in product(METHODS, repeat=2)
            if a != b
        },
        worst={metric: max(rows, key=lambda r: r[metric]) for metric in METRICS},
    )


if __name__ == "__main__":
    data = score(load())
    dest = HERE / "tripod.json"
    raw = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        dest.write_bytes(raw)
    assert raw == dest.read_bytes()
    print(data["rows"], data["pairs"])
    for k, r in data["all"].items():
        print(k, r)
    print("arc minus chord", data["comparisons"]["arc-chord"])
    print("track minus arc", data["comparisons"]["track-arc"])
