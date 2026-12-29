"""Test rigid registration, residuals and the additive file representation."""

from pathlib import Path
import sys
import unittest

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts")
)
try:
    import numpy as np
except ImportError:
    np = None
if np is not None:
    import carrier


def fixture(times, motion=1):
    # Two pieces spin independently. Within a piece one dimension changes.
    rows = []
    for t in times:
        a = np.array([[-3, -2, 0], [3, -2, 0], [3, 2, 0], [-3, 2, 0]], dtype=float)
        a[:, 0] *= 1 + 0.34 * np.cos(4 * t) * motion
        up = np.tile([0, 0, 1.0], (4, 1))
        u, v = np.cos(t), np.sin(t)
        turn = np.array([[u, -v, 0], [v, u, 0], [0, 0, 1]])
        pitch = np.array([[u, 0, -v], [0, 1, 0], [v, 0, u]])
        rows.append(
            [
                np.vstack([a @ turn + [1, t, 0], a @ pitch + [9, -t, t]]),
                np.vstack([up @ turn, up @ pitch]),
            ]
        )
    return np.asarray(rows).transpose(1, 0, 2, 3)


@unittest.skipIf(np is None, "No NumPy")
class Carrier(unittest.TestCase):
    def setUp(self):
        self.x, self.n = fixture(np.linspace(0, 2, 17))
        self.labels = [7] * 4 + [-13] * 4

    def test_transfer_to_a_time_between_keys(self):
        m = carrier.learn(self.x, self.n, 4, self.labels, passes=3, focus=0.4)
        a, b = fixture([0.03, 0.61, 0.88, 1.48, 2.05])
        weights, c, q = m.project(a, b * 3)
        self.assertEqual(weights.shape, (5, 1))
        np.testing.assert_allclose(np.linalg.det(q), 1, atol=1e-12)
        x, n = m.recover(weights, c, q)
        np.testing.assert_allclose(x, a, atol=1e-11)
        np.testing.assert_allclose(n, b, atol=1e-11)

    def test_constant_rigid_shape_needs_no_targets(self):
        x, n = fixture(np.linspace(0, 2, 80), 0)
        m = carrier.learn(x, n, 4, self.labels)
        w, c, q = m.project(x, n)
        base, deltas, weights = m.pack(w)
        self.assertEqual(deltas.shape, (0, 2, 8, 3))
        self.assertEqual(base.shape, (2, 8, 3))
        self.assertEqual(weights.shape, (80, 0))
        np.testing.assert_allclose(m.recover(w, c, q)[0], x, atol=1e-11)

    def test_pack_and_recover_all_channels(self):
        m = carrier.learn(self.x, self.n, 6, normal_scale=2, passes=4, focus=0.01)
        scores, c, q = m.project(self.x, self.n)
        want_p, want_n = m.recover(scores, c, q)
        for anchor in (0, 9, 16):
            b, d, w = m.pack(scores, anchor)
            self.assertTrue(np.all((w >= 0) & (w <= 1)))
            self.assertTrue(np.all(w[anchor] <= 0.5))
            self.assertEqual(b.dtype, np.float32)
            np.testing.assert_allclose(np.linalg.norm(b[1], axis=-1), 1, atol=1e-6)
            result = b + np.einsum("tc,cdij->tdij", w, d)
            x = result[:, 0] @ q[:, 0].transpose(0, 2, 1) + c[:, 0, None]
            n = result[:, 1] @ q[:, 0].transpose(0, 2, 1)
            n /= np.linalg.norm(n, axis=-1, keepdims=True)
            np.testing.assert_allclose(x, want_p, atol=1e-5)
            np.testing.assert_allclose(n, want_n, atol=1e-5)

    def test_validation(self):
        for options in [
            dict(groups=[1] * 7),
            dict(groups=[1.0] * 8),
            dict(groups=list(range(8))),
            dict(budget=0),
            dict(passes=1.5),
            dict(anchor=17),
            dict(normal_scale=np.inf),
            dict(focus=-1),
        ]:
            with self.subTest(options=options), self.assertRaises(ValueError):
                carrier.learn(self.x, self.n, **options)
        for bad in (self.n[:8], self.n * 0, self.n * np.nan):
            with self.assertRaises(ValueError):
                carrier.learn(self.x, bad)
        m = carrier.learn(self.x, self.n)
        scores, _, _ = m.project(self.x, self.n)
        for data in (scores * 0, scores[:-1, 1:], scores * np.nan):
            with self.assertRaises(ValueError):
                m.pack(data)
        with self.assertRaises(ValueError):
            m.pack(scores, -1)


if __name__ == "__main__":
    unittest.main()
