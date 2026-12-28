"""Check sign, direction, movement and obstacle statistics in the recorded game."""

import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import guide_score as guide
import bearing_score as bearing
import guide_figure


class Waypoint(unittest.TestCase):
    def test_game_module_matches_skill(self):
        root = guide.HERE.parents[1]
        for name in ("waypoint.gd", "bearing.gd"):
            self.assertEqual(
                (root / "examples/harbor/src" / name).read_bytes(),
                (root / "skills/realism-lab/scripts" / name).read_bytes(),
            )

    def test_layout(self):
        book = json.loads((guide.HERE / "guide-summary.json").read_bytes())
        for key, n, overlap, links in [
            ("initial", 17280, 793, 942),
            ("held", 34560, 1575, 1691),
        ]:
            records = guide.records(guide.HERE / f"guide-{key}.jsonl.gz")
            measured = guide.score(records, key == "held")
            self.assertEqual(measured, book[key])
            self.assertTrue(all(g["accept"] for g in measured.values()))
            a, b = measured["all"]["old"], measured["all"]["new"]
            self.assertEqual(
                [a["eligible"], a["outer"], a["blocked"]], [n, overlap, links]
            )
            self.assertEqual((b["outer"], b["blocked"], b["hidden"]), (0, 0, 0))
            self.assertFalse(guide.decide(a, {**b, "outer": 1}))
            self.assertFalse(guide.decide(a, {**b, "hidden": n // 100 + 1}))
            self.assertFalse(guide.decide(a, {**b, "p95": a["p95"] + 0.06}))

    def test_projection(self):
        book = json.loads((guide.HERE / "bearing-summary.json").read_bytes())
        for k, errors, hops in [("revisit", 168, 656), ("reverse", 306, 295)]:
            measured = bearing.verify(
                guide.records(guide.HERE / f"bearing-{k}.jsonl.gz"), k == "reverse"
            )
            self.assertEqual(json.loads(json.dumps(measured)), book[k])
            self.assertTrue(measured["accept"])
            self.assertEqual(measured["direction"]["old_wrong_in_band"], errors)
            self.assertEqual(measured["direction"]["new_errors"], 0)
            self.assertEqual(measured["new"]["hops"], hops)
            self.assertEqual(measured["new"]["outer"] + measured["new"]["blocked"], 0)
        self.assertEqual(guide_figure.chart(), (guide.HERE / "guide.svg").read_bytes())
        self.assertEqual(bearing.expected(1280, 720, 0, 0, 0, 55), [640, 678, 1])
        for depth in [-0.3, 0, 0.03]:
            self.assertGreater(bearing.expected(1280, 720, 1, 0, depth, 55)[0], 640)

    def test_live_check(self):
        data = json.loads((guide.HERE / "guide-browser.json").read_bytes())
        self.assertEqual(len(data), 12)
        self.assertEqual(max(row["aim"] for row in data), 5.15632)
        self.assertEqual(max(row["largest"] for row in data), 9.01837)
        for row in data:
            actor = -1 if row["step"] in (1, 80) else -2
            del row["blocks"][actor]
            self.assertFalse(any(row["blocks"]))

    def test_clearance(self):
        box = [[125, 224, 200, 335]]
        self.assertFalse(guide.blocked((99, 198), (102, 235), box))
        self.assertTrue(guide.blocked((90, 290), (130, 290), box))
        self.assertTrue(guide.blocked((130, 290), (130, 290), box))
        self.assertFalse(guide.bad_box([86, 254], (700, 700), box, 39))
        self.assertTrue(guide.bad_box([87, 254], (700, 700), box, 39))
