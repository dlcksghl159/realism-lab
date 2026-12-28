"""Verify the held-out skyline decision from the measurements and the shipped mesh."""

from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import horizon as h
import groundcheck


class Ridge(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = h.load()
        cls.scores = h.measure(cls.data)

    def test_payload(self):
        self.assertEqual(
            sha256((h.HERE / "ridge.npz").read_bytes()).hexdigest(),
            "caf4884fd12b0795236ddf8f017225cb5ac29c42b113ff7e0ade652a6d05172d",
        )
        h.check(self.scores, json.loads((h.HERE / "ridge.json").read_bytes()))
        self.assertEqual(
            self.data["views"],
            (
                (0, 3, 0),
                (-12, 5, -24),
                (-12, 5, 24),
                (12, 5, -24),
                (12, 5, 24),
                (14, 13, -18),
                (-16, 2, 9),
            ),
        )
        self.assertEqual(h.report([0, 0, -5, 2]), [1, 5, 5, -0.75])

    def test_pick(self):
        self.assertEqual(h.select(self.scores), "crest")
        c = self.scores["crest"]
        self.assertEqual([c[k] for k in ("wins", "ties", "losses")], [21340, 789, 2447])
        self.assertGreater(c["surface"][1], self.scores["log"]["surface"][1] * 1.4)
        for array in ("surface", "view_p95", "held"):
            altered = deepcopy(self.scores)
            altered["crest"][array][1] = 100
            self.assertEqual(h.select(altered), "log")

    def test_regressions(self):
        e = []
        for j in range(1, 7):
            x, y, r = (self.data[k][j] for k in ("log", "crest", "reference"))
            e.extend(
                abs(c - v) - abs(log - v) for log, c, v in zip(x, y, r, strict=True)
            )
        self.assertEqual((sum(x > 1 for x in e), sum(x > 2 for x in e)), (294, 34))
        self.assertAlmostEqual(max(e), 3.28380784)
        self.assertAlmostEqual(min(e), -34.96797959)
        sharper = self.data["finer"][0]
        self.assertLess(h.report(h.compare(self.data["crest"][0], sharper))[1], 1.58)
        self.assertGreater(h.report(h.compare(self.data["log"][0], sharper))[1], 10.7)

    def test_glb(self):
        self.assertLess(h.verify(self.data)[2], 0.00006)
        a, b, c = ((0, 1, 0), (1, 2, 0), (0, 3, -1))
        self.assertEqual(groundcheck.hit(0.5, -0.25, a, b, c), 2.0)
        self.assertIsNone(groundcheck.hit(0.75, -0.75, a, b, c))
