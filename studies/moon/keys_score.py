"""Pair per-clip results at fixed rotation-key counts. Only the standard library."""

from gzip import decompress
from hashlib import sha256
from itertools import product
import json
from math import floor, isfinite
from pathlib import Path
from statistics import median
import sys

HERE = Path(__file__).resolve().parent
METHODS = ["Uniform", "Angle", "Markers"]
SIZES = [50, 67, 80, 90]
SEEDS = [0, *range(961, 973)]


def clip(r):
    n = 384 if r["seed"] == 0 else 660
    if r["rule"] == "Limit":
        assert len(r["budget"]) == 6 and all(2 <= v <= n + 1 for v in r["budget"])
    else:
        assert r["budget"] == 1 + floor(n * r["amount"] / 100 + 0.5)
    assert r["count"] == n * 8 + 1
    assert [g["leg"] for g in r["rows"]] == list(range(6))
    hits = []
    for g in r["rows"]:
        assert len(g["peak"]) == len(g["at"]) == 5
        assert 0 < g["plants"] <= r["count"] and 0 <= g["away"] <= r["count"]
        hits.append(g["away"])
        assert g["peak"][1] <= g["peak"][0]
        for i, (x, p) in enumerate(zip(g["peak"], g["at"])):
            assert isfinite(x) and x >= 0
            if p is None:
                assert x == 0
            else:
                assert 0 <= p[0] < r["count"] and 0 <= p[1] < (3 if i == 2 else 4)
    assert max(hits) <= r["above"] <= min(sum(hits), r["count"])
    worst = [max(r["rows"], key=lambda x: x["peak"][k]) for k in range(5)]
    peak = [g["peak"][k] for k, g in enumerate(worst)]
    assert not any(abs(x - 0.1) <= 1e-6 for x in (peak[0], peak[3], peak[4]))
    if r["rule"] == "Full":
        assert max(peak[0:3]) == 0
    loc = [None if g["at"][k] is None else [g["leg"], *g["at"][k]] for k, g in enumerate(worst)]
    return dict(
        ok=max(peak[0], peak[3], peak[4]) < 0.1,
        peak=peak,
        where=loc,
        above=r["above"],
        plants=sum(g["plants"] for g in r["rows"]),
        bytes=r["bytes"],
    )


def score(data):
    arms = [("Full", 100), *product(METHODS, SIZES)]
    expected = set(product(SEEDS, arms))
    rows = {}
    for r in data["results"]:
        seed, key = r["seed"], (r["rule"], r["amount"])
        expected.remove((seed, key))
        rows[seed, key] = clip(r)
    assert not expected
    assert all(len({rows[s, k]["plants"] for k in arms}) == 1 for s in SEEDS)
    groups = []
    for name, pct in arms:
        group = [rows[s, (name, pct)] for s in SEEDS]
        pairs = {}
        if pct != 100:
            for method in METHODS:
                if method == name:
                    continue
                ref = [rows[s, (method, pct)] for s in SEEDS]
                delta = [g["peak"][0] - h["peak"][0] for g, h in zip(group, ref)]
                pairs[method] = [
                    sum(d < 0 for d in delta),
                    sum(d > 0 for d in delta),
                    round(median(delta), 6),
                ]
        add = sum(r["bytes"] - data["zero"] for r in group)
        full = sum(rows[s, ("Full", 100)]["bytes"] - data["zero"] for s in SEEDS)
        groups.append(
            dict(
                rule=name,
                amount=pct,
                passed=sum(g["ok"] for g in group),
                peak=[max(g["peak"][k] for g in group) for k in range(5)],
                above=sum(g["above"] for g in group),
                median_mm=median(g["peak"][0] for g in group),
                comparisons=pairs,
                added=add,
                saved=full - add,
                percent=round(100 * (1 - add / full), 6),
                cases=group,
            )
        )
    smallest = min((r["added"] for r in groups if r["passed"] == len(SEEDS)), default=None)
    keep = [
        [r["rule"], r["amount"]]
        for r in groups
        if r["passed"] == len(SEEDS) and r["added"] == smallest
    ]
    return dict(seeds=SEEDS, metrics=data["keys"], choice=keep, groups=groups)


if __name__ == "__main__":
    data = json.loads(decompress((HERE / "keys-runs.json.gz").read_bytes()))
    summary = score(data)
    path = HERE / "keys.json"
    raw = (json.dumps(summary, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    for r in summary["groups"]:
        print(
            r["rule"],
            r["amount"],
            r["passed"],
            r["added"],
            r["percent"],
            r["above"],
            *r["peak"],
        )
    print(summary["choice"])
    if "--models" in sys.argv:
        dest = HERE.parents[1] / ".local/moon/keys"
        for r in data["results"]:
            k = "Full" if r["amount"] == 100 else r["rule"] + str(r["amount"])
            p = dest / f"{k}-{r['seed']}.glb"
            assert sha256(p.read_bytes()).hexdigest() == r["sha256"]
