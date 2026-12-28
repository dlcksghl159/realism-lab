"""Coverage checks are offline. The optional PNG paths also exercise the CLI."""

import csv
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "studies/docks"
SCRIPTS = ROOT / "skills/realism-lab/scripts"
sys.path.insert(0, str(FOLDER))
sys.path.insert(0, str(SCRIPTS))
import type_score
import ink

try:
    from PIL import Image
except ImportError:
    Image = None


class Masks(unittest.TestCase):
    def test_known_alpha_totals(self):
        region = bytes([0, 128, 255])
        fine = bytes([0, 0, 255, 1, 255, 255, 0, 0, 255, 1, 255, 255])
        result = ink.measure((3, 1), region, (6, 2), fine)
        self.assertEqual(result["ink_ratio"], 1.0)
        self.assertEqual(result["absolute_error_per_reference_ink"], 0.0)
        self.assertEqual(result["partial_ink"], 128 / 383)
        self.assertEqual(result["partial_ink"], result["reference_partial_ink"])
        moved = ink.measure((3, 1), region[::-1], (6, 2), fine)
        self.assertAlmostEqual(moved["absolute_error_per_reference_ink"], 510 / 383)

    def test_bad_size_and_missing_ink(self):
        for w, h, src in [(3, 2, b"xx"), (1, 1, b"xx"), (2, 1, b"\0\0")]:
            with self.assertRaises(ValueError):
                ink.measure((2, 1), src, (w, h), b"x" * (w * h))
        with self.assertRaises(ValueError):
            ink.measure((1, 1), b"x", (1, 1), b"\0")

    @unittest.skipUnless(Image, "requires Pillow")
    def test_masks_and_command(self):
        with tempfile.TemporaryDirectory() as tmp:
            place = Path(tmp) / "mask.png"
            Image.new("RGBA", (8, 4), (200, 101, 17, 30)).save(place)
            self.assertEqual(ink.coverage(place, "alpha")[1], bytes([30] * 32))
            with self.assertRaises(ValueError):
                ink.coverage(place, "white")
            Image.new("RGB", (4, 2), "blue").save(place)
            with self.assertRaises(ValueError):
                ink.coverage(place, "black")
            Image.new("RGB", (8, 4), "black").save(place)
            with self.assertRaises(ValueError):
                ink.coverage(place, "alpha")
            out = subprocess.check_output(
                [
                    sys.executable,
                    str(SCRIPTS / "ink.py"),
                    str(place),
                    str(place),
                    "--ink",
                    "black",
                ]
            )
            self.assertEqual(
                json.loads(out)[0]["absolute_error_per_reference_ink"], 0.0
            )


class Display(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = list(type_score.score())

    def test_commitments(self):
        metadata = json.loads((FOLDER / "type.json").read_text())
        for file, digest in metadata["sources"].items():
            self.assertEqual(
                sha256((ROOT / file).read_bytes()).hexdigest(), digest, file
            )
        self.assertEqual(
            metadata["sha256"],
            "8feb9e65f37b52b72385c9d4d7c3366e7c3671e352dbcef8cc689da48a46735c",
        )
        seen = set()
        for item in metadata["samples"]:
            size = (item["width"], item["height"], item["dpr"])
            self.assertNotIn(size, seen)
            seen.add(size)
            self.assertEqual(item["backing"], [v * size[2] for v in size[:2]])
            self.assertEqual(item["raster"][:2], [0, 2])
            self.assertEqual(item["pixels"][1:], [18, 17])
        self.assertEqual(len(seen), 18)

    def test_table_matches_every_mask(self):
        with (FOLDER / "type.csv").open(encoding="utf8", newline="") as f:
            saved = list(csv.DictReader(f))
        self.assertEqual(len(saved), 324)
        for row, original in zip(self.rows, saved, strict=True):
            for k, v in row.items():
                if type(v) == float:
                    self.assertEqual(round(v, 7), float(original[k]))
                else:
                    self.assertEqual(str(v), original[k])

    def test_all_losing_cases_preserved(self):
        for factor in [3, 4]:
            stats = type_score.summary(
                [r for r in self.rows if r["reference"] == factor]
            )
            self.assertEqual(stats["choice"], "fixed")
            self.assertEqual(stats["all"]["fixed"]["loss"], 4)
            self.assertEqual(stats["phone"]["fixed"]["win"], 12)
        per_case = {}
        for v in self.rows:
            if not v["pilot"] and v["reference"] == 4:
                per_case.setdefault((v["sample"], v["text"]), {})[v["setting"]] = v[
                    "error"
                ]
        lost = {k for k, r in per_case.items() if r["fixed"] > r["default"]}
        self.assertEqual(
            lost,
            {("1600-900-2", k) for k in type_score.LABELS} | {("1024-768-2", "badge")},
        )
