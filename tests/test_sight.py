"""Check public visibility examples and the optional local surface sampler."""

import hashlib
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
WATCH = ROOT / "studies/watch"
MEDIA = ROOT / "docs/media/watch"
SCRIPTS = ROOT / "skills/realism-lab/scripts"
sys.path.insert(0, str(SCRIPTS))
try:
    import numpy as np
except ImportError:
    np = None
if np is not None:
    import sight


def read(name):
    return json.loads((WATCH / (name + ".json")).read_bytes())


class SightRecords(unittest.TestCase):
    def test_spatial_tradeoffs(self):
        views = read("sight")
        s = views["comparison"]["test"]
        self.assertEqual((s["better"], s["worse"], s["ties"]), (349, 35, 0))
        self.assertEqual(views["scores"]["test"]["Bank"]["frames"], 92160)
        self.assertAlmostEqual(views["scores"]["test"]["Bank"]["maximum"], 0.671153378)
        series = read("orbit")["groups"]
        self.assertEqual(series["sweep"]["count"], 18432)
        self.assertEqual(
            [series["sweep"][m]["zero"] for m in ("Bank", "Spread")], [99, 2]
        )
        self.assertEqual(
            [series["orbit"][m]["flips"] for m in ("Bank", "Spread")], [588, 698]
        )
        self.assertEqual(series["orbit"]["true_flips"], 34)

    def test_meter_tradeoffs(self):
        clocks = read("notice")["all"]
        for row in clocks.values():
            self.assertEqual(row["trials"], 66240)
            self.assertEqual(
                row["detected"] + row["lost"] - row["extra_alert"], row["desired"]
            )
            self.assertEqual(
                row["early"] + row["late"] + row["exact"] + row["lost"], row["desired"]
            )
        self.assertEqual([clocks[p]["zero"] for p in ("Hold", "Confirm")], [7053, 0])
        self.assertEqual([clocks[p]["lost"] for p in ("Hold", "Confirm")], [856, 3782])
        events = read("refresh")
        edge = events["unique_timing"]
        self.assertEqual(edge["0"]["trials"], 920)
        self.assertEqual(edge["0"]["desired"], edge["0"]["exact"])
        self.assertEqual(edge["0"]["extra_alert"], 0)
        self.assertEqual(edge["1"]["lost"], 41)
        partial = events["geometry"]["0"]
        self.assertEqual((partial["recovered"], partial["regressed"]), (448, 629))

    def test_browser_inputs(self):
        self.assertEqual(
            (MEDIA / "exposure.js").read_bytes(),
            (SCRIPTS / "exposure.mjs").read_bytes(),
        )
        data = json.loads((MEDIA / "lab.json").read_bytes())
        self.assertEqual(len(data["cards"]), 3)
        self.assertEqual(len(data["sets"]), 6)
        for record, card in zip(read("portraits"), data["cards"], strict=True):
            self.assertEqual(record["name"], card["name"])
            self.assertEqual(
                hashlib.sha256((MEDIA / card["file"]).read_bytes()).hexdigest(),
                record["digest"],
            )
            common, union = record["overlap"]
            self.assertGreater(common / union, 0.99)
            self.assertEqual(list(map(len, card["ray"])), [1, 9, 9, 9])
        for track in data["sets"]:
            self.assertEqual(len(track["x"]), 240)
            self.assertEqual(list(map(len, track["actors"])), [240] * 4)


@unittest.skipIf(np is None, "Install NumPy to exercise the optional sampler")
class SurfaceSampler(unittest.TestCase):
    def test_sparse_bands_have_unique_real_points(self):
        row, col = np.indices((10, 13))
        mask = (row + 3 * col) % 4 == 0
        local = np.stack([col, row, row - col], axis=-1).astype(float)
        local[~mask] = np.nan
        result = sight.samples(mask, local)
        self.assertEqual(sight.samples(mask.astype(float), local), result)
        self.assertEqual(len({tuple(c["pixel"]) for c in result}), 9)
        self.assertEqual(sum(c["pixels"] for c in result), int(mask.sum()))
        sizes = [c["pixels"] for c in result]
        self.assertLessEqual(max(sizes) - min(sizes), 1)
        for c in result:
            x, y = c["pixel"]
            self.assertTrue(mask[y, x])
            self.assertEqual(c["point"], local[y, x].tolist())

    def test_stable_tie_and_full_mask(self):
        mask = np.ones((4, 4), dtype=int)
        local = np.zeros((4, 4, 3))
        self.assertEqual(sight.samples(mask, local, 1)[0]["pixel"], [1, 1])
        self.assertEqual(len(sight.samples(mask, local, 4)), 16)

    def test_reject_unsound_inputs(self):
        mask = np.ones((3, 3))
        local = np.ones((3, 3, 3))
        for side in [0, 1.5, True, 4, 65]:
            with self.assertRaises(ValueError):
                sight.samples(mask, local, side)
        for invalid in [mask * 0, mask * 2, mask.astype(str), mask[:, 0]]:
            with self.assertRaises(ValueError):
                sight.samples(invalid, local)
        for invalid in [
            local[..., :2],
            local * np.nan,
            local * np.inf,
            local.astype(str),
        ]:
            with self.assertRaises(ValueError):
                sight.samples(mask, invalid)
