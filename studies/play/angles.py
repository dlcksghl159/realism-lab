"""Locked home and transfer views. Coordinates in the local glTF frame."""

import json
from pathlib import Path
from math import atan2, cos, hypot, pi, sin
import random

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / ".local" / "bar-play" / "images"
VIEWS = json.loads((HERE / "views.json").read_text(encoding="utf8"))


def move(view, turn, elev, scale):
    x, y, z = (a - b for a, b in zip(view["eye"], view["aim"]))
    r = hypot(x, y, z)
    a = atan2(x, z) + turn
    b = atan2(y, hypot(x, z)) + elev
    delta = (sin(a) * cos(b), sin(b), cos(a) * cos(b))
    eye = [t + r * d for t, d in zip(view["aim"], delta)]
    return dict(view, eye=eye, mm=view["mm"] * scale)


def test_views():
    rnd = random.Random(854302)
    for view in VIEWS:
        for sign, tag in ((-1, "a"), (1, "b")):
            v = move(
                view,
                sign * rnd.uniform(0.132, 0.285),
                rnd.uniform(-0.054, 0.094),
                rnd.uniform(0.947, 1.108),
            )
            yield dict(v, id=view["id"] + "-" + tag)


TRACKS = {
    "grate": ("counter", 0.037, 0.013, 0.012, 552, 384, 488, 208),
    "gauge": ("dial", -0.054, 0.025, 0.031, 240, 52, 312, 532),
    "nozzle": ("pour", 0.093, 0.017, -0.024, 296, 0, 648, 224),
    "spoon": ("table", -0.063, -0.031, 0.022, 313, 476, 656, 224),
}


def moving():
    for name, (view, a, b, c, x, y, w, h) in TRACKS.items():
        v = next(k for k in VIEWS if k["id"] == view)
        crop = (
            max(0, x - 24),
            max(0, y - 24),
            min(1280, x + w + 24),
            min(720, y + h + 24),
        )
        for i in range(21):
            t = (i - 10) / 10
            q = move(v, a * t, b * sin(pi * t / 2), 1 + c * t)
            yield dict(q, id=f"{name}-{i:02d}", region=(x, y, w, h), crop=crop)


def poses(part):
    if part == "glint":
        return list(moving())
    if part == "dev":
        return list(VIEWS)
    if part == "test":
        return list(test_views())
    raise ValueError(part)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True, parents=True)
    for part in ("dev", "test", "glint"):
        (OUT / (part + ".json")).write_text(
            json.dumps(poses(part), indent=2) + "\n", encoding="ascii"
        )
