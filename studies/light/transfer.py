"""Check the dial on its production camera move. See transfer.md."""

from array import array
import argparse
import json
import math
from statistics import fmean, median

from data import SNAPSHOT, ROOT, CACHE
from gauge import save_strip, unpack

MODES = ("thin", "clear")
SEQUENCE = (20, 40, 41, 42, 43, 44, 48, 49, 50, 81)
SIDE = 800
GRID = 128
RADIUS = 0.029
OUT = ROOT / "docs" / "media" / "light" / "edit"


def minus(x, y):
    return [a - b for a, b in zip(x, y)]


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return [y * w - z * v, z * u - x * w, x * v - y * u]


def normalize(x):
    return [a / math.hypot(*x) for a in x]


def basis(record):
    forward = normalize(minus(record["target"], record["eye"]))
    right = normalize(cross(forward, [0, 0, 1]))
    up = cross(right, forward)
    return right, up, forward


def project(rig, record):
    step = 1920 * record["lens"] / 36
    u, v, w = basis(record)

    def product(a, b):
        return sum(i * j for i, j in zip(a, b))

    def at(x, z):
        local = (x, -0.1489, 0.295 + z, 1)
        world = [product(axis, local) for axis in rig[:3]]
        delta = minus(world, record["eye"])
        scale = step / product(w, delta)
        return 959.5 + scale * product(u, delta), 539.5 - scale * product(v, delta)

    return at


def bounds(projector):
    u, v = projector(0.0, 0.0)
    x = max(0, min(1920 - SIDE, round(u + 0.5) - SIDE // 2))
    y = max(0, min(1080 - SIDE, round(v + 0.5) - SIDE // 2))
    return (x, y, x + SIDE, y + SIDE)


def pose(frame, row, sun):
    assert not row.get("seated")
    assert row["shot"] == "pressure" and row["frame"] == frame and row["width"] == 1920
    assert round(row["shutter"], 4) == 0.364 and row["samples"] == 160 and not row["cache"]
    assert row["min_samples"] == 24 and row["adaptive"] == 0.016 and row["lens"] == 90
    if str(frame) in sun:
        comparison = sun[str(frame)][0]
        assert all(
            row[k] == comparison[k] for k in ("eye", "target", "lens", "focus", "stop", "angle")
        )
        # Check look-at reconstruction against Blender's actual camera matrix.
        for i, axis in enumerate(basis(row)):
            for j in range(3):
                expected = comparison["camera"][j][i] * (-1 if i == 2 else 1)
                assert abs(expected - axis[j]) < 1.0e-6
    return project(sun["20"][0]["root"], row)


def build(sun):
    import numpy as np
    from PIL import Image

    records = {}
    for frame in SEQUENCE:
        crops = []
        first = None
        for m in MODES:
            path = CACHE / "film" / ("trial-" + m) / f"bar-{frame:04}.png"
            r = json.loads(path.with_suffix(".json").read_bytes())
            assert r.pop("crystal") == m
            if first is None:
                first = r
            else:
                assert r == first
            rectangle = bounds(pose(frame, r, sun))
            with Image.open(path) as f:
                assert f.size == (1920, 1080) and f.mode == "RGB"
                crops.append(np.asarray(f.crop(rectangle)))
        save_strip(np.concatenate(crops, axis=1), OUT / f"{frame}.png")
        records[str(frame)] = dict(record=first, crop=list(rectangle))
    return records


def read_face(frame, meta, sun):
    at = pose(frame, meta["record"], sun)
    rectangle = bounds(at)
    assert list(rectangle) == meta["crop"]
    pixels = unpack(OUT / f"{frame}.png", SIDE * 2, SIDE)
    left, top = rectangle[:2]
    values = {k: array("d") for k in MODES}
    step = SIDE * 6
    for j in range(GRID):
        z = RADIUS * (1 - (2 * j + 1) / GRID)
        for i in range(GRID):
            x = RADIUS * ((2 * i + 1) / GRID - 1)
            if x * x + z * z > RADIUS * RADIUS:
                continue
            u, v = at(x, z)
            a, b = math.floor(u) - left, math.floor(v) - top
            assert 0 <= a < SIDE - 1 and 0 <= b < SIDE - 1
            dx, dy = u - a - left, v - b - top
            for k, m in enumerate(MODES):

                def value(p):
                    lo = pixels[p] * (1 - dx) + pixels[p + 3] * dx
                    hi = pixels[p + step] * (1 - dx) + pixels[p + step + 3] * dx
                    return lo * (1 - dy) + hi * dy

                start = step * b + 3 * (a + k * SIDE)
                values[m].extend(value(start + c) for c in (0, 1, 2))
    return values


def temporal(fields):
    result = {}
    for i in SEQUENCE:
        if i - 1 not in fields or i + 1 not in fields:
            continue
        row = {}
        for method in MODES:
            a, b, c = [fields[f][method] for f in (i - 1, i, i + 1)]
            assert len(a) == len(b) == len(c)
            d = sorted(abs(y - 0.5 * (x + z)) for x, y, z in zip(a, b, c))
            row[method] = dict(
                mae=round(fmean(d), 6), p95=round(d[math.ceil(0.95 * len(d)) - 1], 6)
            )
        result[str(i)] = row
    assert tuple(result) == ("41", "42", "43", "49")
    return dict(
        triples=result,
        median={m: round(median(x[m]["mae"] for x in result.values()), 6) for m in MODES},
    )


def study(pack=False):
    sun = json.loads((SNAPSHOT / "sun-inputs.json").read_bytes())
    records = SNAPSHOT / "edit-inputs.json"
    if pack:
        records.write_bytes((json.dumps(build(sun), indent=2, allow_nan=False) + "\n").encode())
    poses = json.loads(records.read_bytes())
    fields = {i: read_face(i, poses[str(i)], sun) for i in SEQUENCE}
    (n,) = {len(x) // 3 for row in fields.values() for x in row.values()}
    return dict(points=n, frames=list(SEQUENCE), **temporal(fields))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    result = study(a.pack)
    path = SNAPSHOT / "edit.json"
    if a.pack:
        path.write_bytes((json.dumps(result, indent=2, allow_nan=False) + "\n").encode())
    assert result == json.loads(path.read_bytes())
    print(result)
