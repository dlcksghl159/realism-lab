"""Independent geometric cases, limits and changed measurements for swing studies."""

from pathlib import Path
import unittest
import sys
import json

HERE = Path(__file__).resolve().parents[1] / "studies/impact"
sys.path.insert(0, str(HERE))
import arc_score
import crowd_score
from space_score import assess, compare_work, witnesses
from swing_cases import distance, load, reference


class Impact(unittest.TestCase):
    def test_tangent_and_band(self):
        for d in (139, 1141):
            self.assertEqual(arc_score.entry_ns(100, 35, 0, d, 0), 50_000_000)
        for d in (138.99, 1141.01):
            self.assertIsNone(arc_score.entry_ns(100, 35, 0, d, 0))
        self.assertEqual(arc_score.entry_ns(100, 35, 0, 500, -68), 0)
        self.assertIsNone(arc_score.entry_ns(100, 35, 232, 500, 0))

    def test_bad_intervals(self):
        row = [-1, -1, -1, -1, 10, 11, 0, 9, 8, 56, 56, 14]
        self.assertEqual(arc_score.check_row(row, 20)[-1], 11)
        for col, x in [(0, -2), (5, 4), (4, -1), (5, 22), (6, 16), (9, 0), (9, 2.5)]:
            changed = row.copy()
            changed[col] = x
            with self.assertRaises(ValueError):
                arc_score.check_row(changed, 20)
        with self.assertRaises(ValueError):
            arc_score.compute([])

    def test_segment_edges(self):
        p = (0, 0, 0)
        self.assertEqual(distance(p, p, (1, 2, 2), (1, 2, 2)), 3)
        self.assertEqual(distance(p, (2, 0, 0), (0.5, 0, 0), (1.5, 0, 0)), 0)
        self.assertAlmostEqual(distance((1, -2, 1), (1, 2, 1), p, (2, 0, 0)), 1)
        self.assertEqual(distance((1, 1, 1), (1, 2, 1), (1, 5, 1), (1, 4, 1)), 2)

    def test_linear_entry(self):
        p = [0, 0, 0]
        row = dict(
            hub=p,
            move=[1, 0, 0],
            axis=[0, 1, 0],
            turn=0,
            blade=dict(a=p, b=p, radius=0.1),
            target=dict(a=[1, 0, 0], b=[1, 0, 0], move=[-1, 0, 0], radius=0.1),
        )
        state, lo, hi, _ = reference(row)
        self.assertEqual(state, "hit")
        self.assertLessEqual(lo, 0.4)
        self.assertGreaterEqual(hi, 0.4)
        self.assertLess(hi - lo, 1e-7)

    def test_witness_followup(self):
        ref = load(HERE / "fresh-truth.json.gz")[320]
        case = load(HERE / "fresh-cases.json.gz")[320]
        self.assertEqual(ref[0], "uncertain")
        answer, notes = witnesses([case], [ref])
        self.assertEqual(len(notes), 1)
        self.assertLess(notes[0]["gap_nm"], 0)
        self.assertEqual(answer[0][0], "hit")
        with self.assertRaises(ValueError):
            witnesses([case], [["uncertain", 0, 1e-9, 10]])

    def test_contact_and_time_separate(self):
        expected = [["hit", 0.53, 0.53], ["clear", None, None], ["hit", 0.2, 0.2]]
        results = [
            ["hit", 0.55, 0.55, 10, True, None],
            ["hit", 0.1, 0.1, 5, True, None],
            ["uncertain", 0.1, 1, 12, False, "budget"],
        ]
        r = assess(expected, results)
        self.assertEqual((r["disjoint"], r["timing"], r["false_hit"], r["uncertain"]), (1, 1, 1, 1))
        before = [[None, None, None, x] for x in (11, 21, 31)]
        after = [[None, None, None, x] for x in (10, 22, 30)]
        self.assertEqual(compare_work(before, after), dict(fewer=2, more=1, saved=1))

    def test_initial_range_filter_drops_real_contacts(self):
        data = json.loads((HERE / "crowd.json").read_bytes())
        for key, count, missing in [("tight", 386, 49), ("open", 35, 10)]:
            block = data[key]["128"]
            self.assertEqual(block["all"]["hit"], count)
            self.assertEqual(block["start"]["miss"], missing)
            self.assertEqual(block["four"]["miss"], 0)
            self.assertLess(block["four"]["kept"], block["all"]["kept"])

    def test_invalid_filter_log(self):
        truth = load(HERE / "crowd-truth.json.gz")
        data = load(HERE / "crowd-runs.json.gz")
        data["rows"][3][1][-1][-1][0][0].remove(0)
        with self.assertRaises(ValueError):
            crowd_score.score(truth, data)
