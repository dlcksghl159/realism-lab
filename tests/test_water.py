"""Planar reflection counts from full per-pixel maps with no renderer dependency."""

from copy import deepcopy
from hashlib import sha256
from pathlib import Path
import gzip
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import water
import water_figure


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

    def test_masks(self):
        raw = gzip.decompress((water.HERE / "water.bin.gz").read_bytes())
        pitch = 540 * 120
        self.assertEqual(len(raw), 330 * pitch)
        for k, row in enumerate(self.rows):
            i = 6 * k
            wet, dry, cut, seen, off_a, off_b = [
                raw[a * pitch : (a + 1) * pitch] for a in range(i, i + 6)
            ]
            self.assertEqual(cut + off_a + off_b, bytes(3 * pitch))
            self.assertFalse(
                any(
                    (w & d) or (d & ~v) or (v & ~(d | w))
                    for w, d, v in zip(wet, dry, seen)
                )
            )
            self.assertEqual(sum(map(int.bit_count, wet)), row["red"])
            self.assertEqual(
                sum(map(int.bit_count, seen)) - sum(map(int.bit_count, dry)),
                row["red_to_green"],
            )

    def test_figure(self):
        svg = water_figure.figure()
        self.assertEqual(svg, (water.HERE / "water.svg").read_bytes())
        self.assertIn(b"364 submerged", svg)
        self.assertIn(b"1,498 above", svg)
        self.assertEqual(water_figure.path(3, 957, 539, 3, 1, 4), ("M4 0h8v4h-8Z", 2))

    def test_rules(self):
        self.assertTrue(water.selected(self.stats))
        for k, n in (("hits", 2), ("off", 1), ("red_after", 1), ("lost", 55)):
            trial = deepcopy(self.stats)
            trial["physical"][k] = n
            self.assertFalse(water.selected(trial))
