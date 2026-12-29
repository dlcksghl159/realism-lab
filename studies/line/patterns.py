"""Rebuild only the requested originals in the private staging directory."""

import sys
import subprocess

from parts import HERE
from engine import engine
from bench import stand


def make(name):
    if name == "stand":
        return stand().write(name, 40, pitch=59)
    fine = not name.endswith("-s")
    model = name.removesuffix("-s")
    if model == "engine":
        return engine(fine).write(name, 112 if fine else 64)
    raise ValueError("Unknown part: " + name)


if __name__ == "__main__":
    keys = sys.argv[1:] or ["engine", "engine-s", "stand"]
    for key in keys:
        make(key)
    subprocess.run(["node", str(HERE.parent / "court" / "press.mjs"), "--line", *keys], check=True)
