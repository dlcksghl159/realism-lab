"""Rebuild only the requested originals in the private staging directory."""

import sys
import subprocess

from parts import HERE
from engine import engine
from bench import stand
from orchard import plantings, TREES
from bridges import crossings
from scatter import plant, scatter, PATTERNS
from field import terrain, case, table, stream
from track import moving, trackbed, rails
from freight import wagon, coupling, cargo, GOODS


def make(name):
    if name == "stand":
        return stand().write(name, 40, pitch=59)
    fine = not name.endswith("-s")
    model = name.removesuffix("-s")
    if model in TREES:
        y = {"ash": 79, "apple": 46, "pippin": 46, "poplar": 65, "hedge": 6}[model]
        return TREES[model](fine).write(
            name,
            64 if fine else 36,
            pitch=245,
            reach=y * 0.39,
            bias=max(0.086, y * 0.004),
            meta={"crown": y},
        )
    if model in PATTERNS:
        return plant(model).write(name, 16, pitch=2100, reach=1.571, bias=0.04)
    if model == "bridges":
        return crossings(fine).write(name, 52, pitch=70, reach=9, bias=0.093)
    if model == "earth":
        return terrain(fine).write(name, 8, pitch=58, reach=9, bias=0.178)
    if model == "case":
        return case(fine).write(name, 48, pitch=56, reach=10, bias=0.115)
    if model == "desk":
        return table().write(name, 0, pitch=15)
    if model == "water":
        return stream(fine).write(name, 0, pitch=66)
    if model == "rail":
        return rails(fine).write(name, 32, pitch=60, reach=3)
    if model == "points":
        return moving(fine).write(name, 48, pitch=115, reach=3)
    if model == "sleepers":
        return trackbed(fine).write(name, 52 if fine else 24, pitch=60, reach=8)
    if model == "engine":
        return engine(fine).write(name, 112 if fine else 64)
    if model == "wagon":
        return wagon(fine).write(name, 88 if fine else 48, reach=7)
    if model == "link":
        return coupling().write(name, 32, reach=1.7)
    if model.startswith("goods-") and model[6:] in GOODS:
        return cargo(model[6:], fine).write(
            name, 88 if fine else 48, reach=6.35, bias=0.227 if model == "goods-h" else 0.068
        )
    raise ValueError("Unknown part: " + name)


if __name__ == "__main__":
    keys = sys.argv[1:] or ["engine", "engine-s", "stand"]
    if keys == ["grove"]:
        for f in [True, False]:
            plantings(f)
        keys = [part + suffix for part in TREES for suffix in ["", "-s"]]
    if keys == ["scatter"]:
        for f in [True, False]:
            scatter(f)
        keys = list(PATTERNS)
    if keys == ["field"]:
        keys = [part + suffix for part in ["earth", "water", "bridges"] for suffix in ["", "-s"]] + [
            "case",
            "desk",
        ]
    if keys == ["track"]:
        keys = [part + suffix for part in ["rail", "points", "sleepers"] for suffix in ["", "-s"]]
    if keys == ["freight"]:
        keys = ["link", "wagon", "wagon-s"] + [
            "goods-" + letter + suffix for letter in GOODS for suffix in ["", "-s"]
        ]
    for key in keys:
        make(key)
    subprocess.run(["node", str(HERE.parent / "court" / "press.mjs"), "--line", *keys], check=True)
