"""Planar reflection counts from full per-pixel maps with no renderer dependency."""

from copy import deepcopy
from hashlib import sha256
from pathlib import Path
import gzip
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import water


class Water(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = list(water.counts())
        cls.stats = water.aggregate(cls.rows)

    def test_identity(self):
        raw = gzip.decompress((water.HERE / "water.bin.gz").read_bytes())
        self.assertEqual(
            sha256(raw).hexdigest(),
            "9cbc4325d25ba4745091cf9c2ce3c5af602f83df063966874cc0fd87334abcde",
        )
        self.assertEqual(len(self.rows), 55)
        self.assertEqual(
            water.csv_bytes(self.rows), (water.HERE / "water.csv").read_bytes()
        )

    def test_groups(self):
        for k, red, green, hits, revealed in [
            ("photos", 1577, 176982, 6, 905),
            ("logical", 1984, 543417, 12, 1596),
            ("larger", 549, 544754, 12, 380),
            ("physical", 165, 545729, 11, 38),
            ("scaled", 2040, 543329, 12, 1628),
        ]:
            data = self.stats[k]
            self.assertEqual(
                (data["red"], data["green"], data["hits"], data["red_to_green"]),
                (red, green, hits, revealed),
            )
        for row in self.rows:
            for k in ("off", "lost", "black_to_green", "red_after"):
                self.assertEqual(row[k], 0)
            self.assertEqual(row["green_after"], row["green"] + row["red_to_green"])

    def test_rules(self):
        self.assertTrue(water.selected(self.stats))
        for k, n in (("hits", 2), ("off", 1), ("red_after", 1), ("lost", 55)):
            trial = deepcopy(self.stats)
            trial["physical"][k] = n
            self.assertFalse(water.selected(trial))
