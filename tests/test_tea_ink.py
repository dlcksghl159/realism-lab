"""Recompute the shipped pair and the rollups of the two text studies."""

import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "studies/tea"
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
try:
    import hud
finally:
    sys.path.pop(0)
try:
    hud.deps()
    libraries = True
except ValueError:
    libraries = False


class Labels(unittest.TestCase):
    def read(self, name):
        return json.loads((REPORT / (name + ".json")).read_bytes())

    def check_group(self, rows, summary):
        for k in ("n", "pixels", "misses", "below"):
            self.assertEqual(sum(r[k] for r in rows), summary[k])
        self.assertEqual(min(r["minimum"] for r in rows), summary["minimum"])

    def test_comparison(self):
        report = self.read("lettering")
        frames = report["frames"]
        self.assertEqual(len(frames), 60)
        for key in ("before", "after"):
            self.check_group(
                [r[key] for r in frames.values()], report["cutoffs"]["0.25"][key]
            )
        count = 0
        for name, row in frames.items():
            self.assertEqual(len(row["low"]), row["before"]["misses"])
            for title, x, y, old, new in row["low"]:
                self.assertTrue(title and x >= 0 and y >= 0 and old < 4.5 <= new)
                count += 1
        self.assertEqual(count, 44)
        for ratio in ("0.25", "0.5", "0.75"):
            s = report["cutoffs"][ratio]
            self.assertEqual(
                s["after"]["n"] - s["before"]["n"], report["omittedGroupAlpha"]
            )
            self.assertEqual(s["paired"]["n"], 1680)
            self.assertEqual(s["recovered"], sum(s["missed"].values()))
            self.assertEqual(s["recovered"], 44)
            self.assertEqual(s["regressed"] + s["after"]["misses"], 0)

    def test_other_service(self):
        extra = self.read("type-trial")
        self.assertEqual(extra["issues"], {})
        self.assertEqual(len(extra["frames"]), 24)
        self.check_group(list(extra["frames"].values()), extra["cutoffs"]["0.25"])
        for r in extra["cutoffs"].values():
            self.assertEqual(r["n"], 527)
            self.assertEqual(r["low"], [])
            self.assertGreaterEqual(r["minimum"], 4.5)
            self.assertIn(r["worst"][0], extra["frames"])

    @unittest.skipUnless(libraries, "Needs Pillow and NumPy")
    def test_matched_pair(self):
        data = hud.analyze(ROOT / "docs/teahouse/ink/labels.json")
        self.assertEqual((data["measurements"], data["flagged"]), (62, 1))
        source = self.read("lettering")["frames"]["live-320-order-normal"]
        for key, labels in data["frames"].items():
            words = next(
                q for title, q in labels.items() if "Choose one garnish" in title
            )
            self.assertAlmostEqual(
                words["minimum"], source["low"][0][3 if key == "before" else 4], 5
            )
            self.assertEqual(
                source[key]["pixels"], sum(item["pixels"] for item in labels.values())
            )
            self.assertEqual(
                source[key]["below"], sum(item["below"] for item in labels.values())
            )
