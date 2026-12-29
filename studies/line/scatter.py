"""Ground cover made from repeatable local patterns. Each placement costs 16 bytes."""

import json
import struct
import numpy as np

from parts import Shop, Y, TAU, ZERO, WORK, material, rgb, xyz, unit, rot, shade
from field import boundary, survey, pads, WIDTH, DEPTH, CORNER, WATER, creek, shore

RECORD = np.dtype(
    [
        ("p", "<i2", (3,)),
        ("theta", "<u2"),
        ("scale", "u1", (3,)),
        ("tint", "u1", (3,)),
        ("tilt", "i1", (2,)),
    ]
)
assert RECORD.itemsize == 16


class Layout:
    def __init__(self):
        self.rows = {}

    def put(self, key, p, theta, size=1, tint=1, tilt=0):
        p = np.asarray(p).reshape(-1, 3)
        if not len(p):
            return
        assert np.max(abs(p)) < 655
        assert np.max(size) < 3.99 and np.min(size) > 0.012
        data = np.empty(len(p), RECORD)
        data["p"] = np.rint(p * 50)
        data["theta"] = np.rint((np.asarray(theta) % TAU) * 65536 / TAU).astype("u4") % 65536
        data["scale"] = np.rint(np.asarray(size) * 64)
        data["tint"] = np.clip(np.rint(np.asarray(tint) * 160), 0, 255)
        data["tilt"] = np.clip(np.rint(np.asarray(tilt) * 100), -127, 127)
        self.rows.setdefault(key, []).append(data)

    def write(self, key):
        raw = {k: np.concatenate(v) for k, v in self.rows.items()}
        counts = {k: len(data) for k, data in raw.items()}
        meta = json.dumps(counts, separators=(",", ":")).encode()
        out = WORK / "site/gear" / (key + ".bin")
        out.parent.mkdir(exist_ok=True, parents=True)
        with out.open("wb") as f:
            f.write(struct.pack("<I", len(meta)))
            f.write(meta)
            for v in raw.values():
                f.write(v.tobytes())
        print(key, counts, out.stat().st_size, "bytes")


def heights(x, z, fine=True):
    # Recover the actual two triangles at a point in the terrain grid.
    count = 334 if fine else 233
    rows = int(count * 0.467)
    j = np.clip((z + DEPTH) * (rows - 1) / (2 * DEPTH), 0, rows - 1.00001)
    v = np.floor(j)
    b = j - v
    z1 = v / (rows - 1) * (2 * DEPTH) - DEPTH
    z2 = (v + 1) / (rows - 1) * (2 * DEPTH) - DEPTH

    def half(t):
        return (
            WIDTH
            - CORNER
            + np.sqrt(np.maximum(0, CORNER**2 - np.maximum(0, abs(t) - DEPTH + CORNER) ** 2))
        )

    w1, w2 = half(z1), half(z2)
    w = (1 - b) * w1 + b * w2
    u = np.clip((x / w + 1) * 0.5 * (count - 1), 0, count - 1.00001)
    a = u - np.floor(u)
    x0 = np.floor(u) * 2 / (count - 1) - 1
    x1 = x0 + 2 / (count - 1)
    xx = np.stack([x0 * w1, x1 * w1, x0 * w2, x1 * w2])
    zz = np.stack([z1, z1, z2, z2])
    h00, h10, h01, h11 = np.rint(survey(xx, zz)[0] * 58) / 58
    return np.where(
        a + b < 1,
        (1 - a - b) * h00 + a * h10 + b * h01,
        (a + b - 1) * h11 + (1 - b) * h10 + (1 - a) * h01,
    )


def grit(s):
    # A faceted shard in a dark stone mix.
    p = np.array(
        [
            [-1, 0, -0.24],
            [-0.38, 0.16, 0.91],
            [0.52, 0.02, 0.69],
            [0.96, 0.1, -0.42],
            [-0.14, 0.02, -0.78],
            [-0.29, 0.62, 0.22],
            [0.36, 0.611, -0.11],
            [0, -0.48, 0],
        ]
    )
    tri = np.array(
        [
            [0, 1, 5],
            [1, 2, 5],
            [5, 2, 6],
            [6, 2, 3],
            [6, 3, 4],
            [5, 6, 4],
            [5, 4, 0],
            [1, 0, 7],
            [2, 1, 7],
            [3, 2, 7],
            [4, 3, 7],
            [0, 4, 7],
        ]
    )
    p = p[tri]
    n = unit(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]))
    s.add(
        p,
        np.arange(3 * len(tri), dtype="i").reshape(-1, 3),
        np.repeat(n, 3, axis=0),
        material("887865", 7, 0.671),
        p[..., :2],
    )


