"""Unit triangles, morph commutation and limits across a full lift ramp."""

import sys
from pathlib import Path
import unittest

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts")
)
try:
    import numpy as np
except ImportError:
    np = None

if np is not None:
    from surface_points import Binding, grid, lift_limit


@unittest.skipUnless(np is not None, "NumPy is optional")
class SurfacePointTests(unittest.TestCase):
    def test_grid_edges_and_diagonal(self):
        uv = np.array(
            [
                [0, 0],
                [0.1, 0.2],
                [1, 1],
                [0.7, 0.64],
                [0, 0.5],
                [1, 0.5],
                [0.25, 0.5],
                [0.5, 0],
            ]
        )
        b = grid(uv, 2, 2)
        y, x = np.mgrid[0:3, 0:3].reshape(2, -1)
        mesh = np.c_[x / 2, y / 2]
        np.testing.assert_allclose(b.interpolate(mesh), uv)
        self.assertTrue(np.all(b.ids < 9))
        w = grid([[0.25, 0.25], [0.75, 0.75], [0.8, 0.2]], 1, 1)
        z = w.interpolate(np.array([[0, 0, 0, 1]]).T)
        np.testing.assert_allclose(z[:, 0], [0, 0.5, 0], atol=1e-8)

    def test_change_in_direction(self):
        b = Binding([[0, 1, 2]], [[0, 0.5, 0.5]], -0.5)
        p = np.asarray([[1, 0, 0], [0, 1, 0], [0, 0, 1.0]])
        n = p * [0.1, 0.2, 6]
        x, d = b.sample(p, n)
        expected = np.array([0, 1, 1]) / np.sqrt(2)
        np.testing.assert_allclose(d, [expected])
        np.testing.assert_allclose(x, [[0, 0.5, 0.5] - 0.5 * expected])
        with self.assertRaises(ValueError):
            b.sample(p, np.array([[1, 0, 0], [0, -1, 0], [0, 1, 0]]))
        with self.assertRaises(ValueError):
            b.sample(p, n * 0)

    def test_linear_maps_commute(self):
        rng = np.random.default_rng(63)
        bind = grid(rng.uniform(size=(71, 2)), 4, 3, 0.045)
        delta = rng.normal(size=(7, 20, 3))
        weights = rng.uniform(-1, 1, size=(48, 7))

        def mix(d):
            return np.einsum("ij,jvt->ivt", weights, d)

        np.testing.assert_allclose(
            mix(bind.interpolate(delta)), bind.interpolate(mix(delta)), atol=1e-10
        )
        # A unit-normal lift is nonlinear even if every other channel is linear.
        x = np.zeros((20, 3))
        a = np.tile([0, 0, 1], (20, 1))
        b = np.tile([1, 0, 0], (20, 1))
        midpoint = bind.sample(x, (a + b) * 0.5)[0]
        linear = (bind.sample(x, a)[0] + bind.sample(x, b)[0]) * 0.5
        self.assertGreater(
            float(np.linalg.norm(linear - midpoint, axis=-1).min()), 0.01
        )

    def test_reverses_twice_before_endpoint(self):
        x = np.array([[0, 0, 0], [1, 0, 0], [0, 1, 0]])
        tri = [[0, 1, 2]]
        self.assertEqual(lift_limit(x, x + [0, 0, 1], tri)[0], 1)
        self.assertAlmostEqual(lift_limit(x, x * [-1, 1, 1], tri)[0], 0.4)
        # At full height both axes reverse and the winding looks good again.
        ratio = lift_limit(x, -x, tri)[0]
        self.assertAlmostEqual(ratio, (1 - np.sqrt(0.2)) / 2)
        many = lift_limit(np.stack([x, x]), np.stack([x, -x]), tri)
        self.assertAlmostEqual(many[0], ratio)

    def test_lift_random(self):
        rng = np.random.default_rng(935)
        x = rng.normal(size=(13, 30, 3))
        y = x + rng.normal(size=x.shape)
        tri = np.arange(30).reshape(-1, 3)

        def face(p):
            a, b, c = (p[:, i] for i in tri.T)
            return np.cross(b - a, c - a)

        base = face(x)
        height = lift_limit(x, y, tri, 0.36)
        delta = (y - x) * np.repeat(height, 3)[None, :, None]
        for t in np.linspace(0, 1, 127):
            ratio = (face(x + delta * t) * base).sum(2) / (base**2).sum(2)
            self.assertGreaterEqual(float(ratio.min()), 0.36 - 1e-9)
        self.assertTrue(np.all((height > 0) & (height <= 1)))

    def test_invalid(self):
        for uv in ([], [[0.5, 2]], [[0.3, float("nan")]], [[0.5, 0.2, 0.1]]):
            with self.assertRaises(ValueError):
                grid(uv, 1, 1)
        for verts, w in (
            ([0, 0, 2], [1, 0, 0]),
            ([-1, 0, 1], [0, 0.5, 0.5]),
            ([1, 2, 3], [0.2, 0.3, 0.7]),
        ):
            with self.assertRaises(ValueError):
                Binding([verts], [w])
        with self.assertRaises(ValueError):
            grid([[0.3, 0.7]], 3, 5).interpolate(np.ones((1, 2)))
        with self.assertRaises(ValueError):
            lift_limit(np.zeros((3, 3)), np.eye(3), [[0, 1, 2]])


if __name__ == "__main__":
    unittest.main()
