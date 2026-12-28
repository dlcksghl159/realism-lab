"""Reusable timber and stone profiles. Dimensions in millimetres."""

import numpy as np
from loom import Y, Z, ZERO, IDENTITY, axis_frame, angles, xyz, unit, material, Loom

# Palette indices are shared by the building, bridge and rail.
OAK = material("773729", 1, 0.68)
RED = material("b9321c", 1, 0.46)
PILLAR = material("aa3022", 1, 0.48, accent=1)
TEAL = material("17635c", 1, 0.51)
AQUA = material("43a68a", 1, 0.55)
DARK = material("173737", 1, 0.66)
INDIGO = material("213954", 1, 0.62)
CREAM = material("f1d698", 1, 0.59)
WHITE = material("e9e0c6", 1, 0.67)
BLACK = material("241d1d", 1, 0.63)
SHINGLE = material("343d46", 2, 0.39, 0.035)
GUTTER = material("242c35", 2, 0.57)
LIGHT = material("6c7377", 2, 0.45)
BASE = material("82817a", 3, 0.73)
SLATE = material("555652", 3, 0.82)
WARM = material("948a79", 3, 0.68)
GOLD = material("e29841", 4, 0.34, 0.932)
GILT = material("f8c465", 4, 0.29, 0.968)
BRONZE = material("936331", 4, 0.47, 0.869)
PATINA = material("417368", 4, 0.53, 0.64)
FIRE = material("ff9237", 5, 0.7)


def box(s, center, size, mat, bevel=0):
    """Hard edges and complete end caps. The chart follows each face."""
    dims = np.asarray(size) * 0.5
    if bevel and min(size) > bevel * 2.25:
        u, v, w = dims
        e = bevel
        line = np.array(
            [
                [-u + e, w],
                [u - e, w],
                [u, w - e],
                [u, -w + e],
                [u - e, -w],
                [-u + e, -w],
                [-u, -w + e],
                [-u, w - e],
                [-u + e, w],
            ]
        )
        end = line.copy()
        end[:, 0] = np.clip(end[:, 0], -u + e, u - e)
        end[:, 1] = np.clip(end[:, 1], -w + e, w - e)
        rows = [
            (-v, line * 0.0001),
            (-v, end),
            (-v + e, line),
            (v - e, line),
            (v, end),
            (v, end * 0.0001),
        ]
        a = np.array([xyz(p[:, 0], y, p[:, 1]) for y, p in rows])
        # Split the long faces at the chamfer to keep normals stable.
        with s.at(center):
            for i in range(8):
                q = a[:, i : i + 2]
                s.grid(q, mat)
        return
    verts = []
    norm = []
    charts = []
    for j in range(3):
        i, k = (j + 1) % 3, (j + 2) % 3
        for sign in [-1, 1]:
            a = (IDENTITY[i] * dims[i]) * sign
            b = IDENTITY[k] * dims[k]
            n = IDENTITY[j] * sign
            pos = np.array(center) + dims[j] * n
            verts.extend([pos - a - b, pos + a - b, pos - a + b, pos + a + b])
            norm.extend([n] * 4)
            charts.extend([[0, 0], [dims[i] * 2, 0], [0, dims[k] * 2], [dims[i] * 2, dims[k] * 2]])
    f = np.arange(6)[:, None, None] * 4 + np.array([[0, 1, 2], [1, 3, 2]])
    s.add(np.array(verts), f.reshape(-1, 3), np.array(norm), mat, charts)


def beam(s, start, end, size, mat, guide=Y, bevel=0):
    a, b = np.asarray(start), np.asarray(end)
    u = b - a
    axis = axis_frame(u, guide)
    h, w = np.broadcast_to(np.array(size), (2,))
    with s.at((a + b) * 0.5, axis):
        box(s, ZERO, [h, np.linalg.norm(u), w], mat, bevel)


def rod(s, a, b, r, mat, n=10):
    a, b = np.array(a), np.array(b)
    axis = b - a
    basis = axis_frame(axis, IDENTITY[np.argmin(np.abs(axis))])
    h = np.linalg.norm(axis)
    with s.at(a, basis):
        s.loft([(0, r * 0.01), (0, r), (h, r), (h, r * 0.01)], mat, n)


def socket(s, pos, r, h, mat, n=14):
    with s.at(pos):
        s.loft([(-h * 0.5, r * 0.89), (-h * 0.32, r), (h * 0.32, r), (h * 0.5, r * 0.89)], mat, n)


def ring(s, center, r, width, mat, n=24, guide=Y, depth=1):
    a = angles(n)
    with s.at(center, axis_frame(guide, IDENTITY[np.argmin(np.abs(guide))])):
        s.rope(xyz(r * np.sin(a), 0, r * np.cos(a)), width, mat, 6, loop=True, guide=Y, ratio=depth)


class Part:
    """Repeat a profile under the current transform without rebuilding it."""

    def __init__(self, fn, *args):
        model = Loom()
        fn(model, *args)
        self.p, self.n, self.f, self.v = [np.concatenate(items) for items in zip(*model.layers)]

    def put(self, s, p=ZERO, basis=IDENTITY, tint=1):
        m = s.m @ basis
        points = self.p @ m.T + s.o + s.m @ np.asarray(p)
        norm = unit(self.n @ np.linalg.inv(m))
        index = self.f if np.linalg.det(m) > 0 else self.f[:, ::-1]
        v = self.v.copy()
        if np.any(np.asarray(tint) != 1):
            v["albedo"][:, :3] = np.clip(v["albedo"][:, :3] * tint, 0, 255)
        s.layers.append((points, norm, index + s.total, v))
        s.total += len(v)


def lotus_end(s, r=82, div=10):
    """Round tile face with a fluted border and a seed boss, facing +Z."""
    with s.at(ZERO, axis_frame(Z)):
        s.loft(
            [
                (-18, r * 0.8),
                (-12, r),
                (9, r),
                (17, r * 0.918),
                (17, r * 0.771),
                (9, r * 0.701),
                (9, r * 0.054),
            ],
            LIGHT,
            div,
        )
        u = angles(24)
        R = (0.457 + 0.22 * np.cos(8 * u)) * r
        factor = np.array([0.127, 0.704, 1.0, 1.24])[:, None]
        radius = R * factor
        p = xyz(radius * np.sin(u), np.array([23, 21, 17, 10])[:, None], radius * np.cos(u))
        s.grid(p, GUTTER, closed=True, flip=True)
        s.blob((0, 21, 0), (r * 0.22, 8, r * 0.22), GOLD, 8, 4)
