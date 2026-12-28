"""Audit the command results, the compact web table and the paired keys."""

import gzip
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import edge_score as edge


class Commands(unittest.TestCase):
    def setUp(self):
        self.blob = gzip.decompress(edge.DATA.read_bytes())
        self.data = edge.load(self.blob)

    def test_pairing(self):
        score = edge.score(self.data)
        self.assertEqual(score["new"]["never_eligible"], 13)
        self.assertEqual(score["new"]["policies"]["current"]["contradictions"], 82)
        self.assertEqual(score["early"]["policies"]["current"]["contradictions"], 33)
        self.assertEqual(score["pause"]["unrequested_after"], 0)

    def test_exhibit(self):
        doc = json.loads(edge.exhibit(self.data))
        self.assertEqual(len(doc["rows"]), 288)
        self.assertEqual(len({tuple(row[:3]) for row in doc["rows"]}), 288)
        for n, j, d, eligible, now, wait, old, late in doc["rows"]:
            self.assertIn(n, [0, 1, 2])
            if eligible is None:
                self.assertIsNone(now)
                self.assertIsNone(wait)
            if wait is not None:
                self.assertLessEqual(wait - d, 11)
                self.assertIsNone(late)
            else:
                self.assertEqual(late, d + 12)
            if old is not None:
                self.assertEqual(old, d)

    def test_changed_event_fails(self):
        self.data["game"][(0, "early", 51, 101)][1] = 103
        with self.assertRaises(AssertionError):
            edge.score(self.data)

    def test_cannot_lose_or_repeat_a_row(self):
        rows = self.blob.splitlines(keepends=True)
        for bad in (rows[1:], rows + [rows[0]]):
            with self.assertRaises(AssertionError):
                edge.load(b"".join(bad))
