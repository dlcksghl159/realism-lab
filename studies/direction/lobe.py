"""Evaluate a rotated anisotropic GGX lobe. No renderer dependency."""

import math
from paths import GRID

UNEQUAL = tuple(i / 100 for i in range(4, 101, 2))
ISO = tuple((r, r, 0) for r in GRID)
ALIGNED = ISO + tuple((x, y, a) for x in UNEQUAL for y in UNEQUAL if x < y for a in (0, 90))
FREE = ALIGNED + tuple(
    (x, y, a)
    for x in UNEQUAL
    for y in UNEQUAL
    if x < y
    for a in range(0, 180, 15)
    if a not in (0, 90)
)
CHOICES = {"iso": ISO, "aligned": ALIGNED, "free": FREE}


def basis(pair, model):
    v, l = pair
    rx, ry, deg = model
    ax, ay = rx * rx, ry * ry
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    vx, vy, vz = c * v[0] + s * v[1], c * v[1] - s * v[0], v[2]
    lx, ly, lz = c * l[0] + s * l[1], c * l[1] - s * l[0], l[2]
    hx, hy, hz = vx + lx, vy + ly, vz + lz
    scale = 1.0 / math.sqrt(hx * hx + hy * hy + hz * hz)
    hx, hy, hz = hx * scale, hy * scale, hz * scale
    den = (hx / ax) ** 2 + (hy / ay) ** 2 + hz * hz
    D = 1.0 / (math.pi * ax * ay * den * den)
    vis = 0.5 / (
        lz * math.sqrt((ax * vx) ** 2 + (ay * vy) ** 2 + vz * vz)
        + vz * math.sqrt((ax * lx) ** 2 + (ay * ly) ** 2 + lz * lz)
    )
    q = max(0.0, 1.0 - (hx * vx + hy * vy + hz * vz)) ** 5
    return lz / math.pi, D * vis * lz * (1 - q), D * vis * lz * q


def predict(params, pair, rotation=0):
    x, y, deg = params["shape"]
    a, b, c = basis(pair, (x, y, deg + rotation))
    return tuple(a * u + b * v + c for u, v in zip(params["diffuse"], params["F0"]))
