"""Independent scalar checks for signed repeatability of display captures."""

from pathlib import Path
import random
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
try:
    import numpy as np
    from PIL import Image
    from repeat_delta import image, paired_delta, repeat_score
except ImportError:
    np = None


@unittest.skipIf(np is None, "Optional NumPy and Pillow")
class RepeatDelta(unittest.TestCase):
    def test_signed_pairing(self):
        rng = random.Random(109)
        for n in range(1, 41):
            frames = [bytes(rng.randrange(256) for _ in range(n * 3)) for _ in range(4)]
            arrays = [np.frombuffer(f, np.uint8).reshape(1, n, 3) for f in frames]
            x, y = paired_delta(*arrays[:2]), paired_delta(*arrays[2:])
            result = repeat_score(x, y, threshold=81)
            xy = xx = yy = same = flip = 0
            for i in range(n):
                signs = set()
                for j in range(i * 3, i * 3 + 3):
                    a, b, c, d = (f[j] for f in frames)
                    dx, dy = b - a, d - c
                    xy += dx * dy
                    xx += dx * dx
                    yy += dy * dy
                    if abs(dx) > 81 and abs(dy) > 81:
                        signs.add(dx * dy > 0)
                same += True in signs
                flip += False in signs
            self.assertEqual(result["repeat"], same)
            self.assertEqual(result["reversal"], flip)
            self.assertEqual(result["product_sum"], xy)
            self.assertEqual(result["square_sum"], [xx, yy])
            self.assertAlmostEqual(result["agreement"], 2 * xy / (xx + yy))

    def test_require_same_channel_above_threshold(self):
        x = np.array([[[255, 0, 0], [8, 8, 8], [-255, 255, 0]]], np.int16)
        y = np.array([[[0, 255, 0], [255, 255, 255], [-255, -255, 0]]], np.int16)
        report = repeat_score(x, y)
        self.assertEqual((report["repeat"], report["reversal"]), (1, 1))
        self.assertEqual(
            repeat_score(x, y, np.array([[True, True, False]]))["repeat"], 0
        )
        self.assertEqual(repeat_score(-x, x)["agreement"], -1)
        self.assertEqual(repeat_score(x, x)["agreement"], 1)
        self.assertIsNone(repeat_score(x * 0, x * 0)["agreement"])

    def test_reject_bad_inputs(self):
        a = np.zeros((3, 2, 3), np.int16)
        with self.assertRaises(TypeError):
            repeat_score(a, a.astype(np.uint8))
        for mask in (
            np.zeros((3, 2), bool),
            np.ones((2, 2), bool),
            np.ones((3, 2), np.uint8),
        ):
            with self.assertRaises(ValueError):
                repeat_score(a, a, mask)
        with self.assertRaises(ValueError):
            repeat_score(a, a[:1])
        with self.assertRaises(ValueError):
            repeat_score(a, a + 256)
        with self.assertRaises(ValueError):
            repeat_score(a, a, threshold=-1)
        with self.assertRaises(ValueError):
            paired_delta(a.astype(np.uint8), a.astype(np.uint8)[:1])
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "i.png"
            Image.new("RGB", (1, 1), (17, 22, 55)).save(p)
            self.assertEqual(image(p).tolist(), [[[17, 22, 55]]])
            for mode in ("I;16", "RGBA", "P", "L"):
                Image.new(mode, (2, 1)).save(p)
                with self.assertRaises(ValueError):
                    image(p)


if __name__ == "__main__":
    unittest.main()
