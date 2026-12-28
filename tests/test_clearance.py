"""Portable regression checks for the sampling contract and recorded Blender observations."""

import gzip
import json
from pathlib import Path
import runpy
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
HERE = ROOT / "studies/moon"
sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
import clearance as c  # noqa: E402


class Check(unittest.TestCase):
    def test_grid(self):
        t = c.sample_times(0, 60, 241)
        self.assertEqual(t, [k / 4 for k in range(241)])
        for args in [(1, 0, 2), (0, 0, 3), (-1, float("inf"), 3), (1, 2, 1), (0, 1, 100001)]:
            with self.assertRaises(ValueError):
                c.sample_times(*args)

    def test_coverage(self):
        names = ["collar", "head", "shackle", "screw", "chain"]
        pairs = [
            dict(label="clear", a=["head"], b=["chain", "shackle"]),
            dict(label="held", a=["head"], b=["collar"]),
        ]
        r = c.coverage(c.checked_pairs(pairs, names), names)
        self.assertEqual(r["outside_selection"], ["screw"])
        self.assertEqual(
            r["tested"], [("chain", "head"), ("collar", "head"), ("head", "shackle")]
        )
        self.assertEqual(len(r["unpaired_within_selection"]), 3)
        self.assertIn(("collar", "shackle"), r["unpaired_within_selection"])
        for bad in (
            [],
            pairs + pairs,
            [{**pairs[0], "b": ["missing"]}],
            [{**pairs[0], "b": ["head"]}],
            [{**pairs[0], "b": ["chain", "chain"]}],
            [{**pairs[0], "b": "chain"}],
        ):
            with self.assertRaises(ValueError):
                c.checked_pairs(bad, names)

    def test_catch_a_missing_action(self):
        audit = runpy.run_path(str(HERE / "import_score.py"))["score"]
        raw = json.loads(gzip.decompress((HERE / "imported.json.gz").read_bytes()))
        self.assertEqual(len(audit(raw)), 9)
        m = raw["runs"][1]["markers"][-1]
        m["pivot"][1] -= 7.2
        with self.assertRaises(AssertionError):
            audit(raw)

    def test_probe_and_seat_are_separate(self):
        audit = runpy.run_path(str(HERE / "import_score.py"))["score"]
        raw = json.loads(gzip.decompress((HERE / "imported.json.gz").read_bytes()))
        raw["runs"][2]["samples"][17]["hits"].pop("postL")
        with self.assertRaises(AssertionError):
            audit(raw)
