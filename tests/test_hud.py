"""Digital contrast, coverage masks, strict mode and invalid inputs."""

import contextlib
from io import StringIO
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

SCRIPTS = Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"
sys.path.insert(0, str(SCRIPTS))
try:
    import hud
finally:
    sys.path.pop(0)

try:
    import numpy as np
    from PIL import Image
except ImportError:
    np = None


class Color(unittest.TestCase):
    def test_endpoints(self):
        self.assertEqual(hud.luminance([0, 0, 0]), 0)
        self.assertEqual(hud.luminance([1, 1, 1]), 1)
        self.assertEqual(hud.luminance([1, 0, 0]), 0.2126)
        self.assertAlmostEqual(hud.channel(0.5), 0.21404114)
        self.assertAlmostEqual(hud.channel(10 / 255), 10 / 255 / 12.92)

    def test_invalid_cutoff(self):
        for cutoff in [0, -1, float("nan"), 1.01]:
            with self.assertRaises(ValueError):
                hud.analyze("bad.json", cutoff)


@unittest.skipIf(np is None, "Install Pillow and NumPy to run the capture tests")
class Pixels(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.file = self.root / "batch.json"
        self.bg = Image.new("RGB", (5, 3), "black")
        self.bg.putpixel((1, 1), (255, 255, 255))
        self.bg.putpixel((3, 1), (128, 128, 128))
        self.bg.save(self.root / "bg.png")
        m = Image.new("L", (5, 3))
        for x, v in [(0, 255), (1, 63), (2, 255), (3, 64), (4, 64)]:
            m.putpixel((x, 1), v)
        m.save(self.root / "mask.png")
        m.convert("RGB").save(self.root / "white.png")
        Image.new("RGB", (5, 3), "black").save(self.root / "black.png")
        self.label = {"name": "Go", "rect": [1, 1, 3, 1], "ink": "#ffffff"}
        self.frame = {
            "name": "Drive",
            "background": "bg.png",
            "mask": "mask.png",
            "labels": [self.label],
        }
        self.save()

    def save(self):
        self.file.write_bytes(json.dumps({"frames": [self.frame]}).encode())

    def score(self, cutoff=0.25):
        return hud.evaluate(self.root, self.frame, cutoff, True)["Go"]

    def test_coverage_and_underlay(self):
        a = self.score()
        self.assertEqual((a["pixels"], a["below"], a["point"]), (2, 1, [3, 1]))
        self.assertAlmostEqual(a["minimum"], 3.94944, places=4)
        self.assertIsNone(a["scrim"]["white"])
        # Solving for black under white at 4.5 admits a closed form.
        gray = 1.055 * ((1.05 / 4.5 - 0.05) ** (1 / 2.4)) - 0.055
        self.assertAlmostEqual(
            a["scrim"]["black"], 1 - gray / (128 / 255), delta=1 / 16384
        )
        self.assertEqual(self.score(0.24)["minimum"], 1)
        self.assertEqual(self.score(0.26)["minimum"], 21)
        self.assertEqual(self.score(1)["pixels"], 1)

    def test_dark_ink(self):
        self.label.update(ink="#000000", target=7)
        a = self.score()
        self.assertEqual(a["below"], 2)
        self.assertIsNone(a["scrim"]["black"])
        self.assertAlmostEqual(
            a["scrim"]["white"], 1.055 * 0.3 ** (1 / 2.4) - 0.055, delta=1 / 16384
        )

    def test_separate_mattes(self):
        expected = self.score()
        self.frame.pop("mask")
        self.frame.update(black="black.png", white="white.png")
        self.assertEqual(self.score(), expected)
        self.frame.update(white="black.png", black="white.png")
        with self.assertRaises(ValueError):
            self.score()

    def test_alpha(self):
        self.label["opacity"] = 0.5
        a = self.score(0.26)
        self.assertAlmostEqual(a["minimum"], (hud.channel(0.5) + 0.05) / 0.05)
        self.assertNotIn("scrim", a)

    def test_cli(self):
        with contextlib.redirect_stdout(StringIO()) as stream:
            self.assertEqual(hud.main([str(self.file), "--strict"]), 1)
        self.assertEqual(json.loads(stream.getvalue())["flagged"], 1)
        with contextlib.redirect_stdout(StringIO()):
            self.assertEqual(
                hud.main([str(self.file), "--strict", "--cutoff", ".26"]), 0
            )

    def test_malformed(self):
        for field, value in [
            ("rect", [0, 0, 6, 1]),
            ("rect", [-1, 0, 2, 1]),
            ("rect", [False, 0, 1, 1]),
            ("rect", [0, 0, 2, 1]),
            ("rect", [0, 1, 0, 1]),
            ("opacity", 0),
            ("opacity", 1.01),
            ("ink", "white"),
            ("target", 22),
            ("name", ""),
        ]:
            with self.subTest(field=field, value=value):
                old = self.label.copy()
                self.label[field] = value
                with self.assertRaises(ValueError):
                    self.score()
                self.label.clear()
                self.label.update(old)
        self.frame["labels"].append(self.label)
        with self.assertRaises(ValueError):
            self.score()

    def test_reject_unmatched_or_unflattened(self):
        for pic in (Image.new("RGBA", (5, 3), (0, 0, 0, 50)), Image.new("RGB", (4, 3))):
            pic.save(self.root / "bg.png")
            with self.assertRaises(ValueError):
                self.score()

    def test_local_paths(self):
        for path in [str(self.root / "bg.png"), "../bg.png", ""]:
            with self.assertRaises(ValueError):
                hud.load(self.root, path)


if __name__ == "__main__":
    unittest.main()
