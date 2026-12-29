"""Millimetre-scale pattern shop for the railway. All shapes are original."""

import sys
from math import ceil, pi
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / ".local/line"
# Reuse the mesh writer without shadowing local patterns of the same name.
sys.path.insert(0, str(HERE.parent / "court"))
sys.path.insert(0, str(HERE))
from loom import (  # noqa: E402
    IDENTITY,
    ZERO,
    Loom,
    X,
    Y as Y,
    Z,
    rot as rot,
    rgb as rgb,
    bake,
    angles,
    axis_frame,
    curve,
    material,
    shade,
    unit,
    xyz,
)


# The fourth albedo byte selects a tiny set of procedurally textured surfaces.
# 0 paint, 1 metal, 2-4 long grain along x/y/z, 5 cloth, 6 end grain, 7 gravel,
# 8 young leaf, 9 lamp, 10 masonry, 11 glass, 12 paper, 13 short turf.
def paint(hexcode, gloss=0.38, wear=0.45):
    return material(hexcode, 0, gloss, 0.064, wear)


def wood(hexcode, axis=0, rough=0.68):
    return material(hexcode, 2 + axis, rough, 0, 0.45)


def alloy(hexcode, rough=0.32, metal=0.90, wear=0.65):
    return material(hexcode, 1, rough, metal, wear)


JADE = paint("15604a", 0.268, 0.36)
FOREST = paint("0f4035", 0.32, 0.43)
LINING = paint("f8d78a", 0.31, 0.18)
OXIDE = paint("b12a19", 0.36)
LEAD = paint("282c2e", 0.46)
INK = paint("191f23", 0.43)
BROWN = paint("604130", 0.51)
WARM = paint("ebdfbb", 0.42)
RUBY = paint("87251a", 0.33)
SAGE = paint("67a99d")
BRASS = alloy("e5ae56", 0.245, 0.94, 0.36)
GOLD = alloy("f6c976", 0.20, 0.96, 0.23)
COPPER = alloy("d57d40", 0.281, 0.88, 0.44)
BRONZE = alloy("936238", 0.44, 0.71)
OIL = alloy("322a25", 0.54, 0.32)
COAL = alloy("202128", 0.50, 0.34)
RUST = alloy("77462e", 0.66, 0.31, 0.87)
CAST = alloy("414044", 0.50, 0.62)
BLACK = alloy("303033", 0.381, 0.58)
STEEL = alloy("a1a3a1", 0.28, 0.84)
NICKEL = alloy("cbcaca", 0.211, 0.89)
LAMP = material("ffca72", 9, 0.19)
GLASS = material("2a4948", 11, 0.14, 0.33)
OAK = wood("976038")
PINE = wood("da9f62")
GUM = wood("533123")

SIDES = (-1, 1)
TAU = pi * 2


def frame(direction, guide=None):
    if guide is None:
        guide = IDENTITY[np.argmin(np.abs(direction))]
    return axis_frame(direction, guide)


def arc(o, r, a, b, n, axis=Z, guide=X):
    angle = np.linspace(a, b, n + 1)
    return np.array(o) + r * (
        np.cos(angle)[:, None] * guide + np.sin(angle)[:, None] * np.cross(axis, guide)
    )


def meshplane(c, u, v):
    return np.asarray(c) + np.asarray(u)[None, :, :] + np.asarray(v)[:, None, :]


def q(k, r, step):
    h = k - r
    t = np.linspace(-h, h, max(1, ceil(2 * h / step)) + 1)
    return np.r_[-k, t, k] if r else t


