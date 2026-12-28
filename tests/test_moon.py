"""Independent checks for missing cells and changes that should change a decision."""

from copy import deepcopy
from importlib import import_module
import gzip
import json
from pathlib import Path
import sys
import unittest

HERE = Path(__file__).resolve().parents[1] / "studies" / "moon"
sys.path.insert(0, str(HERE))
actor_score = import_module("actor_score")
bake_score = import_module("bake_score")
keys_score = import_module("keys_score")
limit_score = import_module("limit_score")
corner_score = import_module("corner_score")
exit_score = import_module("exit_score")
plane_score = import_module("plane_score")
stride_score = import_module("stride_score")
tripod_score = import_module("tripod_score")
wall_score = import_module("wall_score")

sys.path.pop(0)


def take(name):
    return json.loads(gzip.decompress((HERE / f"{name}-runs.json.gz").read_bytes()))


class Locomotion(unittest.TestCase):
    def test_duplicate_hiding_missing_route(self):
        original = tripod_score.load()
        original[-1] = original[0].copy()
        with self.assertRaises(AssertionError):
            tripod_score.pair(original)

    def test_physics_ticks_are_not_seconds(self):
        windows = stride_score.load()
        windows[0]["window"] += 1
        with self.assertRaises(AssertionError):
            stride_score.score(windows)

    def test_overshoot_includes_the_input_phase(self):
        rows = take("wall")["lines"]
        next(r for r in rows if r["brake"] == 0 and r["age"] == 0.75)["mm"] = 0
        with self.assertRaises(AssertionError):
            wall_score.line(rows)

    def test_ankle_must_not_move_the_root(self):
        data = take("corner")
        data["rows"][0]["wall"] += 1
        with self.assertRaises(AssertionError):
            corner_score.score(data)

    def test_tangent_projections(self):
        from math import sqrt

        for angle, heading, expected in (
            (15, 15, (0, 0.25881904510252074)),
            (15, 90, (0, 1)),
            (45, 180, (-0.5, 0.5)),
            (45, 315, (0, 0)),
            (60, 135, (-sqrt(0.5), sqrt(0.5))),
        ):
            x, z = plane_score.boundary(angle, heading, 1)
            self.assertAlmostEqual(x, expected[0])
            self.assertAlmostEqual(z, expected[1])

    def test_release_from_a_single_corner(self):
        raw = take("exit")
        sample = next(r for r in raw["lone"] if r["method"] == "combined")
        sample["kept"] = [0, 0]
        self.assertEqual(exit_score.evaluate(raw)[-1]["off"], 1)
        sample["travel"] = 0
        with self.assertRaises(AssertionError):
            exit_score.evaluate(raw)

    def test_between_keys(self):
        data = take("bake")
        good = next(r for r in data["clips"] if r["layout"] == "Chain" and r["rate"] == 120)
        self.assertTrue(bake_score.evaluate(good)["passed"])
        good["rows"][3][2][2] = 100001
        changed = bake_score.evaluate(good)
        self.assertFalse(changed["passed"])
        self.assertEqual(changed["splits"]["between"]["above"][2], 1)
        self.assertEqual(changed["splits"]["key"]["above"][2], 0)

    def test_clip_budgets(self):
        data = take("keys")
        data["results"][1]["budget"] += 1
        with self.assertRaises(AssertionError):
            keys_score.score(data)

    def test_wall_replay_is_reused(self):
        earlier = take("keys")
        current = take("limit")
        known = {
            (r["seed"], r["rule"]): r
            for r in earlier["results"]
            if r["rule"] == "Full" or (r["rule"] == "Angle" and r["amount"] == 80)
        }
        for r in current["results"]:
            key = r["seed"], r["rule"]
            if key in known:
                self.assertEqual(known.pop(key), r)
        self.assertFalse(known)
        current["results"].pop()
        with self.assertRaises(AssertionError):
            limit_score.score(current)

    def test_six_legs_reject_failure_in_one_sample(self):
        raw = take("actor")
        baseline = actor_score.score(raw)
        self.assertTrue(baseline["groups"][5]["passed"])
        for field, limit in [
            ("bad", 1),
            ("failed", 1),
            ("reach", 0.25),
            ("limb", 0.101),
            ("shoe", 0.101),
        ]:
            data = deepcopy(raw)
            row = next(
                r for r in data["rows"] if r["seed"] == 769 and r["cadence"] == 15 and r["tuck"]
            )
            row[field] = limit
            out = actor_score.score(data)
            self.assertFalse(out["groups"][5]["passed"])
            self.assertEqual(baseline["groups"][1], out["groups"][1])
        raw["rows"].pop()
        with self.assertRaises(AssertionError):
            actor_score.score(raw)


if __name__ == "__main__":
    unittest.main()
