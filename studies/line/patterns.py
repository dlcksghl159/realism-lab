"""Rebuild only the requested originals in the private staging directory."""

import sys
import subprocess

from parts import HERE
from engine import engine
from bench import stand
from track import moving, trackbed, rails
from freight import wagon, coupling, cargo, GOODS


def make(name):
    if name == "stand":
        return stand().write(name, 40, pitch=59)
    fine = not name.endswith("-s")
    model = name.removesuffix("-s")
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
    if keys == ["track"]:
        keys = [part + suffix for part in ["rail", "points", "sleepers"] for suffix in ["", "-s"]]
    if keys == ["freight"]:
        keys = ["link", "wagon", "wagon-s"] + [
            "goods-" + letter + suffix for letter in GOODS for suffix in ["", "-s"]
        ]
    for key in keys:
        make(key)
    subprocess.run(["node", str(HERE.parent / "court" / "press.mjs"), "--line", *keys], check=True)
