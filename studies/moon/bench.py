"""Moonwinder modelling bench. Coordinates in centimetres, X right, Y up, forward -Z."""

from contextlib import contextmanager
from pathlib import Path
import sys
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / ".local/moon"
WEB = ROOT / "docs/moon"
sys.path.insert(0, str(ROOT / "studies/docks"))
from kit import Studio, AXIS, H, X, Y, Z, T, orient, norm, rot, style, rgb, tint, angles  # noqa: E402,F401

# RGB pigments are specified in display sRGB. Surface type and perceptual roughness follow.
GOLD = style("f5ba66", 1, 0.245)
LIGHT = style("ffdf98", 1, 0.195)
BRASS = style("d5954e", 1, 0.30)
BRONZE = style("87502b", 1, 0.38)
WORN = style("5e3826", 1, 0.45)
STEEL = style("bcc9ce", 1, 0.25)
CARBON = style("25242a", 1, 0.34)
NIGHT = style("17232c", 2, 0.24)
BLUE = style("18355c", 1, 0.235)
JADER = style("157d76", 2, 0.228)
IVORY = style("f7e2b8", 0, 0.33)
PEARL = style("b5ede6", 3, 0.206)
BLACK = style("120f0e", 0, 0.58)
OPAL = style("91fff4", 4, 0.22)
FIRE = style("ffb549", 4, 0.27)
RUBY = style("ab1429", 2, 0.14)
# 5 walnut, 6 leather, 7 parchment, 8 glass, 9 dial, 10 incandescent shade.
WALNUT = style("c38956", 5, 0.42)
LEATHER = style("1b413c", 6, 0.52)
PAPER = style("f6e3b9", 7, 0.62)
CRYSTAL = style("cae9ec", 8, 0.06)
DIAL = style("173d53", 9, 0.31)
SHADE = style("ffcd76", 10, 0.37)


def spin(axis, theta):
    v = norm(np.asarray(axis, float))
    x, y, z = v
    c, s = np.cos(theta), np.sin(theta)
    return c * AXIS + (1 - c) * np.outer(v, v) + s * np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])


def bezier(a, b, c, d, n=21):
    t = np.linspace(0, 1, n)[:, None]
    s = 1 - t
    return s**3 * a + 3 * t * s**2 * b + 3 * t**2 * s * c + t**3 * d


def radial(u):
    return np.stack([np.cos(u), np.zeros_like(u), -np.sin(u)], -1)


def ring(u, r, y=0):
    return np.asarray([r * np.cos(u), y, -r * np.sin(u)])


def mix(a, b, t):
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


