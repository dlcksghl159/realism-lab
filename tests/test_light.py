"""Probe selection, display-crop hygiene, transport, jet kinematics and measurement fixtures."""

import json
import math
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
STUDY = ROOT / "studies" / "light"
sys.path[:0] = [str(ROOT / "skills" / "realism-lab" / "scripts"), str(STUDY), str(STUDY / "bar")]
import light_match as match
import flow
import gauge
import precision
import window_scores as window
from data import DIRECTIONS, DIRECT, BOUNCE, library

try:
    import numpy as np
except ImportError:
    np = None

try:
    from PIL import Image
except ImportError:
    Image = None


class Weights(unittest.TestCase):
    def test_ties_and_limits(self):
        values = {k: (0.4, 0.6) for k in "feadcb"}
        self.assertEqual(match.choose(values, "nearest"), [("a", 1.0)])
        self.assertEqual(match.choose(values), [(k, 0.25) for k in "abcd"])
        self.assertEqual(match.choose(values, "uniform"), [(k, 0.25) for k in "abcd"])
        self.assertEqual(len(match.choose(values, "mean")), 6)

    def test_inverse_squared_distance(self):
        rows = {10: (0.2, 0.4), 4: (0.1, 0.2)}
        self.assertEqual(match.choose(rows, "nearest"), [(4, 1.0)])
        self.assertAlmostEqual(match.choose(rows)[0][1], 2 / 3)
        out = match.choose({1: (0.5, 0.5), 0: (0.0, 0.0)})
        self.assertGreater(out[0][1], 0.99999)
        self.assertEqual(out[0][0], 0)

    def test_probes_may_disagree(self):
        rows = {"a": (0.01, 1.4), "b": (0.5, 0.03)}
        self.assertEqual(match.choose(rows, "gray")[0][0], "a")
        self.assertEqual(match.choose(rows, "chrome")[0][0], "b")
        self.assertEqual(match.choose(rows)[0][0], "b")

    def test_fail_closed(self):
        for bad in [{}, {1: (-0.001, 0.2)}, {2: (0.01, float("nan"))}, {"x": (2.01, 1)}]:
            with self.assertRaises(ValueError):
                match.choose(bad)
        with self.assertRaises(ValueError):
            match.choose({1: (0.0, 0.0)}, "secret")

    def test_no_held_out_receiver(self):
        self.assertEqual(len(BOUNCE), 18)
        self.assertEqual(len(DIRECT), 7)
        for i in DIRECTIONS:
            values = library(i)
            self.assertEqual(set(values), set(BOUNCE) - {i})
            self.assertEqual(len(values), 17 + int(i in DIRECT))

    def test_light_grid_and_corners(self):
        levels = [window.coordinates(k) for k in window.STATES]
        self.assertEqual(len(set(levels)), 16)
        for i in window.QUERIES:
            picked = window.angles(i)
            self.assertTrue(all(k in window.STATES and w == 0.25 for k, w in picked))
            a, e = window.coordinates(i)
            self.assertNotIn((a, e), levels)
            for k, _ in picked:
                az, el = levels[k]
                self.assertEqual((abs(az - a), abs(el - e)), (12, 6))

    def test_uniform_residual_has_no_edge(self):
        self.assertEqual(window.edge_error([0.17] * (3 * window.COUNT)), 0.0)
        step = [float(j % window.WIDTH > 143) for j in range(window.COUNT) for _ in range(3)]
        total = 2 * window.COUNT - window.WIDTH - window.HEIGHT
        self.assertAlmostEqual(window.edge_error(step), window.HEIGHT / total)

    def test_projection_and_mask(self):
        sizes = [sum(map(len, gauge.regions(v))) // 3 for v in gauge.VIEWS]
        self.assertEqual(sizes, [34138, 41552, 34138])
        for v in gauge.VIEWS:
            c, r = gauge.regions(v)
            self.assertFalse(set(c).intersection(r))

    def test_seed_placement(self):
        cols = [row[1:] for label in ("-a", "-b") for row in gauge.layout(label)]
        self.assertEqual(len(cols), 14)
        for seed in precision.SEEDS[1:]:
            self.assertEqual({m for m, k in cols if k == seed}, set(precision.METHODS))
        self.assertIn(("refa", 8017), cols)
        self.assertIn(("refb", 9539), cols)

    def test_reversal_prevents_consistency_claim(self):
        data = {}
        for i in range(9):

            def fixed(x):
                return dict.fromkeys(("face", "center", "rim", "refa", "refb"), x)

            data[i] = dict(
                trials={
                    str(k): dict(a=fixed(2 if k == 411 else 0.5), b=fixed(1))
                    for k in precision.SEEDS
                }
            )
        r = precision.compare(data, "a", "b")
        self.assertEqual(r["first_wins"], 9)
        self.assertIsNone(r["consistent"])


class FallingJet(unittest.TestCase):
    def test_fall_and_flux(self):
        for z in (0.0, 0.2, 3.0, 21.0, flow.FALL):
            age = flow.flight(z)
            self.assertAlmostEqual(z, flow.SPEED * age + 0.5 * flow.GRAVITY * age**2)
            for t in (-8.0, -1.34, 0.0, 1.81, 9.999):
                _, _, r = flow.stream(z, t)
                q = (flow.SPEED + age * flow.GRAVITY) * math.pi * r * r
                self.assertAlmostEqual(q, flow.flux(t - age), places=8)

    def test_level_matches_conical_segment(self):
        previous = -1.0e5
        for f in range(540):
            time = f / 30.0 - 8
            h = flow.rise(time)
            self.assertGreater(h, previous)
            self.assertLess(flow.SURFACE + h / 0.72, 63.94)
            self.assertAlmostEqual(flow.volume(h), flow.arrived(time), places=7)
            previous = h

    def test_arrival_rate(self):
        for t in (-6.0, 0.0, 2.0, 7.0):
            dt = 1.0e-6
            estimate = (flow.arrived(t + dt) - flow.arrived(t - dt)) / (2 * dt)
            self.assertAlmostEqual(estimate, flow.flux(t - flow.flight(flow.FALL)), delta=1.0e-5)


@unittest.skipIf(np is None, "NumPy not installed")
class ProbeFiles(unittest.TestCase):
    def test_disk_invariance_and_sensitivity(self):
        a = np.ones((32, 32, 3))
        x = match.descriptor(a)
        self.assertAlmostEqual(x @ x, 1.0)
        a[:2, :2] = 400
        np.testing.assert_allclose(x, match.descriptor(a * 0.007))
        a[11, 18] = [1, 2, 19]
        self.assertGreater(np.linalg.norm(x - match.descriptor(a)), 0.01)
        b = a.reshape(16, 2, 16, 2, 3).mean(axis=(1, 3))
        np.testing.assert_allclose(match.descriptor(a), window.features(b.ravel()))

    def test_bad_data(self):
        for a in (
            np.zeros((16, 16, 3)),
            np.ones((15, 16, 3)),
            np.ones((16, 16, 4)),
            np.full((16, 16, 3), np.nan),
            np.ones((24, 24, 3)),
        ):
            with self.assertRaises(ValueError):
                match.descriptor(a)

    def test_rank_local_arrays(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            for i, k in enumerate(("target", "close", "far")):
                (path / k).mkdir()
                for ball in ("gray", "chrome"):
                    a = np.ones((32, 32, 3), dtype="f4")
                    a[8:13, 9:24] = i * i + 1
                    np.save(path / k / (ball + ".npy"), a)
            row = match.rank(path, "blend")
            json.dumps(row, allow_nan=False)
            self.assertEqual(row["weights"][0]["state"], "close")
            self.assertAlmostEqual(sum(item["weight"] for item in row["weights"]), 1.0)
            np.save(path / "far" / "gray.npy", np.ones((16, 16, 3), dtype="uint8"))
            with self.assertRaises(ValueError):
                match.rank(path, "blend")
            np.save(path / "far" / "gray.npy", np.array([None], dtype=object))
            with self.assertRaises(ValueError):
                match.rank(path, "blend")

    @unittest.skipIf(Image is None, "Pillow not installed")
    def test_png_assumptions_and_mixed_folders(self):
        with tempfile.TemporaryDirectory() as folder:
            p = Path(folder)
            for sub in ("target", "comp"):
                (p / sub).mkdir()
                for ball in ("gray", "chrome"):
                    Image.new("RGB", (16, 16), (92, 57, 34)).save(p / sub / (ball + ".png"))
            self.assertEqual(match.rank(p, "nearest")["format"], ".png")
            f = p / "comp/gray.png"
            h = f.read_bytes()
            for patch in (h[:24] + b"\x10" + h[25:], b"not-png"):
                f.write_bytes(patch)
                with self.assertRaises(ValueError):
                    match.rank(p, "blend")
            f.write_bytes(h)
            np.save(f.with_suffix(".npy"), np.ones((16, 16, 3)))
            with self.assertRaises(ValueError):
                match.rank(p, "blend")
            f.unlink()
            with self.assertRaises(ValueError):
                match.rank(p, "blend")


@unittest.skipIf(np is None, "NumPy not installed")
class ScalarTransport(unittest.TestCase):
    def test_deformation_inverse(self):
        from advect import grid
        import transport, correction

        x, y = grid(80)
        for trace, items in [
            (transport.departure, transport.MOTIONS),
            (correction.trace, correction.NEW[2]),
        ]:
            for name in items:
                for a, b in [(0.0, 0.5), (0.13, 0.77), (0.247, 0.333), (0.998, 1.0)]:
                    u, v = trace(x, y, name, a, b)
                    s, t = trace(u, v, name, b, a)
                    for z, w in [(x, s), (y, t)]:
                        np.testing.assert_allclose((z - w + 1) % 2 - 1, 0.0, atol=8e-14)

    def test_periodic_integer_shift(self):
        from advect import grid, Donors, bfecc, paths

        x, y = grid(16)
        base = np.arange(256, dtype=float).reshape(16, 16)
        forward = Donors(x + 0.25, y)
        back = Donors(x - 0.25, y)
        for value in (*paths(base, back, forward), bfecc(base, back, forward)):
            np.testing.assert_array_equal(value, np.roll(base, 2, axis=1))

    def test_clamps_use_original_neighbors(self):
        from advect import grid, Donors, bfecc, paths

        x, y = grid(64)
        src = (x * x + y * y < 0.14).astype("float64")
        f = Donors(x + 0.134, y - 0.227)
        b = Donors(x - 0.134, y + 0.227)
        corrected, raw, plain = paths(src, b, f)
        z, lo, hi = b.fetch(src, True)
        np.testing.assert_array_equal(z, plain)
        for m in (corrected, bfecc(src, b, f)):
            self.assertTrue(np.all((lo <= m) & (m <= hi)))
        self.assertTrue(np.any((raw < 0) | (raw > 1)))


class ReliefAndPlane(unittest.TestCase):
    def test_unknown_rays_never_pass(self):
        from relief import gap_summary

        self.assertTrue(gap_summary([-0.06, -0.015, 0.02])["passes"])
        self.assertFalse(gap_summary([-0.015, None])["passes"])
        self.assertIsNone(gap_summary([None])["median_mm"])
        self.assertEqual(gap_summary([-0.061, 0.02, 0.03])["below"], 1)
        self.assertEqual(gap_summary([-0.061, 0.02, 0.03])["above"], 1)
        for x in ([], [float("inf")], [float("nan")]):
            with self.assertRaises(ValueError):
                gap_summary(x)
        for v in (-0.1, float("nan")):
            with self.assertRaises(ValueError):
                gap_summary([0.01], v)

    def test_actual_caps_and_two_interventions(self):
        from mount_scores import results

        d = results()
        self.assertTrue(d["meets"])
        self.assertEqual([r["passes"] for r in d["totals"].values()], [4, 22, 23, 30])
        bottle = [row for row in d["rows"] if row["family"] == "bottle"]
        self.assertEqual(len(bottle), 8)
        self.assertTrue(
            all(
                row["modes"]["seated"]["samples"] > row["modes"]["before"]["samples"]
                for row in bottle
            )
        )

    def test_face_coordinates_and_identity(self):
        from transfer import project, bounds

        rig = [[float(i == j) for i in range(4)] for j in range(4)]
        eye = [0, -1.1489, 0.295]
        p = project(rig, dict(eye=eye, target=[0, -0.1489, 0.295], lens=90))
        self.assertEqual(p(0, 0), (959.5, 539.5))
        self.assertEqual(bounds(p), (560, 140, 1360, 940))
        self.assertAlmostEqual(p(0.01, 0)[0], 1007.5)
        self.assertAlmostEqual(p(0, 0.01)[1], 491.5)

    def test_face_contained_at_every_diagnostic(self):
        from transfer import SEQUENCE, pose, bounds

        sun = json.loads((STUDY / "snapshot" / "sun-inputs.json").read_bytes())
        records = json.loads((STUDY / "snapshot" / "edit-inputs.json").read_bytes())
        for frame in SEQUENCE:
            data = records[str(frame)]
            projected = pose(frame, data["record"], sun)
            x, y, r, b = bounds(projected)
            for i in range(360):
                a = math.radians(i)
                u, v = projected(0.029 * math.cos(a), 0.029 * math.sin(a))
                self.assertTrue(x + 1 < u < r - 2 and y + 1 < v < b - 2)

    def test_cross_term_can_be_negative(self):
        from energy import score

        r = score([4.0, 4.0], [3.0, 5.0], [5.0, 3.0], 4.0)
        self.assertEqual(r["product"], -1 / 16)
        self.assertEqual(r["mae"], 0.0)
        self.assertAlmostEqual(r["a"], 0.25)

    def test_energy_margin_in_each_frame(self):
        from energy import paired

        def item(x, y):
            return {
                "means": {
                    k: {m: z for m in ("a", "b", "mae", "bias", "product")}
                    for k, z in zip(("x", "y"), (x, y))
                }
            }

        rows = {i: item(0.1, 0.2) for i in range(3)}
        self.assertEqual(paired(rows, "x", "y")["winner"], "x")
        rows[0] = item(0.21, 0.2)
        self.assertIsNone(paired(rows, "x", "y")["winner"])

    def test_grid_interpolation_exact_on_linear_signals(self):
        from lighting_grid import QUERY, TRAIN, point, weights
        from bounce_scores import combine, add

        self.assertEqual(len(QUERY), 27)
        self.assertEqual(list(add([2.0, 0.5], [-0.5, -1.0])), [1.5, 0.0])
        base = [point(i) for i in TRAIN]
        for j in QUERY:
            w = weights(j)
            self.assertAlmostEqual(sum(t for i, t in w), 1.0)
            self.assertEqual(len(set(i for i, t in w)), 4)
            self.assertTrue(all(i in TRAIN and t > 0 for i, t in w))
            a, b = combine(base, w)
            self.assertAlmostEqual(a, point(j)[0])
            self.assertAlmostEqual(b, point(j)[1])

    def test_fixed_background_and_residual(self):
        from bounce_scores import combine, add

        test = [[2.0, 1.0], [4.0, 2.0], [3.0, 1.0], [5.0, 4.0]]
        w = list(enumerate([0.25] * 4))
        subset = combine(test, w)
        self.assertEqual(list(subset), [3.5, 2.0])
        self.assertEqual(list(add([3.0, 1.0], subset)), [6.5, 3.0])

    @unittest.skipIf(np is None, "NumPy not installed")
    def test_backtrace_is_not_the_negative_map(self):
        from advect import grid, Donors, invert

        x, y = grid(64)
        dx = 0.035 * np.sin(np.pi * x)
        dy = 0.022 * np.sin(2 * np.pi * y)

        def residual(a, b):
            p = Donors(a, b)
            return np.mean(np.hypot(a - p.fetch(dx) - x, b - p.fetch(dy) - y))

        one = residual(x + dx, y + dy)
        self.assertGreater(one, 1.0e-4)
        self.assertLess(residual(*invert(x, y, dx, dy)), 0.025 * one)
        qx, qy = invert(x, y, np.full_like(x, 0.25), np.full_like(x, -0.0625))
        np.testing.assert_array_equal(qx, x + 0.25)
        np.testing.assert_array_equal(qy, y - 0.0625)


if __name__ == "__main__":
    unittest.main()
