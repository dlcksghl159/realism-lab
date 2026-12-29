"""Attach points to known triangles of a moving surface. NumPy, local coordinates.

Use stable indices on split seam vertices. All positions and signed heights
share the same units. A missing direction on a raised point is an error.
"""

import numpy as np


class Binding:
    def __init__(self, corners, weights, height=0.0):
        ids = np.asarray(corners)
        w = np.asarray(weights, dtype=float)
        if ids.ndim != 2 or ids.shape[1] != 3 or not len(ids):
            raise ValueError("Expected a nonempty list of index triples")
        if (
            ids.dtype.kind not in "iu"
            or ids.min() < 0
            or ids.max() > np.iinfo(np.intp).max
        ):
            raise ValueError("Supply non-negative integer indices")
        if np.any(np.diff(np.sort(ids, axis=1), axis=1) == 0):
            raise ValueError("A triangle needs three distinct corners")
        if (
            w.shape != ids.shape
            or not np.isfinite(w).all()
            or w.min() < 0
            or w.max() > 1
        ):
            raise ValueError("Supply three finite weights in [0, 1] per point")
        if not np.allclose(w.sum(1), 1, rtol=0, atol=1e-6):
            raise ValueError("Expected weights that sum to one")
        self.ids = ids.astype(np.intp)
        self.weights = w / w.sum(1, keepdims=True)
        self.height = np.broadcast_to(
            np.asarray(height, dtype=float), (len(ids),)
        ).copy()
        if not np.isfinite(self.height).all():
            raise ValueError("Expected finite offsets")

    def interpolate(self, values):
        """Apply the same linear map to points, vectors or morph deltas."""
        a = np.asarray(values)
        if (
            a.ndim < 2
            or a.shape[-2] <= self.ids.max()
            or not a.shape[-1]
            or not np.isfinite(a).all()
        ):
            raise ValueError(
                "Need finite (..., vertex, component) values for all corners"
            )
        return sum(
            a[..., j, :] * w[:, None] for j, w in zip(self.ids.T, self.weights.T)
        )

    def sample(self, points, normals):
        """Normalize each vertex direction, interpolate, normalize again and raise."""
        x, n = np.asarray(points), np.asarray(normals)
        if x.shape != n.shape or x.ndim < 2 or x.shape[-1] != 3:
            raise ValueError("Use matching XYZ arrays")
        unit, length = direction(n)
        if np.any(length[..., self.ids] <= 1e-7):
            raise ValueError("A referenced vertex direction vanished")
        p = self.interpolate(x)
        d, scale = direction(self.interpolate(unit))
        if np.any(scale <= 1e-7):
            raise ValueError("Interpolated direction vanished")
        return p + d * self.height[:, None], d


def direction(v):
    a = np.asarray(v, dtype=float)
    lengths = np.linalg.norm(a, axis=-1)
    return a / np.maximum(1e-12, lengths[..., None]), lengths


def grid(uv, columns, rows, height=0.0):
    """Row-major grid, U increases first. Each cell splits top right to bottom left.

    columns and rows count cells. Vertex (i, j) has ID j*(columns+1) + i.
    Use only with a matching triangulation. Order here specifies point
    interpolation, independent of geometric face winding.
    """
    if type(columns) is not int or type(rows) is not int or min(columns, rows) < 1:
        raise ValueError("Use positive integer cell counts")
    if (columns + 1) * (rows + 1) > np.iinfo(np.intp).max:
        raise ValueError("Grid is too large")
    a = np.asarray(uv, dtype=float)
    if (
        a.ndim != 2
        or a.shape[1] != 2
        or not np.isfinite(a).all()
        or np.any((a < 0) | (a > 1))
    ):
        raise ValueError("Supply (u, v) pairs in [0, 1]")
    size = np.array([columns, rows])
    cell = a * size
    i = np.minimum(cell.astype(np.intp), size - 1)
    x, y = (cell - i).T
    start = i[:, 0] + (columns + 1) * i[:, 1]
    first = x + y <= 1
    ids = np.stack(
        [start + 1, start + columns + 1, np.where(first, start, start + columns + 2)],
        axis=1,
    )
    w = np.stack(
        [np.where(first, x, 1 - y), np.where(first, y, 1 - x), np.abs(1 - (x + y))],
        axis=1,
    )
    return Binding(ids, np.clip(w, 0, 1), height)


def lift_limit(flat, raised, triangles, minimum=0.2):
    """Per-face limit on uniform displacement, across the supplied poses.

    Preserve at least minimum of each starting face's projected area in
    its original direction through the whole linear ramp. Return the first
    root in [0, 1] per face. Assign a common minimum to connected pieces.
    """
    x = np.asarray(flat, dtype=float)
    y = np.asarray(raised, dtype=float)
    f = np.asarray(triangles)
    if x.shape != y.shape or x.ndim not in (2, 3) or x.shape[-1] != 3 or not x.size:
        raise ValueError("Use matching XYZ arrays for one or more poses")
    if not np.isfinite(x).all() or not np.isfinite(y).all() or not 0 < minimum < 1:
        raise ValueError("Use finite vertices and a fraction in (0, 1)")
    if f.dtype.kind not in "iu" or f.ndim != 2 or f.shape[1] != 3 or not len(f):
        raise ValueError("Supply triangle index triples")
    if f.min() < 0 or f.max() >= x.shape[-2]:
        raise ValueError("Missing vertex")

    def sides(p):
        a, b, c = (p.reshape(-1, p.shape[-2], 3)[:, i] for i in f.T)
        return b - a, c - a

    u, v = sides(x)
    du, dv = sides(y - x)
    n = np.cross(u, v)

    def dot(a):
        return np.einsum("...i,...i->...", n, a)

    initial = dot(n)
    if not np.all(initial > 0):
        raise ValueError("The flat mesh has a collapsed face")
    # The projected area at scale s is 1 + B*s + A*s*s. At first
    # crossing the derivative is nonpositive. Take the earlier root even
    # when a second crossing would restore orientation at full height.
    a = dot(np.cross(du, dv)) / initial
    b = dot(np.cross(du, v) + np.cross(u, dv)) / initial
    c = 1 - minimum
    disc = b * b - 4 * a * c
    root = np.sqrt(np.maximum(disc, 0))
    # Stable forms for the smaller positive root. b>=0 can only
    # cross for a<0. Avoid a cancellation in either case.
    s = np.ones_like(b)
    active = (b >= 0) & (a < 0)
    s[active] = (-b[active] - root[active]) / (2 * a[active])
    active = (b < 0) & (disc >= 0)
    s[active] = 2 * c / (-b[active] + root[active])
    if not np.isfinite(s).all():
        raise ValueError("Rescale mesh units")
    return np.clip(s.min(axis=0), 0, 1)
