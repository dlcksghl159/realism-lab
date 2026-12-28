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
menus_score = import_module("menus_score")
messages_score = import_module("messages_score")
pulse_score = import_module("pulse_score")
timing_score = import_module("timing_score")
pace_score = import_module("pace_score")
start_score = import_module("start_score")

sys.path.pop(0)


def take(name):
    return json.loads(gzip.decompress((HERE / f"{name}-runs.json.gz").read_bytes()))


class Start(unittest.TestCase):
    def test_a_hidden_tab_is_not_a_slow_frame(self):
        trace = take("pace")
        trace["rows"][3]["hidden"] = True
        with self.assertRaises(AssertionError):
            pace_score.score(trace)

    def test_clock_runs_during_a_long_gap(self):
        trace = take("pace")
        trace["rows"][0]["rows"][1][2] = 121
        with self.assertRaises(AssertionError):
            pace_score.score(trace)

    def test_missing_title_callback(self):
        row = take("start")["rows"][-1]
        row["log"] = row["log"][:2]
        with self.assertRaises(AssertionError):
            start_score.observation(row)

    def test_resumed_timer_uses_a_stale_origin(self):
        trace = take("start")
        trace["stamps"][-1]["deltas"][1] += 9
        with self.assertRaises(AssertionError):
            start_score.score(trace)


class Distraction(unittest.TestCase):
    def test_swapped_source_with_same_timestamp(self):
        data = take("timing")
        row = data["rows"][1]
        row["wait"]["from"] = row["later"]["from"]
        with self.assertRaises(AssertionError):
            timing_score.score(data)

    def test_censored_rings(self):
        run = next(
            r["later"]
            for r in take("timing")["rows"]
            if r["later"]["end"] <= 270 and "check" not in r["later"]
        )
        self.assertFalse(run["rings"])
        run["rings"] = [[270, 1]]
        with self.assertRaises(AssertionError):
            timing_score.verify(run, "west", 90, False)


class Menus(unittest.TestCase):
    def test_slider_owns_the_return(self):
        items = [["value", 100, 0, 80, 30], ["previous", 0, 0, 40, 30]]
        edges = menus_score.graph(items, True)
        self.assertEqual(menus_score.audit(edges, 1), ([], [0]))
        self.assertEqual(menus_score.branch(items, edges, 1), (3, 2, 0, 1))
        items[0][0] = "item"
        with_button = menus_score.graph(items, True)
        self.assertEqual(menus_score.branch(items, with_button, 1), (4, 0, 0, 0))

    def test_menu_fresh_return_graph(self):
        rows = take("menus")
        row = next(r for r in rows if r["key"] == "photo")
        row["history"][1] += 1
        with self.assertRaises(AssertionError):
            menus_score.score(rows)

    def test_hud_geometry_cannot_drop_a_role(self):
        rows = take("messages")
        row = next(r for r in rows if r["kind"] == "both")
        action = next(t for t in row["items"] if t[0] == "action")
        action[1:] = next(t for t in row["items"] if t[0] == "caption")[1:]
        self.assertIn("action vs caption", list(messages_score.issues(row)))
        self.assertEqual(messages_score.score(rows)["flagged"], 1)
        row["items"].remove(action)
        with self.assertRaises(AssertionError):
            messages_score.score(rows)

    def test_two_fingers_with_overlapping_square_bounds(self):
        stick = ["stick", 0, 0, 640, 640]
        self.assertFalse(messages_score.conflict(stick, ["use", 510, 510, 640, 640]))
        self.assertTrue(messages_score.conflict(stick, ["use", 400, 400, 640, 640]))

    def test_pulse_checks_edits_independently_of_the_win(self):
        rows = take("pulse")
        case = next(r for r in rows if r["latest"]["changed"])
        case["latest"]["changed"].pop()
        with self.assertRaises(AssertionError):
            pulse_score.score(rows)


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
            row = next(r for r in data["rows"] if r["seed"] == 769 and r["cadence"] == 15 and r["tuck"])
            row[field] = limit
            out = actor_score.score(data)
            self.assertFalse(out["groups"][5]["passed"])
            self.assertEqual(baseline["groups"][1], out["groups"][1])
        raw["rows"].pop()
        with self.assertRaises(AssertionError):
            actor_score.score(raw)


if __name__ == "__main__":
    unittest.main()