class Bench(Studio):
    def __init__(self, name, detail=1):
        super().__init__(name)
        self.pivots = {name: [0, 0, 0]}
        self.sockets = {}
        self.detail = detail

    @contextmanager
    def component(self, key, at, axes=AXIS):
        if key in self.pivots:
            raise ValueError("Duplicate component " + key)
        self.pivots[key] = list(map(float, np.asarray(at) @ self.axes.T + self.at))
        with self.frame(at, axes, part=key):
            yield self

    def lathe(self, at, profile, material, n=32, axis=Y, ref=X, joins=()):
        """Profile follows the visible cross section, bottom to top on the outside."""
        coords = np.array(profile, float)
        a = angles(n)
        x, y, z = (
            coords[:, 1, None] * np.cos(a),
            coords[:, 0, None],
            -coords[:, 1, None] * np.sin(a),
        )
        p = np.stack(np.broadcast_arrays(x, y, z), -1)
        with self.frame(at, orient(axis, ref)):
            # Split adjacent sharp profile segments. Vertex normals remain smooth around the circumference.
            d = np.diff(coords, axis=0)
            u, v = d[:, 0:1], -d[:, 1:2]
            ns = norm(np.stack(np.broadcast_arrays(u * np.cos(a), v, -u * np.sin(a)), axis=2))
            valid = np.flatnonzero(np.linalg.norm(d, axis=1) > 1e-10)
            pos = np.stack((p[valid], p[valid + 1]), axis=1)
            normal = np.broadcast_to(ns[valid, None, :, :], pos.shape)
            if joins:
                # Interpolate unit normals from the two chord midpoints. A long
                # chord gets less weight at the shared endpoint. Preserve lips.
                h = np.linalg.norm(d, axis=1)
                indices = {key: i for i, key in enumerate(valid)}
                normal = normal.copy()
                for k in joins:
                    if not (k - 1 in indices and k in indices):
                        raise ValueError("Join two consecutive profile edges")
                    middle = norm(ns[k - 1] * h[k] + ns[k] * h[k - 1])
                    normal[indices[k - 1], 1] = normal[indices[k], 0] = middle
            start = np.arange(len(valid))[:, None, None, None] * 2 * (n + 1)
            faces = np.array([[0, 1, n + 1], [1, n + 2, n + 1]]) + np.arange(n)[:, None, None]
            self.surface(pos, normal, faces[None, ...] + start, material)

    def washer(self, at, ro, ri, thick, mat, n=40, axis=Y, b=0):
        h = thick / 2
        b = min(h * 0.95, (ro - ri) * 0.38, b)
        assert ro > ri >= 0 and thick > 0
        if b > 0:
            contour = [
                (-h, ri + b),
                (-h, ro - b),
                (-h + b, ro),
                (h - b, ro),
                (h, ro - b),
                (h, ri + b),
                (h - b, ri),
                (-h + b, ri),
                (-h, ri + b),
            ]
        else:
            contour = [(-h, ri), (-h, ro), (h, ro), (h, ri), (-h, ri)]
        self.lathe(at, contour, mat, n, axis)

    def disc(self, at, r, h, mat, n=32, axis=Y, b=0):
        at = np.asarray(at)
        self.rod(at - axis * h * 0.5, at + axis * h * 0.5, r, mat, n, b)

    def rivet(self, p, r, mat=LIGHT, axis=Y, n=10):
        self.oval(p, (r, r * 0.42, r), mat, n, max(4, n // 3), orient(axis))

    def screw(self, p, r, axis=Y, mat=BLUE, phase=0, n=14):
        with self.frame(p, orient(axis) @ rot(y=phase)):
            self.disc(Y * (r * 0.05), r, r * 0.39, mat, n, b=r * 0.1)
            self.box(Y * (r * 0.245), [r * 1.72, r * 0.009, r * 0.24], BLACK)
            self.box([0, r * 0.25, r * 0.122], [r * 1.69, r * 0.008, r * 0.043], BRASS)

    def coin(self, at, r, depth, mat, n=32, axis=Y):
        with self.frame(at, orient(axis)):
            self.disc(Y * (depth * 0.25), r, depth * 0.72, BRONZE, n, b=0.08 * depth)
            self.washer(Y * (depth * 0.50), r, r * 0.78, depth * 0.4, GOLD, n, b=depth * 0.055)
            self.oval(Y * (depth * 0.56), [r * 0.765, depth * 0.41, r * 0.765], mat, n, 8)
            self.loop(Y * (depth * 0.64), r * 0.87, 0.038 * r, Y, LIGHT, n, 6)

    def cog(self, p, teeth, module, depth, hub, material=GOLD, inner=0, spokes=0, phase=0, axis=Y):
        """External wheel. Involute flanks above the root with straight root relief."""
        pitch = teeth * module * 0.5
        base = pitch * np.cos(np.deg2rad(20))
        outer = pitch + module
        foot = pitch - module * 1.20
        hole = inner or max(hub, pitch * 0.37)
        assert 0 < hub <= hole < foot

        def inv(r):
            a = np.arccos(min(1.0, base / r))
            return np.tan(a) - a

        start = max(foot, base)
        q = T / teeth
        lo = q * 0.25 + inv(pitch) - inv(start)
        hi = q * 0.25 + inv(pitch) - inv(outer)
        assert hi > 0
        cross = [(-q * 0.5, foot), (-lo - q * 0.028, foot)]
        if start > foot + 0.0001:
            cross.append((-lo, start))
        if self.detail > 0:
            cross.append((-q * 0.25, pitch))
        cross.extend([(-hi, outer), (hi, outer)])
        if self.detail > 0:
            cross.append((q * 0.25, pitch))
        if start > foot + 0.0001:
            cross.append((lo, start))
        cross.append((lo + q * 0.028, foot))
        a, rad = np.asarray(
            [(j * q + u + phase, r) for j in range(teeth) for u, r in cross]
            + [(T + phase - q * 0.5, foot)]
        ).T
        vec = radial(a)
        h = depth * 0.5
        bv = min(depth * 0.17, module * 0.122)
        with self.frame(p, orient(axis)):
            # Separate the polished face, the chamfers and the dark tooth sides.
            for side in (-1, 1):
                edge = vec * (rad - bv)[:, None] + side * h * Y
                rim = vec * rad[:, None] + side * (h - bv) * Y
                face = vec * hole + side * h * Y
                self.grid(np.stack([face, edge]), material, side * Y, flip=side > 0)
                self.grid(np.stack([edge, rim]), tint(material, 1.07), flip=side > 0, wrap=True)
            bottom = vec * rad[:, None] - Y * (h - bv)
            top = bottom + Y * (2 * h - 2 * bv)
            v = np.stack([bottom[:-1], bottom[1:], top[:-1], top[1:]], axis=1)
            vn = norm(np.cross(v[:, 1] - v[:, 0], Y))
            tri = np.arange(len(v))[:, None, None] * 4 + np.array([[0, 1, 2], [1, 3, 2]])
            self.surface(v, np.broadcast_to(vn[:, None, :], v.shape), tri, tint(material, 0.79))
            self.lathe([0, 0, 0], [(h, hole), (-h, hole)], tint(material, 0.78), max(32, teeth * 2))
            if spokes:
                self.washer([0, 0, 0], hub * 1.95, hub, depth * 1.25, material, 24, b=bv)
                for i in range(spokes):
                    with self.frame(rotation=rot(y=i * T / spokes + phase)):
                        self.box(
                            [(hub * 1.5 + hole) * 0.5, 0, 0],
                            [hole - hub * 1.4, depth * 0.87, max(module * 1.12, hub * 0.65)],
                            material,
                            bv,
                        )
        return pitch
