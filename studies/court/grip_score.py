"""Recount the Court hand study without a graphics runtime."""

import csv
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
data = json.loads((HERE / "grip.json").read_text())
held = data["extra"]
assert held["routes"] == 64 and held["events"] == 6556 and not held["problems"]
checks = {
    "attached": (90068, 168.061, 0, 33.375, 3608, 212.387),
    "free": (0, 57.635, 548, 147.920, 3550, 202.449),
    "planned": (0, 58.769, 0, 43.519, 3237, 202.449),
}
for method, row in held["ticks"].items():
    assert row["samples"] == 64 * 1050 * 2 and row["changes"] == 64 * 1049 * 2
    assert row["far"] == 0
    assert tuple(row[k] for k in ("over", "peak", "fast", "turn", "jump", "shift")) == checks[method]

assert data["keys"]["attached"]["over"] == 14
assert data["keys"]["free"]["over"] == data["pair"]["free"]["over"] == 0
assert data["pair"]["free"]["samples"] == 190 * 65
assert data["pair"]["free"]["fast"] == 2
assert data["authored"]["ticks"]["free"]["fast"] == 4
assert data["authored"]["ticks"]["planned"]["fast"] == 0

phases = json.loads((HERE / "in-between.json").read_text())
assert [q["start"] for q in phases] == [6200, 31001, 45101]
assert [q["before"] for q in phases] == [74, 278, 187]
assert [q["samples"] for q in phases] == [259376, 1035520, 519168]
for i, q in enumerate(phases):
    if i < 2:
        batch = data[("early", "extra")[i]]
        assert q["mid"] == len(batch["between"])
        assert q["samples"] == batch["mid"]["planned"]["samples"] * 8
    assert not q["problems"] and not q["after"]
    assert q["before"] == q["fixed"] and q["bend"] <= 60
    assert q["change"] <= 3.630 and q["direct"] < q["snap"] <= 7.197

with (HERE / "cuff-check.csv").open(newline="") as stream:
    sleeves = list(csv.DictReader(stream))
for kind, pair in [("loose", (434734, 186376)), ("wrap", (73560, 142189))]:
    group = [s for s in sleeves if s["which"] == kind]
    assert len({(s["route"], s["key"], s["side"]) for s in group}) == len(group) == 1224
    assert all(s["cap"] == s["brace"] == "1" for s in group)
    moving = [s for s in group if s["route"] != "key"]
    assert len(moving) == 1184
    assert tuple(sum(int(s[k]) for s in moving) for k in ("capCross", "braceCross")) == pair
print("Grip, display samples and armour intersections agree.")