def stone(s):
    def facet(p, a):
        return (
            p
            * (1 + np.sin(a * 5 + 0.637 * p[..., 1]) * 0.076 + np.sin(p[..., 2] * 3.17 + a) * 0.073)[
                ..., None
            ]
        )

    s.loft(
        [
            (-2.916, 0.197),
            (-1.8, 3.6, 2.9),
            (0.472, 4.14, 3.372),
            (1.593, 3.622, 3.153),
            (2.578, 2.109, 1.798, -0.5, 0.201),
            (2.824, 0, 0, -0.47, 0.224),
        ],
        material("827666", 7, 0.63),
        9,
        fn=facet,
    )


def tuft(s):
    # A different lean on each blade. Dark roots and wider, sunnier tips.
    for i in range(6):
        a = i * TAU * 0.381966
        with s.at(ZERO, rot(Y, a)):
            r = 0.377 + (i * 0.37861) % 1
            h = 2.368 + (i * 0.63962) % 1 * 1.64
            tip = [r * 1.917, h, 0.403]
            p = np.array([[r * 0.27, -0.681, -0.389], [r * 0.27, -0.681, 0.389], tip])
            n = unit(np.cross(p[1] - p[0], p[2] - p[0]))
            c = rgb("94a350") * np.array([0.512, 0.55, 1.113 - 0.059 * i])[:, None]
            s.add(
                p,
                np.array([[0, 1, 2]], "i"),
                np.repeat(n[None, :], 3, 0),
                material("94a350", 8, 0.823),
                p[:, :2],
                color=c,
            )


def sedge(s):
    for i in range(9):
        with s.at(ZERO, rot(Y, i * TAU * 0.38196)):
            t = np.linspace(0, 1, 4)[:, None]
            w = np.array([-0.687, 0.687]) * (1 - t * 0.964)
            h = 5.91 + 3.17 * (i * 0.6138 % 1)
            p = xyz(0.478 + t * (1.38 + i * 0.185) * (0.684 + t**1.58), -1 + h * t, w)
            c = rgb("75863b") * (0.521 + 0.68 * t[..., None])
            s.grid(p, material("75863b", 8, 0.65), color=c)


def daisies(s):
    for i in range(4):
        with s.at(ZERO, rot(Y, i * TAU * 0.382)):
            h = 2.48 + (i * 0.83156) % 1 * 2.176
            w = 0.543 + i * 0.421
            s.rod([0, -0.6, 0], [w, h, 0], 0.148, material("4d632a", 8, 0.67), 3)
            c = shade(material("ffe9ac", 8, 0.59), 0.983 + 0.067 * np.cos(i * 2.716))
            p = [w, h, 0]
            s.dome(p, Y, 0.883, c, 6, 0.56)


PATTERNS = dict(grit=grit, pebble=stone, tuft=tuft, sedge=sedge, blooms=daisies)


def plant(key):
    s = Shop(False)
    PATTERNS[key](s)
    return s


