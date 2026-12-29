"""Shape the courtyard, its two fighters and their fittings. Author in millimetres, Y up."""

from contextlib import contextmanager
import json
from pathlib import Path
import struct
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / ".local/court"
sys.path.insert(0, str(HERE.parent / "docks"))
from occlusion import bake  # noqa: E402

X, Y, Z = np.eye(3)
ZERO = np.zeros(3)
IDENTITY = np.eye(3)
tau = np.pi * 2
PITCH = 10  # quantization steps per mm
DTYPE = np.dtype(
    [
        ("p", "<i2", (3,)),
        ("n", "i1", (3,)),
        ("skin", "u1", (3,)),
        ("albedo", "u1", (4,)),
        ("props", "u1", (4,)),
        ("uv", "<i2", (2,)),
    ]
)
assert DTYPE.itemsize == 24


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-15)


def xyz(x, y, z):
    return np.stack(np.broadcast_arrays(x, y, z), -1)


def rot(axis, angle):
    axis = unit(np.asarray(axis, dtype=float))
    c, s = np.cos(angle), np.sin(angle)
    return c * IDENTITY + (1 - c) * axis[:, None] * axis + np.cross(axis, IDENTITY).T * s


def axis_frame(tangent, guide=X):
    v = unit(np.array(tangent, dtype=float))
    w = unit(np.cross(guide, v))
    if np.min(np.linalg.norm(w, axis=-1)) < 0.5:
        raise ValueError("Pick a non-parallel guide")
    u = unit(np.cross(v, w))
    return np.stack((u, v, w), axis=-1)


def curve(p, n, close=False):
    """Piecewise cubic with endpoint tangents, n samples per span."""
    p = np.array(p, dtype=float)
    if close:
        p = np.vstack((p[-1], p, p[:2]))
    else:
        p = np.vstack((2 * p[0] - p[1], p, 2 * p[-1] - p[-2]))
    a, b, c, d = [p[k : k + len(p) - 3, None, :] for k in range(4)]
    t = np.arange(n)[None, :, None] / n
    point = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - 3 * c + d - a)))
    return np.vstack((point.reshape(-1, p.shape[1]), c[-1]))


def triplane(path):
    p = np.asarray(path, float)
    d = np.diff(p, axis=0)
    return np.cumsum(np.pad(np.linalg.norm(d, axis=-1), (1, 0)))


def angles(n, start=0, end=tau):
    return np.linspace(start, end, n + 1)


def rgb(col):
    if isinstance(col, str):
        return np.array(list(bytes.fromhex(col)))
    return np.asarray(col)


def material(col, k=0, rough=0.5, metal=0, accent=0):
    return (col, k, rough, metal, accent)


def shade(mat, factor=1.0):
    return (np.clip(np.rint(rgb(mat[0]) * factor), 0, 255), *mat[1:])


def signedpow(x, e):
    return np.sign(x) * np.abs(x) ** e


def delta(a, axis, closed):
    out = np.gradient(a, axis=axis)
    if closed:
        s, t = np.swapaxes(out, 0, axis), np.swapaxes(a, 0, axis)
        s[0] = s[-1] = (t[1] - t[-2]) * 0.5
    return out


def profile(rows):
    # y, x radius, z radius, x offset, z offset
    return np.array(
        [
            (q[0], q[1], q[2] if len(q) > 2 else q[1], *list(q[3:]), *([0] * (5 - max(len(q), 3))))
            for q in rows
        ],
        float,
    )


