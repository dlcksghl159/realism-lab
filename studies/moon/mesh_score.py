"""Score sampled XY sections. Standard library, no geometry kernel required."""

from gzip import decompress
from math import isfinite
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
PAIRS = [(48, 33), (33, 20), (12, 29), (17, 21), (42, 57)]
OFFSETS = [0, 0.02, 0.05, 0.1, 0.2, 0.4]


def inspect(samples, n):
    assert len(samples) == n
    assert all(isfinite(a + b) and a >= 0 and b >= 0 and not a * b for a, b in samples)
    overlaps = sum(a > 1.0e-6 for a, b in samples)
    too_wide = sum(b > 0.15 for a, b in samples)
    failed = next((i for i, (a, b) in enumerate(samples) if a > 1.0e-6 or b > 0.15), None)
    return dict(
        n=n,
        overlaps=overlaps,
        wide=too_wide,
        first=failed,
        peak=max(a for a, b in samples),
        gap=max(b for a, b in samples),
        fits=failed is None,
    )


def score(archive):
    keys = [(p, d, w) for p in PAIRS for d in [0, 1] for w in [True, False]]
    detail = []
    cost = {}
    for (pair, tier, wrong), row in zip(keys, archive, strict=True):
        assert tuple(row["teeth"]) == pair and row["tier"] == tier and row["wrong"] is wrong
        assert [c["extra"] for c in row["cases"]] == ([0] if wrong else OFFSETS)
        for n, t, rim in zip(pair, row["tri"], row["rims"], strict=True):
            assert cost.setdefault((n, tier), t) == t > 0
            assert len(rim) % n == 0 and len(rim) // n in [5 + 2 * tier, 7 + 2 * tier]
            assert all(isfinite(x + y) for x, y in rim)
        for c in row["cases"]:
            result = inspect(c["samples"], 121)
            detail.append(dict(teeth=list(pair), tier=tier, wrong=wrong, extra=c["extra"], **result))

    def common(d, x):
        return all(
            r["fits"]
            for r in detail
            if not r["wrong"] and r["tier"] == d and r["extra"] == x and tuple(r["teeth"]) in PAIRS[:2]
        )

    choices = sorted(
        (sum(cost[(n, d)] for n in [48, 33, 20]), x, d) for d in (0, 1) for x in OFFSETS if common(d, x)
    )
    return dict(samples=sum(row["n"] for row in detail), common=choices, details=detail)


def save(name, table):
    raw = (json.dumps(table, indent=2) + "\n").encode()
    path = HERE / (name + ".json")
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert raw == path.read_bytes()
    print(name, table["samples"], "poses")


def read(name):
    return json.loads(decompress((HERE / (name + "-runs.json.gz")).read_bytes()))


if __name__ == "__main__":
    save("mesh", score(read("mesh")))
