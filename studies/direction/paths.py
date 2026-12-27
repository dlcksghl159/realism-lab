"""Angular layouts and the processed RGL holdout data. Standard library only."""

import csv
import json
import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local" / "direction"
REFERENCE = HERE.parent / "reflect"
sys.path.insert(0, str(REFERENCE))
from offaxis import WIDE
from model import GRID as GRID

NAMES = ("iso", "aligned", "free")
AXES = (15, 60, 105, 150)
VIEWS = (20, 50, 65)
RADII = (0.5, 1.5, 3.0, 6.0, 12.0, 20.0)
PHASES = tuple(range(0, 360, 30))
ITEMS = json.loads((REFERENCE / "inputs.json").read_bytes())


def vec(theta, axis):
    t, p = map(math.radians, (theta, axis))
    return math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t)


def training():
    for offset in (0, 45):
        for v, a, t, *phi in WIDE:
            eye = vec(v, a + offset)
            light = vec(t, a + offset + phi[0]) if phi else vec(t - v, a + offset)
            yield eye, light


def test_grid():
    for polar in VIEWS:
        for axis in AXES:
            eye = vec(polar, axis)
            mirror = vec(-polar, axis)
            toward = vec(90 - polar, axis)
            across = vec(90, axis + 90)
            yield eye, mirror
            for radius in RADII:
                for phase in PHASES:
                    u, w, p = vec(radius, phase)
                    light = tuple(u * s + w * b + p * r for s, b, r in zip(toward, across, mirror))
                    yield eye, light


TRAIN = tuple(training())
TEST = tuple(test_grid())
RAYS = TRAIN + TEST


def rows(path):
    samples = {k: [] for k in ITEMS}
    with path.open(newline="", encoding="utf8") as f:
        for row in csv.DictReader(f):
            data = samples[row["material"]]
            index = int(row["ray"])
            rgb = tuple(float(row[k]) for k in ("red", "green", "blue"))
            if index != len(data) or not all(map(math.isfinite, rgb)):
                raise ValueError("Incomplete or invalid direction")
            data.append(rgb)
    if not all(len(x) == len(RAYS) for x in samples.values()):
        raise ValueError("Missing material or direction")
    return samples