class Shop(Loom):
    """Smooth edge normals, separate planar charts, grouped rigid parts."""

    def count(self, n):
        return int(n if self.fine else max(min(6, n), round(n * 0.54)))

    def box(self, c, size, mat, r=0, step=1e4):
        half = np.array(size) * 0.5
        if not self.fine and r < 0.18:
            r = 0
        r = min(r, min(half) * 0.95)
        bounds = half - r
        time = step * (1 if self.fine else 2.5)
        cuts = [q(k, r, time) for k in half]
        for j in range(3):
            i, k = (j + 1) % 3, (j + 2) % 3
            for d in SIDES:
                n = d * IDENTITY[j]
                a = meshplane(
                    n * half[j], (cuts[i] * d)[:, None] * IDENTITY[i], cuts[k][:, None] * IDENTITY[k]
                )
                if r:
                    inner = np.clip(a, -bounds, bounds)
                    normal = unit(a - inner)
                    a = inner + normal * r
                else:
                    normal = np.broadcast_to(n, a.shape)
                self.grid(a + c, mat, normal=normal)

    def strut(self, a, b, size, mat, r=0, guide=None, step=1e4):
        a, b = np.array(a), np.array(b)
        w, d = np.broadcast_to(size, (2,))
        with self.at((a + b) * 0.5, frame(b - a, guide)):
            self.box(ZERO, [w, np.linalg.norm(b - a), d], mat, r, step)

    def turn(self, c, axis, profile, mat, n=24, guide=None, **kwargs):
        with self.at(c, frame(axis, guide)):
            self.loft(profile, mat, self.count(n), **kwargs)

    def shell(self, c, axis, rows, mat, n=24):
        # A hard change of material or surface normal starts a new strip.
        # Profile = axial distance, radius. Preserve a radial seam for the UVs.
        with self.at(c, frame(axis)):
            t = angles(self.count(n))
            rows = np.asarray(rows, float)
            h, r = rows.T[:, :, None]
            p = xyz(np.sin(t) * r, h, np.cos(t) * r)
            grad = np.gradient(rows, axis=0)
            x, y = grad.T[:, :, None]
            normal = unit(xyz(x * np.sin(t), -y, x * np.cos(t)))
            self.grid(p, mat, closed=True, normal=normal)

    def disk(self, c, axis, r, h, mat, n=16, b=0, inner=0):
        # Finite tube centred at c. The axial bevel is part of the silhouette.
        a = h * 0.5
        b = min(b if self.fine or b >= 0.19 else 0, a * 0.85, (r - inner) * 0.42)
        u = r - b
        if b:
            self.shell(c, axis, [(-a, inner), (-a, u)], mat, n)
            self.shell(c, axis, [(-a, u), (-a + b, r), (a - b, r), (a, u)], mat, n)
            self.shell(c, axis, [(a, u), (a, inner)], mat, n)
        else:
            self.shell(c, axis, [(-a, inner), (-a, r)], mat, n)
            self.shell(c, axis, [(-a, r), (a, r)], mat, n)
            self.shell(c, axis, [(a, r), (a, inner)], mat, n)
        if inner:
            self.shell(c, axis, [(a, inner), (-a, inner)], mat, n)

    def rod(self, a, b, r, mat, n=10, closed=False):
        a, b = np.array(a), np.array(b)
        if closed:
            self.disk((a + b) * 0.5, b - a, r, np.linalg.norm(b - a), mat, n)
        else:
            self.turn(a, b - a, [(0, r), (np.linalg.norm(b - a), r)], mat, n)

    def turn_ring(self, c, axis, r, w, mat, n=32, m=8):
        phi = angles(self.count(m))
        self.shell(c, axis, np.column_stack((w * np.sin(phi), r + w * np.cos(phi))), mat, n)

    def dome(self, c, axis, r, mat, n=9, h=0.48):
        t = np.linspace(-0.08, pi * 0.5, 5 if self.fine else 3)
        self.shell(c, axis, np.column_stack((r * h * np.sin(t), r * np.cos(t))), mat, n)

    def pipe(self, anchors, r, mat, n=8, guide=None, samples=4, loop=False):
        p = curve(anchors, samples if self.fine else 2, loop)
        if loop:
            return self.rope(p, r, mat, self.count(n), guide=guide, loop=True)
        # Parallel transport avoids a half-turn or a collapsed ring when a tube
        # curves through the initial guide direction.
        tangents = unit(np.gradient(p, axis=0))
        a = tangents[0]
        if guide is None or abs(a @ guide) > 0.91:
            guide = IDENTITY[np.argmin(abs(a))]
        normal = unit(np.cross(guide, a))
        vec = [normal]
        for b in tangents[1:]:
            denom = 1 + a @ b
            if denom < 1e-6:
                raise ValueError("Tube reverses at a point")
            normal = unit(normal - (a + b) * (normal @ b) / denom)
            vec.append(normal)
            a = b
        v = np.array(vec)
        u = np.cross(tangents, v)
        t = angles(self.count(n))[:, None]
        d = u[:, None, :] * np.sin(t) + v[:, None, :] * np.cos(t)
        self.grid(p[:, None, :] + d * r, mat, closed=True, normal=d)

    def fix(self, c, axis, r, mat=STEEL):
        if self.fine:
            self.disk(c, axis, r * 1.38, r * 0.29, shade(mat, 0.72), 12)
            self.disk(np.array(c) + axis * (r * 0.38), axis, r, r * 0.78, mat, 6, r * 0.08)
        else:
            self.dome(c, axis, r, mat, 6, 0.76)

    def repeat(self, master, origins, bases, tone=None):
        """Bake many rigid copies into one stream. Positions use the parent's frame."""
        if master.bones or self.bones:
            raise ValueError("Static stamps only")
        if not len(origins):
            return
        a, b, faces, attrs = [np.concatenate(x) for x in zip(*master.layers)]
        m = np.asarray(bases) @ np.eye(3)
        if not np.allclose(m @ m.swapaxes(1, 2), np.eye(3)) or np.min(np.linalg.det(m)) < 0:
            raise ValueError("Expected rotations")
        count = len(origins)
        w = np.asarray(origins) @ self.m.T + self.o
        r = (self.m @ m).swapaxes(1, 2)
        p = (a @ r + w[:, None, :]).reshape(-1, 3)
        n = (b @ r).reshape(-1, 3)
        t = faces[None, :, :] + np.arange(count, dtype="i")[:, None, None] * len(a) + self.total
        if np.linalg.det(self.m) < 0:
            t = t[:, :, ::-1]
        v = np.tile(attrs, (count, 1))
        if tone is not None:
            albedo = v["albedo"][:, :, :3]
            albedo[:] = np.rint(albedo * np.asarray(tone).reshape(count, 1, -1)).clip(0, 255)
        self.total += len(p)
        self.layers.append((p, n, t.reshape(-1, 3), v.ravel()))

    def mark(self, key, pivot=ZERO, parent=None):
        # Use named rigid groups only where motion actually exists.
        self.bone(key, pivot, parent)

    def write(self, name, ao, pitch=420, reach=9, bias=0.052, meta=None):
        # Parts that move against one another must not bake each other's shadows.
        # Combine the static body, then give each moving piece its own visibility.
        if ao and self.bones:
            groups = {}
            offset = 0
            for p, n, t, v in self.layers:
                groups.setdefault(v["skin"][0, 0], []).append((p, n, t - offset, v))
                offset += len(p)
            for pieces in groups.values():
                pts, normals, faces, attrs = zip(*pieces)
                start = 0
                indices = []
                for p, t in zip(pts, faces):
                    indices.append(t + start)
                    start += len(p)
                attr = np.column_stack((np.concatenate(pts) * 0.001, np.concatenate(normals)))
                occ = bake(
                    attr.astype("f"),
                    np.concatenate(indices),
                    ao,
                    reach=reach * 0.001,
                    bias=bias * 0.001,
                )
                start = 0
                for v in attrs:
                    v["props"][:, 1] = np.rint(occ[start : start + len(v)] * 255)
                    start += len(v)
            ao = 0
        return self.save(
            name, ao=ao, pitch=pitch, reach=reach * 0.001, bias=bias * 0.001, meta=meta, folder=WORK
        )
