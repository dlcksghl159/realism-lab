"""A continuous depth proxy for the six trees, tested on twelve new clouds."""

from argparse import ArgumentParser
import csv
from io import StringIO
from math import cos, sin, tan, radians
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from canopy import PARAMS, grow, W, H, SCALE, Y, render, CACHE

NX, NY = 28, 64
ANGLE = [7, 11, 15, 19, 23]
POSES = [0] + ANGLE + [-v for v in ANGLE]
HERE = Path(__file__).resolve().parent
UNIT = 65536


def fit(cloud, nx=NX, ny=NY, sigma=0.38, tips=False):
    x = np.clip((cloud[:, 0] * (SCALE / W) + 0.5) * nx, 0, nx - 0.0001)
    y = np.clip((0.5 + (cloud[:, 1] - 0.5) * SCALE / H) * ny, 0, ny - 0.0001)
    i = x.astype(int)
    j = y.astype(int)
    u, v = x - i, y - j
    ids = np.column_stack(
        [
            j * (nx + 1) + i,
            j * (nx + 1) + i + 1,
            (j + 1) * (nx + 1) + i,
            (j + 1) * (nx + 1) + i + 1,
        ]
    )
    raw = np.stack(
        [
            np.maximum(0, 1 - u - v),
            np.minimum(u, 1 - v),
            np.minimum(v, 1 - u),
            np.maximum(0, u + v - 1),
        ],
        axis=-1,
    )
    weights = raw * cloud[:, 3:4]
    if tips:
        weights *= 0.3 + np.abs(cloud[:, :1] * 12) ** 1.2

    def field(a):
        full = np.bincount(
            ids.ravel(), (a * weights).ravel(), minlength=(nx + 1) * (ny + 1)
        ).reshape(ny + 1, nx + 1)
        return gaussian_filter(full, sigma, mode="nearest")

    z = field(cloud[:, 2:3]) / (field(1.0) + 0.000008)
    limit = 0.73 * (W / SCALE) / nx
    for r in (range(1, nx + 1), range(nx - 1, -1, -1)):
        for k in r:
            prior = z[:, k - r.step]
            z[:, k] = np.clip(z[:, k], prior - limit, prior + limit)
    bent = cloud.copy()
    bent[:, 2] = np.sum(z.ravel()[ids] * raw, axis=1)
    return bent, z


def project(cloud, angle):
    q = radians(angle)
    across = np.array([cos(q), 0.0, -sin(q)])
    front = np.array([sin(q), 0.0, cos(q)])
    hit, _ = render(cloud, across, Y, front, SCALE * 2.0, W * 2, H * 2, -1.0, 1.0)
    return hit >= 0


def shrink(mask, b):
    return mask.reshape(H * 2 // b, b, W * 2 // b, b).mean((1, 3))


def encode(field):
    return np.uint8(np.clip(np.round(field * 640.0) + 128.0, 0, 255))


def lookup(values, y, x):
    return map_coordinates(values, np.stack([y, x]), order=1, mode="nearest")


def sampled(atlas, field, angle):
    h, w = atlas.shape
    q = radians(angle)
    slope = np.clip(tan(q), -tan(radians(35)), tan(radians(35)))
    cy, cx = np.indices((h, w), dtype=float)
    uy = 1.0 - (cy + 0.5) / h
    ux = ((cx + 0.5) / w - 0.5) / cos(q) + 0.5
    sx = ux
    for _ in range(2):
        z = lookup(field, uy * NY, sx * NX)
        sx = ux + slope * z * SCALE / W
    return lookup(atlas, cy, ux * w - 0.5), lookup(atlas, cy, sx * w - 0.5)


def frames(index):
    cloud = grow(21430 + index, *PARAMS[index % len(PARAMS)])
    flat = cloud.copy()
    flat[:, 2] = 0.0
    layers = cloud.copy()
    layers[:, 2] = np.where(
        cloud[:, 2] < -0.036, -0.073, np.where(cloud[:, 2] >= 0.036, 0.073, 0.0)
    )
    bent, depth = fit(cloud)
    grid = (encode(depth).astype(float) - 128.0) / 640.0
    source = project(cloud, 0)
    assert not source[:, 0].any() and not source[:, -1].any()
    for angle in POSES:
        truth = project(cloud, angle)
        assert not truth[:, 0].any() and not truth[:, -1].any()
        zero = project(flat, angle)
        three = project(layers, angle)
        bend = project(bent, angle)
        for size in [88, 176]:
            b = 704 // size
            flat_uv, bend_uv = sampled(shrink(source, b), grid, angle)
            results = {
                "reference": shrink(truth, b),
                "flat": shrink(zero, b),
                "layers": shrink(three, b),
                "bend": shrink(bend, b),
                "atlas": flat_uv,
                "warp": bend_uv,
                "cut": flat_uv >= 0.355,
                "warpcut": bend_uv >= 0.355,
            }
            q = {k: np.rint(v * UNIT).astype("i4") for k, v in results.items()}
            if not angle:
                for key in list(q)[1:6]:
                    assert np.array_equal(q["reference"], q[key])
            yield angle, size, q


def rows(index):
    previous = {}
    for angle, size, images in frames(index):
        ref = images["reference"]
        for key, data in list(images.items())[1:]:
            name = size, key, int(np.sign(angle))
            delta = data - ref
            last, count, change = 0, 0, -1
            if name in previous:
                last, count, old = previous[name]
                change = np.abs(delta - old).sum()
            previous[name] = angle, ref.sum(), delta
            yield dict(
                tree=index,
                angle=angle,
                size=size,
                method=key,
                reference=ref.sum(),
                ink=data.sum(),
                loss=np.abs(delta).sum(),
                previous_angle=last,
                previous=count,
                change=change,
            )


def run():
    data = StringIO()
    for index in range(12):
        print(index, flush=True)
        values = list(rows(index))
        if not index:
            writer = csv.DictWriter(data, list(values[0]), lineterminator="\n")
            writer.writeheader()
        writer.writerows(values)
    return data.getvalue().encode()


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--capture", action="store_true")
    data = run()
    if p.parse_args().capture:
        CACHE.mkdir(exist_ok=True, parents=True)
        (CACHE / "bend.csv").write_bytes(data)
    else:
        assert (HERE / "bend.csv").read_bytes() == data
