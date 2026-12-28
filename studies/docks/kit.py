"""Metre-native modelling primitives. +Y up, -Z forward, right handed triangles."""

from collections import defaultdict
from contextlib import contextmanager
from functools import lru_cache
from math import ceil, pi
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local/docks"
PROJECT = ROOT / "examples/harbor"
ART = PROJECT / "art"
AXIS = np.eye(3)
X, Y, Z = AXIS
H = pi / 2
T = 2 * pi


def norm(vec):
    return vec / np.maximum(np.linalg.norm(vec, axis=-1, keepdims=True), 1e-15)


def rot(x=0, y=0, z=0):
    ca, cb, cc = np.cos([x, y, z])
    sa, sb, sc = np.sin([x, y, z])
    return np.array(
        [
            [cb * cc, sa * sb * cc - ca * sc, ca * sb * cc + sa * sc],
            [cb * sc, sa * sb * sc + ca * cc, ca * sb * sc - sa * cc],
            [-sb, sa * cb, ca * cb],
        ]
    )


def orient(y, ref=X):
    """Choose an orthonormal cross-section frame about the local Y axis."""
    axis = norm(np.array(y))
    if abs(axis @ ref) > 0.97:
        ref = Z if abs(axis[2]) < 0.96 else Y
    z = norm(np.cross(ref, axis))
    return np.stack((np.cross(axis, z), axis, z), axis=1)


def rgb(color):
    if isinstance(color, str):
        return np.array(list(bytes.fromhex(color)), float) / 255.0
    return np.asarray(color)


def style(color, surface=0, rough=0.56):
    return color, surface, rough


def tint(mat, scale):
    c, k, r = mat
    return np.clip(rgb(c) * scale, 0, 1), k, r


def scurve(v):
    x = np.clip(v, 0, 1)
    return x * x * (3 - 2 * x)


def power(x, p):
    return np.sign(x) * np.abs(x) ** p


def angles(n):
    return np.linspace(0, T, n + 1)


@lru_cache(maxsize=128)
def faces(rows, cols):
    v = np.arange((rows - 1) * cols, dtype=np.int32).reshape(-1, cols)[:, :-1].flatten()
    return (v[:, None] + np.array([0, 1, cols, cols, 1, cols + 1], np.int32)).reshape(
        -1, 3
    )


def ticks(half, bevel, count, step):
    n = 1 if not step else max(1, ceil(2 * (half - bevel) / step))
    core = np.linspace(bevel - half, half - bevel, n + 1)
    if not bevel:
        return core
    left = np.linspace(-half, -half + bevel, count + 1)[:-1]
    return np.concatenate((left, core, -left[::-1]))