class Loom:
    def __init__(self, fine=True):
        self.fine = fine
        self.m = IDENTITY
        self.o = ZERO
        self.layers = []
        self.bones = {}
        self.blend = None
        self.pivots = []
        self.parent = []
        self.current = 0
        self.total = 0

    def bone(self, name, pivot=None, parent=None):
        if name not in self.bones:
            self.bones[name] = len(self.pivots)
            self.pivots.append(np.asarray(pivot, float))
            self.parent.append(-1 if parent is None else self.bones[parent])
        self.blend = None
        self.current = self.bones[name]
        self.o = self.pivots[self.current]
        self.m = IDENTITY

    @contextmanager
    def at(self, origin=ZERO, basis=IDENTITY):
        prev = self.o, self.m
        self.o = self.o + self.m @ np.asarray(origin)
        self.m = self.m @ basis
        try:
            yield
        finally:
            self.o, self.m = prev

    def grid(
        self,
        p,
        mat,
        *,
        closed=False,
        ring=False,
        flip=False,
        uv=None,
        normal=None,
        weight=None,
        color=None,
    ):
        """v rows, u columns. Rows with coincident end vertices can join normals."""
        p = np.asarray(p, dtype=float)
        ny, nx, _ = p.shape
        if normal is None:
            normal = unit(np.cross(delta(p, 1, closed), delta(p, 0, ring)))
        if uv is None:
            # Arc-length chart in mm. Assign a common chart to cut edges when needed.
            u = triplane(p[ny // 2])
            v = triplane(p[:, nx // 2])
            uv = np.stack(np.meshgrid(u, v), axis=-1)
        v = ny * nx
        base = np.arange(v, dtype=np.int32).reshape(ny, nx)[:-1, :-1].ravel()
        f = (
            base[:, None] + np.array([[0, 1, nx], [1, nx + 1, nx]], np.int32).reshape(1, 6)
        ).reshape(-1, 3)
        if flip:
            f = f[:, ::-1]
            normal = -normal
        self.add(p, f, normal, mat, uv, weight, color)

    def add(self, p, f, normal, mat, uv, weight=None, color=None):
        n = np.prod(p.shape[:-1])
        a = normal.reshape(-1, 3) @ self.m.T
        # Singular poles borrow a nearby valid normal from the same piece.
        small = (a * a).sum(axis=1) < 0.1
        if np.any(small):
            good = np.flatnonzero(~small)
            if not len(good):
                raise ValueError("collapsed patch")
            a[small] = a[
                good[np.minimum(np.searchsorted(good, np.flatnonzero(small)), len(good) - 1)]
            ]
        pts = p.reshape(-1, 3) @ self.m.T + self.o
        if np.linalg.det(self.m) < 0:
            f = f[:, ::-1]
        col, k, r, metal, trim = mat
        v = np.empty(n, dtype=DTYPE)
        v["skin"][:] = [self.current, self.current, 0]
        if self.blend and weight is None:
            other, hi, lo = self.blend
            t = np.clip((pts[:, 1] - hi) / (lo - hi), 0, 1)
            weight = other, (t * t * (3 - 2 * t)).reshape(p.shape[:-1])
        if weight is not None:
            other, t = weight
            v["skin"][:, 1] = self.bones[other]
            v["skin"][:, 2] = np.rint(np.clip(np.broadcast_to(t, p.shape[:-1]).ravel(), 0, 1) * 255)
        v["albedo"][:, :3] = (
            rgb(col)
            if color is None
            else np.clip(np.rint(np.broadcast_to(color, p.shape).reshape(-1, 3)), 0, 255)
        )
        v["albedo"][:, 3] = k
        v["props"][:] = np.rint([r * 255, 255, metal * 255, trim * 255])
        v["uv"][:] = np.rint(np.asarray(uv).reshape(-1, 2) * 4).clip(-32767, 32767)
        self.layers.append((pts, a, f + self.total, v))
        self.total += n

    def loft(self, rows, mat, n=20, *, start=0, end=tau, e=1, fn=None, **params):
        q = profile(rows)
        a = angles(n, start, end)
        y, x, z, dx, dz = q.T[:, :, None]
        pts = xyz(dx + x * signedpow(np.sin(a), e), y, dz + z * signedpow(np.cos(a), e))
        if fn is not None:
            pts = fn(pts, a)
        self.grid(pts, mat, closed=abs(end - start - tau) < 1e-6, **params)
        return pts

    def blob(self, center, scale, mat, n=12, nv=None, basis=IDENTITY, e=1, **params):
        u = angles(n)
        v = np.linspace(-1.57078, 1.57078, (nv or max(4, n // 2)) + 1)[:, None]
        normal = xyz(np.sin(u) * np.cos(v), np.sin(v), np.cos(u) * np.cos(v))
        p = signedpow(normal, e) * scale
        with self.at(center, basis):
            self.grid(p, mat, closed=True, normal=unit(normal / scale) if e == 1 else None, **params)

    def rope(self, path, r, mat, n=7, *, guide=None, loop=False, ratio=1, **params):
        a = np.asarray(path, float)
        d = unit(delta(a, 0, loop))
        if guide is None:
            guide = IDENTITY[np.argmin(np.max(np.abs(d), axis=0))]
        frames = axis_frame(d, guide)
        u = angles(n)
        radius = np.broadcast_to(r, (len(d),))
        arc = xyz(np.sin(u), 0, np.cos(u) * ratio)
        p = a[:, None, :] + (arc @ frames.transpose(0, 2, 1)) * radius[:, None, None]
        self.grid(p, mat, closed=True, ring=loop, **params)
        return p

    def stud(self, p, r, h, mat, normal=Z, n=10, **params):
        axis = unit(np.asarray(normal, dtype=float))
        frame = axis_frame(axis, IDENTITY[np.argmin(np.abs(axis))])
        with self.at(p, frame):
            self.loft(
                [
                    (-0.08 * h, 0.025 * r),
                    (-0.05 * h, r),
                    (0.58 * h, r),
                    (0.91 * h, 0.83 * r),
                    (h, 0.23 * r),
                    (h, 0.015 * r),
                ],
                mat,
                n,
                **params,
            )

    def save(self, key, *, ao=0, reach=0.086, bias=0.00038, pitch=PITCH, meta=None, folder=WORK):
        p, n, f, v = [np.concatenate(x) for x in zip(*self.layers)]
        assert np.isfinite(p).all() and np.isfinite(n).all()
        assert np.max(abs(p)) * pitch < 32767, np.max(abs(p), axis=0)
        v["p"] = np.rint(p * pitch)
        v["n"] = np.rint(n * 127)
        rounded = v["p"].astype(np.float32)
        a, b, c = rounded[f].transpose(1, 0, 2)
        f = f[np.any(np.cross(b - a, c - a), axis=1)]
        print(key, len(v), "vertices", len(f), "triangles", flush=True)
        if ao:
            attr = np.column_stack((p * 0.001, n)).astype(np.float32)
            factors = bake(attr, f, ao, reach=reach, bias=bias)
            v["props"][:, 1] = np.rint(factors * 255)
        spec = dict(
            joints=list(self.bones),
            parents=self.parent,
            rests=np.array(self.pivots).round(5).tolist(),
            vertexCount=len(v),
            indexCount=f.size,
            pitch=pitch,
            **(meta or {}),
        )
        data = json.dumps(spec, separators=(",", ":")).encode()
        folder.mkdir(exist_ok=True, parents=True)
        path = folder / (key + ".raw")
        with path.open("wb") as fp:
            fp.write(struct.pack("<I", len(data)))
            fp.write(data)
            fp.write(v.tobytes())
            fp.write(f.astype("<u4").tobytes())
        return path
