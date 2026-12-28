"""Check the alternatives, oriented triangles, masked samples, downloads and timed pairs."""

import json
import math
from pathlib import Path
from statistics import median

here = Path(__file__).parent


def read(key):
    return json.loads((here / f"lod-{key}.json").read_bytes())


parts = read("stats")
assert len(parts) == 7
fixed = parts["paint"][-1]["contacts"]
for group in parts.values():
    assert len(group) == 6 and group[-1]["key"] == "guards"
    assert group[-1]["contacts"] == fixed and fixed["triangles"] == 28218
    assert all(r["before"] > r["after"] > 0 for r in group)
model = parts["paint"][-1]
assert (model["after"], model["indices"]) == (46291, 96875)
garden = parts["fine"][:-1]
assert sum(r["before"] - r["after"] for r in garden) == 475441
saved = sum(r["original"] - r["bytes"] for r in garden) - model["indices"]
assert saved == 2706996
court = here.parents[1] / "docs" / "court"
manifest = json.loads((court / "manifest.json").read_bytes())["files"]
for m in garden:
    assert (court / "small" / (m["key"] + ".bin")).stat().st_size == m["bytes"]
assert (court / "small" / "caster.bin").stat().st_size == model["indices"]
total = sum(s["bytes"] for k, s in manifest.items() if k.startswith("gear/"))
assert total == 16569567
print("Gear bytes", total, total - saved)

choice = "fine/full/shared"
for case, count in [("fit", 28), ("shadow", 28), ("check", 41)]:
    run = read(case)
    assert sum(len(r["shots"]) for r in run.values()) == count
    for line in run.values():
        scores = line["scores"]
        assert all(x["absolute"] == 0 for x in scores["full/full"]["metrics"].values())
        if case == "fit":
            continue
        s = scores[choice]
        if case == "shadow":
            assert s == scores["fine/full/paint"]
        assert s["extra"] == s["lost"] == [0, 0]
        assert min(s["mass"]) > 0
        if case == "check":
            for name, limit in [("body", 1.5), ("rest", 2)]:
                r = s["metrics"][name]
                assert r["frames"] == len(line["shots"])
                assert max(r["absolute"], r["change"] or 0) < limit
assert read("fit")["terrace"]["scores"]["paint"]["extra"][1] == 127
for k, n in [("gpu", 96), ("cpu", 12)]:
    run = read(k)
    assert run["labels"][3] == choice
    for d in run["data"]:
        assert d["count"][0] == [1716248, 15] and d["count"][3] == [958777, 15]
        t = d["results"]
        assert len(t) == n and all(min(a) > 0 and len(a) == 6 for a in t)
        p = [(median(a), sorted(a)[math.ceil(0.95 * n) - 1]) for a in zip(*t)]
        delta = [a[3] - a[0] for a in t]
        print(k, d["w"], p[0], p[3], median(delta), sum(x < 0 for x in delta))
