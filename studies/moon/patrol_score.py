"""Report paired outcomes within each starting phase. No sampling model."""

from gzip import decompress
from itertools import combinations, product
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROUTES = ("west", "middle", "east", "north")
POLICIES = ("run", "silent", "creep")


def paired(rows, a, b):
    counts = dict(both=0, left=0, right=0, neither=0)
    first = {}
    for r in rows:
        x, y = (r[p]["by"] is None for p in (a, b))
        key = ("both" if y else "left") if x else ("right" if y else "neither")
        counts[key] += 1
        if x != y:
            first.setdefault(key, [r["name"], r["i"]])
    return dict(counts=counts, first=first)


def score(rows):
    coverage = set(product(ROUTES, range(144)))
    lengths = {}
    checks = 0
    for row in rows:
        name, i = row["name"], row["i"]
        coverage.remove((name, i))
        for p in POLICIES:
            sample = row[p]
            fields = {k: v for k, v in sample.items() if k != "check"}
            assert sample["by"] in {None, "West", "East"}
            assert 0 <= sample["peak"] <= 1
            assert 0 <= sample["leg"] <= 3
            assert 0 <= sample["bent"] <= sample["heard"]
            assert p == "run" or sample["heard"] == 0
            assert sample["tick"] in range(12000)
            assert (sample["by"] is None) == (sample["peak"] < 1)
            assert ("check" in sample) == (i in (0, 143))
            if "check" in sample:
                assert sample["check"] == fields
                checks += 1
            if sample["by"] is None:
                assert sample["leg"] == 3
                key = name + ("Slow" if p == "creep" else "Fast")
                assert lengths.setdefault(key, sample["tick"] + 1) == sample["tick"] + 1
    assert not coverage
    groups = {}
    for k in (*ROUTES, "total"):
        group = [r for r in rows if r["name"] == k or k == "total"]
        groups[k] = {
            a + "_" + b: paired(group, a, b) for a, b in combinations(POLICIES, 2)
        }
    return dict(
        pairs=len(rows),
        integrated=checks,
        ticks=lengths,
        groups=groups,
        arrivals=sum(r["run"]["heard"] for r in rows),
        bends=sum(r["run"]["bent"] for r in rows),
    )


if __name__ == "__main__":
    data = score(json.loads(decompress((HERE / "patrol-runs.json.gz").read_bytes())))
    path = HERE / "patrol.json"
    raw = (json.dumps(data, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert path.read_bytes() == raw
    for k, results in data["groups"].items():
        print(k, [list(v["counts"].values()) for v in results.values()])
    print(data["groups"]["total"], data["ticks"], data["arrivals"], data["bends"])
