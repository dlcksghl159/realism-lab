"""Damage timing and response-only guard decisions. See studies/impact."""

from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/impact"))
from windows import truth, make, SCHEDULES
from window_score import score, read, METHODS, verify_probes
import tie_score


class Windows(unittest.TestCase):
    def test_discontinuous_entry(self):
        row = [1, 17, 16, [
            ["body", 4, 1, [6, 11], [[1, 3], [8, 18]]],
            ["body", 4, 0, [10, 20], [[1, 20]]],
            ["parry", 4, 0, [10, 18], [[10, 18]]],
            ["body", 5, 0, [6, 11], [[1, 8]]],
            ["wall", 0, 0, [4, 20], [[16, 24]]],
        ]]
        self.assertEqual(truth(row), [[6, 2, 5, 0], [8, 2, 4, 1]])
        row[2] = 17
        self.assertEqual(truth(row)[-1], [16, 0, 0, 0])

    def test_order_at_one_tick(self):
        row = [10, 15, 15, [[k, i, j, [12, 18], [[0, 20]]] for k, i, j in (
            ("body", 4, 1), ("body", 4, 0), ("parry", 4, 2), ("wall", 6, 1)
        )]]
        self.assertEqual(truth(row), [[12, 0, 6, 1]])
        row[3].pop()
        self.assertEqual(truth(row), [[12, 1, 4, 2]])
        row[3].pop()
        self.assertEqual(truth(row), [[12, 2, 4, 0]])
        row[2] = 12
        self.assertEqual(truth(row), [])

    def test_recipe_reproducible(self):
        self.assertEqual(list(make(n=3)), read("window-cases")[:3])
        a = next(make())
        self.assertEqual(truth(a), read("window-truth")[0])
        a[-1].reverse()
        self.assertEqual(truth(a), read("window-truth")[0])

    def test_reversed_disagreement_is_counted(self):
        row = [[7, 2, 3, 0]]
        runs = [[[[row, row] for _ in METHODS] for _ in SCHEDULES]]
        runs[0][0][-1][1] = []
        out = score([row], runs, 1)["totals"]["strike"]
        self.assertEqual((out["reversal"], out["reverse_trace"], out["trace"]), (1, 1, 0))
        runs[0][0][-1][1] = [[7, 3, 3, 0]]
        with self.assertRaises(ValueError):
            score([row], runs, 1)

    def test_rejects_duplicate_and_wrong_contact(self):
        rows = read("parry-runs")
        rows[2] = rows[1]
        with self.assertRaises(ValueError):
            verify_probes(rows)
        obj = read("tie-runs")
        obj["out"][0][1] += 0.01
        with self.assertRaises(ValueError):
            tie_score.score(obj)
