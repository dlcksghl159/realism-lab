"""Granite masses outside the parapet. Work in metres until packing."""

import argparse
from functools import lru_cache
import numpy as np
from loom import Loom, X, Y, Z, xyz, angles, tau, unit, rot, material
from passes import grid, field, lookup
from terrace import AXIS

# angle, radius, crown height, approximate half-width and depth in metres
CLUSTERS = [
    (0.15, 13.71, 2.33, 2.37, 1.64),
    (0.495, 13.55, 0.83, 2.21, 1.91),
    (0.745, 15.99, 3.32, 2.26, 2.08),
    (1.074, 15.38, 2.07, 1.77, 1.54),
    (1.255, 12.92, 1.19, 2.18, 1.955),
    (1.515, 13.44, 0.437, 1.36, 1.83),
    (1.66, 16.34, 1.74, 1.49, 1.89),
    (2.235, 18.135, 0.881, 1.67, 2.06),
    (2.363, 12.71, 0.579, 1.56, 1.55),
    (2.753, 13.15, 1.15, 2.15, 2.24),
    (2.93, 15.788, 2.478, 2.24, 2.58),
    (3.193, 12.7, 0.652, 1.94, 1.919),
    (3.51, 14.2, 1.941, 2.25, 2.001),
    (3.94, 15.49, 3.14, 2.84, 2.18),
    (4.237, 12.76, 2.061, 1.674, 1.958),
    (4.633, 13.91, 0.96, 1.869, 1.96),
    (4.89, 15.013, 0.191, 1.181, 1.42),
    (5.419, 13.418, 1.597, 1.54, 1.68),
    (5.754, 12.919, 2.29, 1.61, 2.214),
    (6.04, 16.799, 0.398, 1.87, 1.736),
]


@lru_cache(None)
def relief():
    return grid()[0][:, :, 1]


def ground(x, z):
    return float(lookup(relief(), np.array([[x]]), np.array([[z]]))[0, 0])


def polar(a, r):
    return np.array([r * np.sin(a), 0.0, r * np.cos(a)])


def profile(k, axes, rng):
    # Support planes clip the corners of a box. Soften their intersections
    # by replacing max(dot) with a high-order norm, then carve strata.
    a = angles(k)
    v = np.linspace(-tau / 4, tau / 4, k // 2 + 1)[:, None]
    d = xyz(np.cos(v) * np.sin(a), np.sin(v), np.cos(v) * np.cos(a))
    planes = np.vstack((np.eye(3), -np.eye(3)))
    planes[:, 1] += rng.uniform(-0.264, 0.246, size=6)
    planes = unit(planes)
    planes += rng.uniform(-0.094, 0.094, size=planes.shape)
    extra = unit(rng.normal(size=(19, 3))) * rng.uniform(0.74, 1.109, (19, 1))
    q = np.maximum(0.0, d @ np.vstack((planes, extra)).T)
    length = 1.0 / np.power(np.sum(q**16, 2), 1.0 / 16.0)
    p = d * length[:, :, None]
    x, y, z = p.transpose(2, 0, 1)
    shift = rng.uniform(0.0, 2.0)
    patch = field(x + z * 0.52 + shift, y - x * 0.27 + z * 0.786, 0.385, 952)
    seams = y + 0.13 * x - 0.19 * z + 0.048 * patch + shift
    cut = np.exp(-np.square(np.sin(7.46 * seams) * 5.6))
    vein = field(x + z * 0.64 + shift, z * 0.41 + y * 2, 0.527, 361)
    r = 0.997 + 0.063 * patch + 0.035 * vein - 0.067 * cut
    return p * r[:, :, None] * axes, vein, cut


def mass(s, center, extent, basis, rng, k):
    u, vein, cut = profile(k, extent, rng)
    p = u @ basis.T + center
    # Keep a rock's back face below the local terrain and away from the
    # combat slab. Anchor the archipelago outside both stone paths.
    local = p @ rot(Y, AXIS)
    r = np.hypot(p[:, :, 0], p[:, :, 2])
    if r.min() < 9.79 or np.any((np.abs(local[:, :, 0]) < 2.19) & (abs(local[:, :, 2]) > 9.0)):
        return False
    m = material("666763", 1, 0.637, 0, rng.uniform(0.19, 0.95))
    color = np.array([119, 119, 111]) * rng.uniform(0.743, 1.166)
    shade = color * (0.973 + 0.075 * vein - 0.096 * cut)[:, :, None]
    s.grid(p * 1000, m, color=shade, closed=True, uv=np.zeros((*r.shape, 2)))
    return True


def outcrops(s):
    count = 0
    for index, (a, r, top, width, depth) in enumerate(CLUSTERS):
        rng = np.random.default_rng(7472 + index)
        lean = rng.uniform(-0.165, 0.19)
        tilt = rng.uniform(-0.16, 0.16)
        for j in range(14):
            if not j:
                az, d, w, b = a, r, width, depth
                high = top
            else:
                az = a + rng.normal() * 0.94 * width / r
                d = r + rng.uniform(-1.45, 1.47) * depth
                w = width * rng.uniform(0.129, 0.519)
                b = w * rng.uniform(0.73, 1.48)
                high = top - rng.uniform(0.216, 2.37)
            base = polar(az, d)
            ground_y = ground(base[0], base[2])
            if j:
                # Outliers follow the scale of their own footprint. Avoid
                # narrow rocks that reach the height of the parent mass.
                high = min(high, ground_y + (w + b) * 1.42)
            high = max(ground_y + 0.29, high)
            h = max((high - ground_y) * 0.614, w * 0.583)
            center = base + Y * (high - h)
            axes = (
                rot(Y, az + rng.uniform(-0.051, 0.267))
                @ rot(X, tilt)
                @ rot(Z, lean + rng.uniform(-0.097, 0.062))
            )
            count += mass(s, center, [w, h, b], axes, rng, 30 if j == 0 else 16 if j < 5 else 12)
    print(count, "outcrops")
    assert count > 128


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--samples", type=int, default=24)
    s = Loom()
    outcrops(s)
    s.save("crag", pitch=1.2, ao=a.parse_args().samples, reach=2.26, bias=0.008)
