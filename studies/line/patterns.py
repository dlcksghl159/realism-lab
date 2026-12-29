"""Rebuild only the requested originals in the private staging directory."""

import sys
import subprocess

from parts import HERE
from engine import engine
from bench import stand
from orchard import plantings, TREES
from harvest import market, fence
from depot import depot
from tank import tower
from millwork import afloat, mill
from bridges import crossings
from scatter import plant, scatter, PATTERNS
from field import terrain, case, table, stream
from track import moving, trackbed, rails
from freight import wagon, coupling, cargo, GOODS


def make(name):
    if name == "plinth":
        return stand(84).write(name, 40, pitch=59)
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
    if model == "fence":
        return fence(fine).write(name, 48, pitch=60, reach=6, bias=0.078)
    if model == "market":
        return market(fine).write(name, 64 if fine else 32, pitch=69, reach=9, bias=0.069)
    if model == "depot":
        return depot(fine).write(name, 64 if fine else 32, pitch=69, reach=12, bias=0.087)
    if model == "tower":
        return tower(fine).write(name, 64 if fine else 32, pitch=64, reach=14, bias=0.087)
    if model == "mill":
        return mill(fine).write(name, 64 if fine else 32, pitch=77, reach=12, bias=0.084)
    if model == "wheel":
        return afloat(fine).write(name, 72 if fine else 32, pitch=79, reach=8, bias=0.061)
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
    if keys == ["village"]:
        keys = [
            part + suffix
            for part in ["mill", "wheel", "tower", "depot", "market", "fence"]
            for suffix in ["", "-s"]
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
