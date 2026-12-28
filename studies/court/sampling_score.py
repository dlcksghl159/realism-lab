"""Check the stored antialiasing trials and paired timings with the standard library."""

import json
import math
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent


def load(name):
    return json.loads((ROOT / f"sampling-{name}.json").read_bytes())


def shots(name, count):
    doc = load(name)
    assert doc["stats"]["hdr"] and not doc["stats"]["error"]
    assert doc["stats"]["samples"]["ms4"] == 4
    result = {}
    for run in doc["runs"]:
        key = run["name"]
        assert key not in result
        config = run["config"]
        outcomes = run["result"]
        for area in ("person", "metal", "steel"):
            ref = outcomes["light"][area]
            assert 0 < ref["pixels"] <= config["w"] * config["h"]
            for treatment in outcomes.values():
                row = treatment[area]
                assert row["frames"] == config.get("count", 8)
                assert row["pixels"] == ref["pixels"]
                assert all(math.isfinite(q) for q in row.values())
                assert abs(row["bias"]) <= row["absolute"] <= 255
                assert 0 <= row["change"] <= 510 and 0 <= row["gradient"] <= 510
        result[key] = outcomes
    assert len(result) == count
    return result


a = shots("first", 2)
assert len(a["side"]) == 16
assert a["open"]["mix4"]["person"]["change"] == 8.6572
high = shots("high", 2)
assert high["open"]["ref"]["person"]["change"] == 3.3479
b = shots("extra", 4)
c = shots("wide", 1)
assert c["view"]["ms4"]["world"]["pixels"] == 856100
more = shots("compare", 7)
for key, modes in (a | b | c).items():
    for mode in ("light", "ms4", "mix4"):
        for area in ("person", "metal", "steel"):
            assert modes[mode][area] == more[key][mode][area]
assert b["high"]["mix4"]["steel"]["contrast"] == 0.8202
assert 0.92 < more["high"]["preserve4"]["steel"]["contrast"] < 0.94
d = shots("fresh", 4)
for key, modes in d.items():
    for base, candidate in (("light", "preserve"), ("ms2", "preserve2"), ("ms4", "preserve4")):
        x = modes[base]["person"]
        y = modes[candidate]["person"]
        assert y["absolute"] < x["absolute"] and y["change"] < x["change"]
    t = modes["preserve4"]
    print(key, t["person"]["absolute"], t["person"]["change"], t["steel"]["contrast"])
assert d["lift"]["preserve4"]["steel"]["change"] > d["lift"]["mix4"]["steel"]["change"]
assert d["catch"]["preserve"]["steel"]["contrast"] > 1.28
times = load("time")
assert times["units"] == "us" and times["hdr"]
assert len(times["data"]) == 4
for row in times["data"]:
    pairs = row["trials"]
    assert len(pairs) == 96 and all(min(pair) > 0 and len(pair) == 2 for pair in pairs)
    delta = median(y - x for x, y in pairs)
    before, after = (median(p) for p in zip(*pairs))
    print(row["name"], row["w"], before, after, delta)
    assert delta == {568: -10, 1024: 11.5, 1280: -2, 1600: 16}[row["w"]]
