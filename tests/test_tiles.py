"""Check small translations against independent sums in the original raster."""

import math
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

try:
    import numpy as np
    from PIL import Image
except ImportError:
    np = None
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"))
import alpha_mips as tools  # noqa: E402


def integrate(a, level, cut):
    # Directly average each original footprint. No intermediate mip arrays.
    size = 2**level
    h, w = (k // size for k in a.shape)

    def residual(x, y, dx, dy):
        sx = x * size + dx * size // 2
        sy = y * size + dy * size // 2
        target = float((a[sy : sy + size, sx : sx + size] >= 0.5).mean())
        ax = x + dx * 0.5
        ay = y + dy * 0.5
        covered = 0.0
        for i in {math.floor(ax), math.ceil(ax)}:
            for j in {math.floor(ay), math.ceil(ay)}:
                v = a[j * size : (j + 1) * size, i * size : (i + 1) * size]
                covered += float(v.mean()) * (1 - abs(ax - i)) * (1 - abs(ay - j))
        return int(covered >= cut) - target

    area = local = change = 0
    for i in range(8):
        dx, dy = [(-1, 0), (1, 0), (1, 1), (-1, -1), (-1, 1), (1, -1), (0, -1), (0, 1)][i]
        diff = []
        motion = []
        for x in range(1, w - 1):
            for y in range(1, h - 1):
                d = residual(x, y, dx, dy)
                diff.append(d)
                motion.append(abs(d - residual(x, y, 0, 0)))
        area += abs(sum(diff) / len(diff)) * 100 / 8
        local += sum(abs(v) for v in diff) / len(diff) / 8
        change += sum(motion) / len(motion) / 8
    return dict(area_error_pp=area, local_mae=local, change_mae=change)


@unittest.skipIf(np is None, "NumPy and Pillow are optional")
class Tiles(unittest.TestCase):
    def test_integral(self):
        rng = np.random.default_rng(6463)
        diagonal = np.eye(40, 48, dtype=np.float32)
        for a in (
            diagonal,
            np.ones_like(diagonal),
            rng.integers(9, size=diagonal.shape).astype("f") / 8,
        ):
            result = tools.measure(a, motion=True, candidate=0.44)
            self.assertEqual(len(result["levels"]), 3)
            for row in result["levels"]:
                for k in ("default", "area_fit", "candidate"):
                    direct = integrate(a, row["level"], row[k]["cutoff"])
                    for metric, v in direct.items():
                        self.assertAlmostEqual(v, row["half_pixel"][k][metric], places=4)

    def test_odd_exit(self):
        q = tools.measure(np.ones((48, 42)), levels=8)
        self.assertEqual([(r["height"], r["width"]) for r in q["levels"]], [(24, 21)])
        with self.assertRaises(ValueError):
            tools.measure(np.ones((19, 30)))
        with self.assertRaises(ValueError):
            tools.measure(np.ones((16, 16)), candidate=float("nan"))

    def test_neighbors(self):
        with TemporaryDirectory() as folder:
            a = np.zeros((56, 84), dtype=np.uint16)
            a[:28, 28:56] = 65535
            path = Path(folder) / "atlas.png"
            Image.fromarray(a).save(path)
            mask = tools.mask(path, "gray", (1, 0, 3, 2))
            self.assertEqual(mask.shape, (28, 28))
            self.assertTrue(np.all(mask == 1.0))
            self.assertTrue(np.all(tools.mask(path, "gray", (2, 0, 3, 2)) == 0.0))
            for tile in [(3, 1, 3, 2), (-1, 1, 3, 2), (0, 0, 0, 0), (0, 0, 5, 2), (0, 0, 4, 2)]:
                with self.assertRaises(ValueError):
                    tools.mask(path, "gray", tile)


if __name__ == "__main__":
    unittest.main()
