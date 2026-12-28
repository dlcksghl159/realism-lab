"""Independent raster cases for projected area, blocked spans and edge contrast."""

import sys
import unittest
from pathlib import Path
import math
import random
import tempfile

TOOLS = Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"
sys.path.insert(0, str(TOOLS))
import silhouette as e  # noqa: E402


def raster(w, h, fn, n=1):
    return bytes(fn(x, y) for y in range(h) for x in range(w) for _ in range(n))


class EdgeTest(unittest.TestCase):
    def test_ramp(self):
        self.assertEqual(e.TABLE[0], 0)
        self.assertEqual(e.TABLE[-1], 1)
        self.assertAlmostEqual(e.TABLE[128], 0.215861, places=6)
        self.assertAlmostEqual(e.TABLE[1], 1 / (255 * 12.92))
        self.assertAlmostEqual(e.luminance(bytes([255, 0, 0]), 0), 0.2126)
        self.assertAlmostEqual(e.luminance(bytes([0, 255, 0]), 0), 0.7152)

    def test_block(self):
        # 20 x 4 bar. Block the last six columns.
        def a(x, y):
            return 255 * int(5 <= x < 25 and 6 <= y < 10)

        def b(x, y):
            return a(x, y) * int(x < 19)

        solo = raster(30, 16, a)
        vis = raster(30, 16, b)
        r = e.compare(30, 16, raster(30, 16, b, 3), vis, solo, axis=(5, 8, 25, 8), bins=10)
        self.assertEqual((r["visible_pixels"], r["solo_pixels"], r["retained"]), (56, 80, 0.7))
        self.assertEqual(r["axis"]["spans"], ".......xxx")
        self.assertEqual(r["axis"]["longest_blocked"], 3)
        self.assertEqual(r["axis"]["pixels"], 20)
        self.assertEqual(r["pairs"], 2 * (14 + 4))
        self.assertEqual(r["exterior_pairs"], r["pairs"])
        self.assertEqual(r["median"], 1)
        self.assertEqual(r["exterior_at_least_edge"], 0)
        self.assertEqual(r["below"]["0.04"], 0)
        grey = raster(30, 16, lambda x, y: 61, 3)
        q = e.compare(30, 16, grey, vis, solo, axis=(25, 8, 5, 8), bins=10)
        self.assertEqual(q["axis"]["spans"], "xxx.......")
        self.assertEqual(q["below"]["0.08"], 1)
        self.assertEqual(q["exterior_at_least_edge"], 1)

    def test_borders_and_reentry(self):
        vis = raster(10, 7, lambda x, y: 255 if x in (0, 2, 8, 9) else 0)
        q = e.compare(10, 7, bytes(210), vis, radius=3)
        # The gap between the bars starting at the left edge cannot contribute.
        self.assertEqual(q["pairs"], 14)
        self.assertEqual(q["exterior_pairs"], 0)
        self.assertIsNone(q["exterior_at_least_edge"])
        self.assertEqual(q["skipped_rays"], 14)
        self.assertNotIn("retained", q)

    def test_missing_is_not_perfect(self):
        m = bytes([0, 0, 0, 0])
        a = e.compare(4, 1, bytes(12), m, m, axis=[0, 0, 4, 0], bins=4)
        self.assertEqual(a["axis"]["spans"], "????")
        self.assertIsNone(a["retained"])
        self.assertIsNone(a["median"])
        self.assertIsNone(a["below"]["0.16"])
        b = e.compare(4, 1, bytes(12), m, bytes([255, 127, 255, 255]), axis=[0, 0, 4, 0], bins=4)
        self.assertEqual(b["axis"]["spans"], "x?xx")
        self.assertEqual(b["retained"], 0)
        self.assertEqual(b["axis"]["longest_blocked"], 2)

    def test_bad(self):
        for w, h, rgb, m, solo, kwargs in [
            (2, 1, bytes(3), bytes(1), None, {}),
            (1, 1, bytes(3), None, None, {}),
            (1, 1, bytes(3), bytes([123]), bytes([113]), {}),
            (1, 1, bytes(3), bytes(1), None, dict(axis=[0, 0, 0, 1])),
            (1, 1, bytes(3), bytes(1), bytes(1), dict(axis=[0, 0, 0, 0])),
            (1, 1, bytes(3), bytes(1), bytes(1), dict(axis=[0, 0, math.inf, 0])),
            (1, 1, bytes(3), bytes(1), None, dict(cuts=[math.nan])),
            (1, 1, bytes(3), bytes(1), None, dict(radius=0)),
        ]:
            with self.assertRaises(ValueError):
                e.compare(w, h, rgb, m, solo, **kwargs)

    def test_quarter_turn_preserves_edges(self):
        rng = random.Random(945)
        for _ in range(96):
            w, h = 19, 13
            a = [[rng.randint(0, 255) for x in range(w)] for y in range(h)]
            b = [[rng.choice([0, 0, 63, 127, 128, 191, 255]) for x in range(w)] for y in range(h)]

            def report(a, b, w, h):
                rgb = raster(w, h, lambda x, y: a[y][x], 3)
                mask = raster(w, h, lambda x, y: b[y][x])
                return e.compare(w, h, rgb, mask, radius=2)

            p = report(a, b, w, h)
            q = report(list(zip(*a[::-1])), list(zip(*b[::-1])), h, w)
            for k, v in p.items():
                if k not in ("width", "height"):
                    self.assertEqual(v, q[k])

    def test_png(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow not available")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "test.png"
            Image.new("RGBA", (7, 3), (1, 2, 3, 255)).save(path)
            self.assertEqual(e.png(path), ((7, 3), bytes([1, 2, 3]) * 21))
            with self.assertRaises(ValueError):
                e.png(path, True)
            Image.new("RGBA", (3, 1), (1, 2, 3, 126)).save(path)
            with self.assertRaises(ValueError):
                e.png(path)
            Image.new("L", (7, 3), 88).save(path)
            self.assertEqual(e.png(path, True), ((7, 3), bytes([88]) * 21))


if __name__ == "__main__":
    unittest.main()
