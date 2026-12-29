"""Check the study's conservative bounds against explicitly sampled faces."""

import sys
from pathlib import Path
import unittest

try:
    import numpy as np
    import scipy
except ImportError:
    scipy = None
if scipy is not None:
    sys.path.insert(
        0, str(Path(__file__).resolve().parents[1] / "studies/reed/transfer")
    )
    from guard import bounds, interval_cap, Subdivide
    from surface_points import grid


@unittest.skipUnless(scipy is not None, "NumPy and SciPy are optional")
class Lift(unittest.TestCase):
    def test_changed_surface(self):
        rng = np.random.default_rng(12)
        tests = 36
        x = rng.normal(size=(tests, 4, 3))
        x[:, :, 2] *= 0.16
        x[:, 1, 0] += 5
        x[:, 2, 1] += 5
        x[:, 3, :2] += 5
        y = x + rng.uniform(-0.37, 0.37, x.shape)
        n = rng.normal(size=x.shape) + [0, 0, 2.5]
        m = n + rng.normal(size=n.shape) * 0.09
        b = grid(
            [
                [0, 0],
                [0.03, 0.1],
                [0.081, 0],
                [0.27, 0.43],
                [0.5, 0.46],
                [0.31, 0.59],
                [0.63, 0.6],
                [0.9, 0.67],
                [0.74, 0.8],
            ],
            1,
            1,
            [1.45, 0.4, 0.12, 1.34, 0.9, 0.7, 0.1, 1.3, 0.7],
        )
        faces = np.arange(9).reshape(-1, 3)
        factor = interval_cap(b, faces, x, n, y, m)
        self.assertLess(factor.min(), 0.3)
        self.assertTrue((factor > 0).all())

        def areas(p):
            a, b, c = (p[:, i] for i in faces.T)
            return np.cross(b - a, c - a)

        for t in np.linspace(0, 1, 45):
            p = x + (y - x) * t
            level = b.interpolate(p)
            top = b.sample(p, n + t * (m - n))[0]
            f = areas(level)
            for amount in [0.13, 0.47, 0.92, 1]:
                q = areas(
                    level
                    + (top - level) * np.repeat(factor, 3, axis=1)[:, :, None] * amount
                )
                ratio = (f * q).sum(2) / (f * f).sum(2)
                self.assertTrue((ratio >= 0.24 - 1e-8).all())

    def test_ambiguous_and_flat(self):
        b = grid([[0, 0], [1, 0], [0, 1]], 1, 1, 0.3)
        n = np.tile([0.0, 0.0, 1.0], (1, 4, 1))
        x = np.zeros_like(n)
        tri = np.array([[0, 1, 2]])
        with self.assertRaises(Subdivide):
            bounds(b, tri, x, n, x, -n)
        with self.assertRaises(ValueError):
            interval_cap(b, tri, x, n, x, n)


if __name__ == "__main__":
    unittest.main()
