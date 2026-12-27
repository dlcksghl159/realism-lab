"""Small analytic checks independent of the measured-sample scores."""

import math
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "studies" / "reflect"))
import model
import offaxis


class AngularStudy(unittest.TestCase):
    def test_equal_budget(self):
        for angles in (model.FRONT, *model.SPREAD, offaxis.WIDE):
            self.assertEqual(len(angles), 24)
            self.assertEqual(len(set(angles)), 24)
            self.assertTrue(set(angles).isdisjoint(model.HOLD))
            self.assertTrue(set(angles).isdisjoint(offaxis.PROBE))
        self.assertEqual(len(set(model.HOLD)), 180)
        self.assertEqual(len(model.ALL), 276)
        self.assertEqual(len(offaxis.PROBE), 384)
        self.assertEqual(len(set(offaxis.WIDE) & set(model.SPREAD[0])), 12)
        self.assertEqual(len(set(model.SPREAD)), 6)

    def test_general_directions_reduce_to_a_plane(self):
        for v, a, t in model.HOLD:
            light = t - v
            for r in (None, 0.04, 0.13, 0.56, 1.0):
                direct = model.basis(v, t, r)
                general = offaxis.other_basis(v, abs(light), 180 if light < 0 else 0, r)
                self.assertTrue(
                    all(
                        math.isclose(x, y, rel_tol=1e-8, abs_tol=1e-9)
                        for x, y in zip(direct, general)
                    )
                )

    def test_reciprocity_without_cosine(self):
        for v, l, phi in [(32, 47, 29), (5, 66, 179), (67, 13, 104), (15, 64, 0)]:
            x = offaxis.other_basis(v, l, phi, 0.57)
            y = offaxis.other_basis(l, v, -phi, 0.57)
            for u, w in zip(x, y):
                self.assertAlmostEqual(
                    u / math.cos(math.radians(l)), w / math.cos(math.radians(v)), places=10
                )

    def test_fit_recovers_known_lobe(self):
        params = (0.0, 0.43, (0.52, 0.18, 0.07), (0.04, 0.15, 0.73))
        data = {k: model.predict(params, k, offaxis.dispatch) for k in offaxis.WIDE}
        result = model.fit(data, offaxis.WIDE, coefficients=offaxis.dispatch)
        self.assertEqual(result[1], params[1])
        self.assertLess(result[0], 1e-10)
        for a, b in zip(result[2] + result[3], params[2] + params[3]):
            self.assertAlmostEqual(a, b, places=8)

    def test_active_constraints(self):
        basis = [(1.0, 0.0, 0.0), (0.0, 1.0, 0.0)]
        for trial, expected in [
            ((-1.0, 0.2), (0.0, 0.2)),
            ((0.5, -0.3), (0.5, 0.0)),
            ((1.5, 1.0), (0.75, 0.25)),
            ((4.0, 0.05), (1.0, 0.0)),
        ]:
            _, d, f = model.channel(basis, [(x, 1.0) for x in trial])
            self.assertAlmostEqual(d, expected[0])
            self.assertAlmostEqual(f, expected[1])