class Studio:
    def __init__(self, name):
        self.name = name
        self.groups = defaultdict(list)
        self.part = name
        self.bones = {}
        self.at = np.zeros(3)
        self.axes = AXIS
        self.weights = None

    def joint(self, name, parent, origin):
        assert name not in self.bones and (parent is None or parent in self.bones)
        self.bones[name] = (parent, np.array(origin, dtype=float))

    @contextmanager
    def frame(self, offset=(0, 0, 0), rotation=AXIS, part=None, bone=None):
        """Nest rigid modelling frames without destroying animation pivots."""
        saved = self.at, self.axes, self.part, self.weights
        self.at = self.at + self.axes @ np.asarray(offset)
        self.axes = self.axes @ rotation
        if part is not None:
            self.part = part
        if bone is not None:
            self.weights = bone
        try:
            yield self
        finally:
            self.at, self.axes, self.part, self.weights = saved

    def surface(self, p, n, tri, mat, uv=None, shade=None):
        p = np.asarray(p, dtype=np.float64).reshape(-1, 3) @ self.axes.T + self.at
        n = (
            norm(
                np.broadcast_to(n, p.shape)
                if np.ndim(n) == 1
                else np.asarray(n).reshape(-1, 3)
            )
            @ self.axes.T
        )
        t = np.asarray(tri, dtype=np.int32).reshape(-1, 3)
        c, kind, rough = mat
        color = np.broadcast_to(rgb(c), p.shape)
        if shade is not None:
            color = np.clip(color * np.asarray(shade).reshape(-1, 1), 0.0, 1.0)
        fx = np.empty((len(p), 2))
        fx[:, 0] = kind + rough * 0.875
        fx[:, 1] = 1
        if uv is None:
            uv = p[:, [0, 1]]
        features = [p, n, color, np.asarray(uv).reshape(-1, 2), fx]
        if self.bones:
            blend = self.weights(p) if callable(self.weights) else {self.weights: 1}
            assert len(blend) <= 4 and None not in blend
            weights = np.zeros((len(p), 4))
            indices = np.zeros_like(weights)
            keys = list(self.bones)
            for k, (joint, value) in enumerate(blend.items()):
                indices[:, k] = keys.index(joint)
                weights[:, k] = value
            assert np.allclose(weights.sum(1), 1) and weights.min() > -1e-6
            features.extend((indices, weights))
        self.groups[self.part].append((np.column_stack(features).astype("f"), t))

    def grid(self, p, mat, normal=None, uv=None, shade=None, flip=False, wrap=False):
        """Rows advance along v, columns along u. The front faces du cross dv."""
        rows, cols, d = p.shape
        assert rows > 1 and cols > 1 and d == 3
        if normal is None:
            v, u = np.gradient(p, axis=(0, 1))
            if wrap:
                u[:, 0] = u[:, -1] = (p[:, 1] - p[:, -2]) * 0.5
            normal = norm(np.cross(u, v))
            if flip:
                normal = -normal
        f = faces(rows, cols)
        if flip:
            f = f[:, ::-1]
        if uv is None:
            uv = np.stack(
                np.meshgrid(np.linspace(0, 1, cols), np.linspace(0, 1, rows)), axis=2
            )
        self.surface(p, normal, f, mat, uv, shade)

    def box(
        self,
        at,
        size,
        mat,
        bevel=0.0,
        segments=1,
        rotation=AXIS,
        step=None,
        repeat=1.0,
        offset=(0.0, 0.0),
        sides=None,
    ):
        half = np.array(size) * 0.5
        assert half.min() > 0
        bevel = min(bevel, half.min() * 0.97)
        limit = half - bevel
        axes = [ticks(x, bevel, segments, step) for x in half]
        with self.frame(at, rotation):
            for i, j, k in ((2, 0, 1), (1, 2, 0), (0, 1, 2)):
                for sign in [-1, 1]:
                    if sides is not None and sign * (i + 1) not in sides:
                        continue
                    u, v = np.meshgrid(axes[j], axes[k])
                    p = (
                        AXIS[i] * sign * half[i]
                        + AXIS[j] * (sign * u[..., None])
                        + AXIS[k] * v[..., None]
                    )
                    n = AXIS[i] * sign
                    if bevel:
                        base = np.clip(p, -limit, limit)
                        n = norm(p - base)
                        p = base + n * bevel
                    uv = np.stack((u, -v), axis=2) / repeat + np.array(offset)
                    self.grid(p, mat, n, uv)

    def oval(self, at, radii, mat, n=16, m=10, rotation=AXIS, exponent=1.0):
        """Superellipsoid with closed poles."""
        u = angles(n)[None, :]
        v = np.linspace(-H, H, m + 1)[:, None]
        xyz = np.stack(
            np.broadcast_arrays(
                np.cos(u) * np.cos(v), np.sin(v), -np.sin(u) * np.cos(v)
            ),
            axis=2,
        )
        point = power(xyz, exponent) * radii
        normal = norm(power(xyz, 2 - exponent) / np.asarray(radii))
        with self.frame(at, rotation):
            self.grid(point, mat, normal)

    def rings(
        self, profile, mat, n=20, power_xz=1.0, caps=True, bands=None, detail=None
    ):
        """Sweep ring sections (y, x radius, z radius, x centre, z centre)."""
        a = np.asarray([(*v, *([0] * (5 - len(v)))) for v in profile])
        y, rx, rz, cx, cz = [a[:, i, None] for i in range(5)]
        u = angles(n)[None, :]
        x = power(np.cos(u), power_xz) * rx
        z = power(-np.sin(u), power_xz) * rz
        shade = None
        if detail is not None:
            x, z, shade = detail(x, z, y, u)
        p = np.stack(np.broadcast_arrays(x + cx, y, z + cz), axis=2)
        if bands:
            for i in range(len(a) - 1):
                self.grid(p[i : i + 2], bands.get(i, mat), wrap=True)
        else:
            self.grid(p, mat, wrap=True, shade=shade)
        if caps:
            for row, s in ((p[0], -1), (p[-1], 1)):
                ids = np.arange(n)
                indices = np.column_stack((ids, ids + 1, np.full(n, n + 1)))
                cap = np.vstack((row, row[:-1].mean(axis=0)))
                self.surface(
                    cap,
                    s * Y,
                    indices if s == 1 else indices[:, ::-1],
                    mat,
                    cap[:, [0, 2]],
                )

    def rod(self, a, b, r, mat, n=10, bevel=0, caps=True, ref=X):
        a, b = np.asarray(a), np.asarray(b)
        length = np.linalg.norm(b - a)
        assert length > 1e-7 and r > 0
        e = min(r * 0.9, length * 0.4, bevel)
        profile = (
            [(0, r - e, r - e), (e, r, r), (length - e, r, r), (length, r - e, r - e)]
            if e
            else [(0, r, r), (length, r, r)]
        )
        with self.frame(a, orient(b - a, ref)):
            self.rings(profile, mat, n, caps=caps)

    def tube(self, points, r, mat, n=8, ref=X, closed=False):
        """Parallel-transport a tube along a polyline with an optional closed seam."""
        p = np.asarray(points)
        g = np.gradient(p, axis=0)
        if closed:
            g[0] = g[-1] = p[1] - p[-2]
        axes = []
        for axis in norm(g):
            frame = orient(axis, ref)
            ref = frame[:, 0]
            axes.append(frame)
        axes = np.array(axes)
        u = angles(n)[None, :, None]
        normal = np.cos(u) * axes[:, None, :, 0] - np.sin(u) * axes[:, None, :, 2]
        self.grid(p[:, None, :] + normal * np.asarray(r).reshape(-1, 1, 1), mat, normal)

    def loop(self, at, radius, section, axis, mat, steps=24, n=8):
        u = angles(steps)[:, None]
        local = orient(axis)
        points = at + radius * (local[:, 0] * np.cos(u) + local[:, 2] * np.sin(u))
        self.tube(points, section, mat, n, ref=local[:, 1], closed=True)

    def merge(self, part):
        start = 0
        vertices, triangles = [], []
        for v, t in self.groups[part]:
            vertices.append(v)
            triangles.append(t + start)
            start += len(v)
        v, t = np.concatenate(vertices), np.concatenate(triangles)
        assert np.isfinite(v).all() and t.max() < len(v)
        p = v[t, :3]
        area = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1)
        t = t[area > 1e-12]
        keep, indices = np.unique(t.ravel(), return_inverse=True)
        v = v[keep]
        assert (np.linalg.norm(v[:, 3:6], axis=-1) > 0.99).all(), part
        return v, indices.reshape(-1, 3).astype(np.int32)
