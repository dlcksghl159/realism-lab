"""Regression tests for the two geometry decisions on Farwater conifers."""

import gzip
from hashlib import sha256
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/docks"))
import bend_score as bend
import canopy_score as layers
import cards


class Crowns(unittest.TestCase):
    def test_mask_storage(self):
        self.assertEqual(cards.shapes(), 8)
        masks = gzip.decompress((cards.HERE / "cards.u32.gz").read_bytes())
        self.assertEqual(
            sha256(masks).hexdigest(),
            "32f639216284f4a39a3ca26c289885a875093f56475e9c91682a5fa2991ffbb3",
        )
        self.assertEqual(cards.bent(masks), 308)

    def test_pose_ids_and_cuts(self):
        rows = layers.samples()
        for row in rows:
            self.assertEqual(row["outer"], 0)
            self.assertEqual(row["previous"] == 0, abs(row["angle"]) <= 1)
        for (tree, angle, size, method), r in bend.read().items():
            self.assertIn(angle, cards.FRESH)
            self.assertEqual(
                r["previous_angle"],
                angle - (4 if angle > 0 else -4) if abs(angle) > 7 else 0,
            )
            self.assertEqual(r["change"] < 0, abs(angle) <= 7)
            if angle == 0 and method not in ("warpcut", "cut"):
                self.assertEqual(r["loss"], 0)
            if angle == 0 and method in ("cut", "warpcut"):
                self.assertGreater(r["loss"], 0)

    def test_three_planes(self):
        frames = layers.samples()
        self.assertFalse(layers.keep(frames))
        for size, density, count in [(176, 2, 36), (88, 2, 20), (88, 4, 21)]:
            r = layers.summary(frames, "main", size, density)
            self.assertEqual(r["shape"]["wins"], 48)
            self.assertGreater(r["shape"]["gain"], 0.15)
            self.assertLess(r["motion"]["gain"], 0)
            self.assertEqual(r["motion"]["losses"], count)
            self.assertEqual(r["reversals"], count)
        self.assertGreater(layers.summary(frames, "main", 44)["motion"]["gain"], 0.15)

    def test_holdout(self):
        data = bend.read()
        self.assertFalse(bend.selected(data))
        for size, n in [(88, 60), (176, 58)]:
            geom, linear, hard = [
                bend.result(data, size, *pair) for pair in bend.PAIRS[1:]
            ]
            for test in (geom, linear, hard):
                self.assertEqual(test["shape"]["wins"], 120)
                self.assertEqual(test["motion"]["pairs"], 96)
            self.assertGreater(geom["shape"]["gain"], 0.15)
            self.assertGreater(geom["motion"]["gain"], 0)
            self.assertGreater(linear["motion"]["gain"], 0)
            self.assertLess(hard["motion"]["gain"], 0)
            self.assertEqual(hard["motion"]["losses"], n)
            self.assertLess(hard["motion"]["peak_layers"], hard["motion"]["peak_flat"])
