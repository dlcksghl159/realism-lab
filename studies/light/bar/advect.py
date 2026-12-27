"""Transport scalar fields on a square cell-centered grid with periodic extension.

Maps use physical coordinates on [-1, 1]^2. The last two array axes are y,x.
"""

import numpy as np


def grid(n, dtype=np.float64):
    u = (np.arange(n, dtype=dtype) + 0.5) * (2 / n) - 1
    return np.meshgrid(u, u)


class Donors:
    """Precompute indices and fractional distances for one departure map."""

    def __init__(self, x, y):
        n = x.shape[0]
        if x.shape != y.shape or x.shape != (n, n):
            raise ValueError("Need two square maps")
        self.n = n
        u, v = (x + 1) * (0.5 * n) - 0.5, (y + 1) * (0.5 * n) - 0.5
        i, j = np.floor(u), np.floor(v)
        self.s, self.t = u - i, v - j
        i, j = i.astype(np.int32), j.astype(np.int32)
        a, b = i % n, (i + 1) % n
        c, d = (j % n) * n, ((j + 1) % n) * n
        self.indices = (c + a, c + b, d + a, d + b)

    def fetch(self, src, limits=False):
        if src.shape[-2:] != (self.n, self.n):
            raise ValueError("Source differs from departure map")
        flat = src.reshape(src.shape[:-2] + (self.n * self.n,))
        a, b, c, d = [np.take(flat, k, axis=-1) for k in self.indices]
        lo = a + (b - a) * self.s
        hi = c + (d - c) * self.s
        value = lo + (hi - lo) * self.t
        if not limits:
            return value
        return (
            value,
            np.minimum(np.minimum(a, b), np.minimum(c, d)),
            np.maximum(np.maximum(a, b), np.maximum(c, d)),
        )


def invert(x, y, dx, dy):
    """Two fixed-point updates for B(q)=q-d(q). No guarantee on folding maps."""
    qx, qy = x + dx, y + dy
    for _ in range(2):
        lookup = Donors(qx, qy)
        qx, qy = x + lookup.fetch(dx), y + lookup.fetch(dy)
    return qx, qy


def bfecc(src, back, forward):
    """Clamp only the final prediction against the four original donors."""
    estimate, lo, hi = back.fetch(src, True)
    corrected = src + 0.5 * (src - forward.fetch(estimate))
    return np.clip(back.fetch(corrected), lo, hi)


def paths(src, back, forward):
    """Return bounded corrected, unbounded corrected, and first-order predictions."""
    predicted, lo, hi = back.fetch(src, True)
    raw = predicted + 0.5 * (src - forward.fetch(predicted))
    return np.clip(raw, lo, hi), raw, predicted
