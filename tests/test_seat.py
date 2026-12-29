"""Checks on contact witnesses, rank-deficient projections and glTF selection."""

from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
import seat

try:
    import numpy as np
except ImportError:
    np = None


@unittest.skipUnless(np is not None, "Requires numpy")
class SeatTests(unittest.TestCase):
    def test_crossing(self):
        # Long strips at right angles. No projected corner is inside the other strip.
        a = [[[-5, -1, 0], [5, -1, 0], [5, 1, 0]], [[-5, -1, 0], [5, 1, 0], [-5, 1, 0]]]
        b = np.asarray(a, dtype=float)[:, :, [1, 0, 2]]
        b[:, :, 2] = b[:, :, 0] * 0.2 + b[:, :, 1] * 0.1 + 4
        hit = seat.seat(a, b, [0, 0, 2], 0.125)
        self.assertAlmostEqual(hit["distance"], -3.575)
        np.testing.assert_allclose(hit["surface"], [-1, -1, 0], atol=1e-12)
        np.testing.assert_allclose(
            np.array(hit["translation"]) + hit["prop"], [-1, -1, 0.125], atol=1e-12
        )
        self.assertIsNone(seat.seat(a, b + [8, 0, 0], [0, 0, 1]))
        hit = seat.seat(a, b - [0, 0, 4], [0, 0, 1])
        self.assertAlmostEqual(hit["distance"], 0.3)
        self.assertAlmostEqual(seat.seat(b, a, [0, 0, -1])["distance"], -3.7)

    def test_degenerate(self):
        line = [[[0, 0, 0], [1, 0, 0], [1, 1, 0]]]
        point = [[[0.5, 2, 0], [0.5, 2, 0], [0.5, 4, 0]]]
        self.assertAlmostEqual(seat.seat(line, point)["distance"], -1.5)
        point[0][0][0] = float("nan")
        for kwargs in [dict(clearance=-1), dict(up=[0, 0, 0]), dict(up=[2.0])]:
            with self.assertRaises(ValueError):
                seat.seat(line, line, **kwargs)
        with self.assertRaises(ValueError):
            seat.seat(line, point)

    def test_transform(self):
        rng = np.random.default_rng(1381)
        a = rng.uniform(-1, 1, (91, 3, 3))
        b = rng.uniform(-1, 1, (24, 3, 3))
        h = seat.seat(a, b)
        r, _ = np.linalg.qr(rng.normal(size=(3, 3)))
        for k in (0.001, 1, 10000):
            m = lambda x: k * x @ r + [2, 3, -0.25]
            result = seat.seat(m(a[::-1]), m(b[:, ::-1]), [0, 1, 0] @ r)
            self.assertAlmostEqual(result["distance"] / k, h["distance"])
            np.testing.assert_allclose(
                result["surface"], m(np.array(h["surface"])), atol=1e-11
            )

    def test_reader(self):
        import mesh_read
        import struct
        import tempfile

        sys.path.insert(0, str(ROOT / "tests"))
        import test_ground

        doc, raw = test_ground.payload()
        doc["nodes"] = [dict(mesh=0, translation=[0.1, 0.5, 0]), dict(mesh=0)]
        doc["scenes"][0]["nodes"] = [0, 1]
        raw.extend(struct.pack("<3H", 2, 1, 0))
        doc["accessors"][1]["count"] = 6
        doc["bufferViews"][1]["byteLength"] = 12
        doc["buffers"][0]["byteLength"] = len(raw)
        with tempfile.TemporaryDirectory() as temp:
            f = Path(temp) / "floor.glb"
            f.write_bytes(test_ground.glb(doc, raw))
            _, parts = mesh_read.load(f, triangles=True)
            self.assertEqual(len(parts[0].points), 6)
            self.assertEqual(len(mesh_read.load(f)[1][0].points), 3)
            hit = seat.place(parts, [1], [0], [0, 0, 1], 0)
            self.assertEqual(hit["distance"], 0)
            for lo, hi in [([1], [1]), ([3], [0]), ([0, 998], [1])]:
                with self.assertRaises(ValueError):
                    seat.place(parts, lo, hi, [0, 1, 0], 0)


if __name__ == "__main__":
    unittest.main()
