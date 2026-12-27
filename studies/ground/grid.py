"""Prospective orientation grid and a direction-dependent placement interval."""

import math
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local" / "ground"
SNAPSHOT = HERE / "snapshot"
PLANES = (0, 5, 15, 35)
NAMES = ("cap25", "wide9", "wide25", "wide81")
DENSE = ("cap25", "cap81", "cap289")
SHAPES = {
    "cap25": (5, math.tan(math.radians(15))),
    "cap81": (9, math.tan(math.radians(15))),
    "cap289": (17, math.tan(math.radians(15))),
    "wide9": (3, 1.0),
    "wide25": (5, 1.0),
    "wide81": (9, 1.0),
}
SCALE = 512
GROUPS = ("Furniture", "Containers & Storage", "Electronics & Appliances")


ADDITIONAL = (
    "Tools & Equipment",
    "Food & Kitchen",
    "Decor & Art",
    "Apparel & Personal Items",
    "Industrial & Infrastructure",
    "Office & Stationery",
    "Leisure",
    "Lighting",
)


def normals(transfer=False):
    for tilt in PLANES:
        t = math.radians(tilt)
        for az in range(7, 360, 30) if tilt else (0,):
            a = math.radians(az)
            yield tilt, az, (math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a))

    if transfer:
        rng = random.Random(43129)
        for i in range(24):
            u, v = rng.random(), rng.random()
            tilt = 1 + 6 * u if i < 12 else 7 + 8 * u
            az = 30 * (i % 12 + v)
            t = math.radians(tilt)
            a = math.radians(az)
            yield tilt, az, (math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a))


def projection(points, n):
    return points[:, 0] * n[0] + points[:, 1] * n[1] + points[:, 2] * n[2]


def box_min(low, high, n):
    return sum((l if s >= 0 else h) * s for l, h, s in zip(low, high, n))


class Grid:
    def __init__(self, points, shape):
        import numpy as np

        self.count, self.radius = SHAPES[shape]
        self.step = 2 * self.radius / (self.count - 1)
        self.heights = []
        self.witness = []
        for z in np.linspace(-self.radius, self.radius, self.count):
            for x in np.linspace(-self.radius, self.radius, self.count):
                values = projection(points, (x, 1.0, z))
                i = int(values.argmin())
                self.heights.append(float(values[i]))
                self.witness.append(tuple(float(v) for v in points[i]))

    def bounds(self, n):
        if n[1] <= 0:
            return None
        u, v = n[0] / n[1], n[2] / n[1]
        if max(abs(u), abs(v)) > self.radius:
            return None
        x, z = (u + self.radius) / self.step, (v + self.radius) / self.step
        ix, iz = min(self.count - 2, int(x)), min(self.count - 2, int(z))
        dx, dz = x - ix, z - iz
        base = ix + self.count * iz
        indices = (base, base + 1, base + self.count, base + self.count + 1)
        weights = ((1 - dx) * (1 - dz), dx * (1 - dz), (1 - dx) * dz, dx * dz)
        low = n[1] * math.fsum(w * self.heights[i] for w, i in zip(weights, indices))
        high = min(sum(a * b for a, b in zip(self.witness[i], n)) for i in indices)
        return low, high
