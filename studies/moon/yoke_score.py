"""Report both forbidden crossings and lost couplings from the assembly sweep."""

from itertools import product
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
GROUPS = ["body", "clock", "leg", "post"]


def score(rows, steps=60, spreads=(0, 0.055), factor="cut"):
    expected = set(product(range(3), (False, True), spreads))
    result = []
    for row in rows:
        level, cut, spread = row["level"], row[factor], row["spread"]
        expected.remove((level, cut, spread))
        p = row["poses"]
        assert len(p) == steps + 1
        fields = {"lids"} | {g + k for g in GROUPS for k in "LR"}
        for sample in p:
            assert set(sample) == fields
            assert all(
                len(z) == 2 and all(type(n) is int and n >= 0 for n in z)
                for z in sample.values()
            )
        stats = dict(
            level=level, **{factor: cut}, spread=spread, lids=sum(any(s["lids"]) for s in p)
        )
        for group in GROUPS:
            if group == "post":
                stats["uncoupled"] = sum(
                    not all(any(sample[group + tag]) for tag in "LR") for sample in p
                )
            else:
                stats[group] = sum(
                    any(any(sample[group + tag]) for tag in "LR") for sample in p
                )
        stats["pass"] = not any(stats[k] for k in ("lids", "body", "clock", "leg", "uncoupled"))
        result.append(stats)
    assert not expected
    return sorted(result, key=lambda x: (x["level"], x[factor], x["spread"]))


if __name__ == "__main__":
    stats = score(json.loads((HERE / "yoke-runs.json").read_bytes()))
    target = HERE / "yoke.json"
    blob = (json.dumps(stats, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        target.write_bytes(blob)
    assert blob == target.read_bytes()
    for row in stats:
        print(*row.values())
