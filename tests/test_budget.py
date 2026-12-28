"""Verify the WebGL queries, ordering, null comparison and paired decision."""

from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import budget_score as bench
import span_score as span


class Budget(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original = bench.load()
        cls.trimmed = span.load()

    def test_files(self):
        for data, expected in [
            (
                "budget",
                "faf400c03a4db3dc6d7d06ac072011b3b59700f387adfdb009e8700eb6fe6086",
            ),
            (
                "span",
                "bdb941b2c5f41f139f85245fdd3be10a33889bc59912ba99d0a89f298a64b990",
            ),
        ]:
            self.assertEqual(
                sha256((bench.HERE / (data + ".json.gz")).read_bytes()).hexdigest(),
                expected,
            )
        self.assertEqual(
            bench.encode(bench.compute(self.original)),
            (bench.HERE / "budget-summary.json").read_bytes(),
        )
        book = span.verify(self.trimmed, self.original)
        self.assertEqual(
            bench.encode(book), (bench.HERE / "span-summary.json").read_bytes()
        )
        self.assertTrue(all(not item["offer_horizon"] for item in book.values()))
        hd = book["1920x1080"]["paired"]["mirror"]
        self.assertEqual([hd[k] for k in ["positive", "zero", "negative"]], [31, 1, 10])
        self.assertAlmostEqual(hd["median"], 0.069, 3)

    def test_rejections(self):
        for change in ("duplicate", "empty", "drop", "camera", "size", "order"):
            trial = deepcopy(self.original)
            group = trial[2]
            if change == "duplicate":
                group["samples"][1][0] = 0
            if change == "empty":
                group["samples"][9][1] = 0
            if change == "drop":
                group["samples"].pop(1)
            if change == "camera":
                group["rows"][6][9] += 0.1
            if change == "size":
                group["rows"][5][7] += 1
            if change == "order":
                group["rows"][3][6] = 0
            with self.assertRaises(AssertionError):
                bench.inspect(trial)

    def test_boundaries(self):
        self.assertTrue(bench.eligible({"positive": 32, "median": 0.5}))
        self.assertFalse(bench.eligible({"positive": 31, "median": 0.55}))
        self.assertFalse(bench.eligible({"positive": 42, "median": 0.49999}))
        self.assertEqual(bench.rank95(list(range(1, 101))), 95)
        original = json.loads((bench.HERE / "budget-summary.json").read_bytes())
        self.assertEqual(
            original["1280x720"]["logical"], original["1280x720"]["physical"]
        )
        self.assertEqual(bench.contrast([20, 17, 15, 14, 22, 19]), (5, 3, 1, 2, -2, 1))

    def test_independent(self):
        # Independent median pairing using named cells instead of the scoring code.
        for name, trials in (("budget", self.original), ("span", self.trimmed)):
            book = json.loads((bench.HERE / (name + "-summary.json")).read_bytes())
            cells = {}
            for trial in trials:
                for j, row in enumerate(trial["rows"]):
                    data = trial["samples"][24 * j : 24 * j + 24]
                    ordered = sorted(v[2] for v in data)
                    pair = trial["index"], trial["session"], row[0], row[4]
                    cells.setdefault(pair, {})[row[6]] = ordered[11] + ordered[12]
            self.assertEqual(len(cells), 168)
            for size, tag in enumerate(book):
                change = sorted(v[0] - v[2] for k, v in cells.items() if k[0] == size)
                self.assertEqual(len(change), 42)
                score = book[tag]["paired"]["mirror"]
                self.assertEqual((change[20] + change[21]) / 4e6, score["median"])
                self.assertEqual(sum(x > 0 for x in change), score["positive"])