def scatter(fine=True):
    gen = np.random.default_rng(256164)
    layout = Layout()

    def group(key, mask, x, z, sizes, colour, y=0, tilt=0.13):
        mid = np.flatnonzero(mask)
        if not fine:
            ratio = dict(grit=0.312, tuft=0.273, blooms=0.561, pebble=0.69, sedge=0.511)[key]
            mid = mid[gen.uniform(size=len(mid)) < ratio]
        x, z = x[mid], z[mid]
        h = heights(x, z, fine)
        count = len(x)
        scale = gen.uniform(*sizes, (count, 1)) * gen.uniform(0.762, 1.235, (count, 3))
        if key == "grit":
            scale[:, 1] *= 0.731
        if key == "pebble":
            wet = 1 - np.clip((h - WATER + 1.148) / 2.961, 0, 1)
            h = np.maximum(WATER - scale[:, 1] * 1.762, h - 0.534 * scale[:, 1])
            colour = colour.copy()
            colour[mid] *= 1 - wet[:, None] * 0.275
        layout.put(
            key,
            xyz(x, h + y, z),
            gen.uniform(0, TAU, count),
            scale,
            colour[mid] * gen.uniform(0.846, 1.157, (count, 1)),
            gen.uniform(-tilt, tilt, (count, 2)),
        )

    # Reject by signed distance. Scatter projection follows the shipping mesh,
    # including the differently tessellated low-cost surface.
    def points(n):
        return gen.uniform(-WIDTH, WIDTH, n), gen.uniform(-DEPTH, DEPTH, n)

    x, z = points(123000)
    _, rail, bank, path, (v, n, d) = survey(x, z)
    inside = boundary(x, z) < -1.82
    ballast = (
        (rail < 20.921)
        & (bank > 8.58)
        & inside
        & (gen.uniform(size=len(x)) < 0.68 + 0.436 * (rail > 13))
    )
    c = xyz(0.731 + v * 0.341, 0.749 + n * 0.344, 0.76 + d * 0.417)
    group("grit", ballast, x, z, (0.577, 1.412), c, -0.083, 0.364)
    trackedge = (rail > 17.951) & (rail < 24) & (bank > 9) & inside & (d > 0.533)
    gravel = (path < 9.61) & (bank > 10) & (n > 0.526) & inside
    group("grit", trackedge | gravel, x, z, (0.49, 1.431), c * [1.15, 1.11, 0.946], -0.159, 0.143)
    moss = 0.4 * v + 0.2 * n + 0.4 * d
    yard = (pads(x, z) < 0.61) & inside & (path > 7.824)
    green = xyz(0.612 + 0.572 * moss, 0.857 + 0.246 * v, 0.743 + 0.429 * d)
    grass = (
        (rail > 20.5 + d * 3.61)
        & (bank > 3.22)
        & yard
        & (gen.uniform(size=len(x)) < 0.056 + 0.352 * moss * moss)
    )
    group("tuft", grass, x, z, (0.393, 1.334), green, -0.245, 0.17)
    flower = grass & (d > 0.57) & (n > 0.54) & (gen.uniform(size=len(x)) < 0.335)
    petals = xyz(0.989, 1 - 0.521 * (v > 0.62), 1 - 0.575 * (moss > 0.68) + 0.371 * (v > 0.57))
    group("blooms", flower, x, z, (0.372, 0.911), petals, -0.249, 0.198)
    verge = yard & (rail > 20.16) & (rail < 31.33) & (bank > 4) & (n > 0.535) & (v < 0.643)
    roadside = yard & (rail > 23) & (bank > 5) & (path < 14.41) & (d > 0.57)
    group("tuft", verge | roadside, x, z, (0.619, 1.493), green * [1.16, 1.044, 0.89], -0.273, 0.248)

    z = gen.uniform(-DEPTH + 4, DEPTH - 4, 3561)
    x = creek(z) + gen.choice([-1, 1], len(z)) * (shore(z) + gen.uniform(-6.1, 9, len(z)))
    _, rail, bank, path, (v, n, d) = survey(x, z)
    c = xyz(0.896 + 0.26 * d, 0.861 + 0.312 * n, 0.866 + 0.222 * v)
    rocks = (bank < 7.14) & (gen.uniform(size=len(x)) < 0.293) & (n > 0.26)
    group("pebble", rocks, x, z, (0.39, 1.721), c, -0.46, 0.368)
    reed = (bank > -0.59) & (rail > 23.327) & (path > 8) & (d > 0.41)
    group("sedge", reed, x, z, (0.415, 1.211), c, -0.76, 0.138)
    # Reserve the stand floor and road equipment, without moving another patch
    # when a local clearing is added.
    for name in ["grit", "tuft", "blooms"]:
        for j, group_data in enumerate(layout.rows[name]):
            dx, _, dz = group_data["p"].T * 0.02
            shop = (np.abs(dx - 207) < 29) & (np.abs(dz - 216) < 17)
            truck = (np.abs(dx - 323) < 49) & (np.abs(dz + 0.058 * (dx - 298.0) - 178.0) < 11.9)
            layout.rows[name][j] = group_data[~(shop | truck)]
    layout.write("seeds" + ("" if fine else "-s"))
