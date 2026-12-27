"""Exercise the recorded Godot experiment with the standard library alone."""

from itertools import groupby
from math import hypot
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/landing"))
import score
from traces import ENGINES, JUMP, MARKS, RATES, RIDE


class Landing(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rides, cls.jumps, cls.errors = score.score()

    def test_motion_clocks_and_starts(self):
        self.assertLess(max(self.errors), 2e-5)
        self.assertTrue(all(r["settled"] and not r["missed"] for r in self.rides))
        self.assertTrue(all(r["valid"] and r["takeoff"] == 0 for r in self.jumps))
        self.assertLess(max(r["start_error"] for r in self.jumps), 1e-5)
        self.assertTrue(all(r["peak"] == r["node"] for r in self.rides if r["sync"]))
        # No desync in the physics coordinates when the node runs ahead.
        keys = ["engine", "hz", "route", "mark", "method"]

        def results(sync):
            return {
                tuple(r[k] for k in keys): r["peak"]
                for r in self.rides
                if r["sync"] is sync
            }

        self.assertEqual(results(True), results(False))
        unsynced = [
            r["node"] for r in self.rides if not r["sync"] and r["method"] == "rigid"
        ]
        self.assertGreater(max(unsynced), 0.19)

    def test_primary_rides_and_counterexamples(self):
        for e, losses, avg, normal_mm in (
            ("jolt", 22, 41.376, 0.961),
            ("godot", 23, 41.534, 15.385),
        ):
            r = [i for i in self.rides if i["sync"] and i["engine"] == e]
            base, translation, rigid, both = [
                [i for i in r if i["method"] == m] for m in RIDE
            ]
            peaks = [
                score.stats(i["peak"] for i in score.primary(a))
                for a in (base, translation, rigid, both)
            ]
            self.assertEqual(len(score.primary(base)), 54)
            self.assertAlmostEqual(1000 * peaks[0][0], avg, places=2)
            self.assertLess(peaks[2][0], 0.2 * peaks[0][0])
            self.assertLess(max(i["peak"] for i in rigid), 0.002)
            self.assertGreater(peaks[1][-1], 4.79)
            self.assertGreater(peaks[3][-1], 7.46)
            self.assertAlmostEqual(
                max(i["normal"] for i in score.primary(rigid)) * 1000,
                normal_mm,
                places=2,
            )
            regressions = [
                a for a, b in zip(base, rigid, strict=True) if b["peak"] > a["peak"]
            ]
            self.assertEqual(len(regressions), losses)
            self.assertEqual({a["route"] for a in regressions}, {"ferry"})

    def test_independent_predictors(self):
        # Constant-rate tangent steps multiply the radius. No fitted rates.
        samples = [
            r
            for r in self.rides
            if r["sync"]
            and r["route"] == "turntable"
            and r["method"] == "built-in"
            and r["mark"] == 3
        ]
        self.assertEqual(len(samples), len(RATES) * len(ENGINES))
        for r in samples:
            hz = r["hz"]
            prediction = hypot(*MARKS[3]) * hypot(1, 1.125 / hz) ** (3 * hz - 1)
            self.assertAlmostEqual(prediction, r["last_radius"], delta=0.00005)
        # Integrate a kick and the subsequent gravity steps without using the
        # measured velocities. Check the launch displacement and both apexes.
        for j in self.jumps:
            hz, launch, u, mode = j["hz"], j["speed"], j["y"], j["method"]
            vx = j["x"] * (2 if mode == "double" else 0 if mode == "none" else 1)
            vy = launch + dict(full=u, upward=max(0, u), none=0, double=2 * u)[mode]
            self.assertLess(hypot(j["vx"] - vx, j["vy"] - vy, j["vz"]), 0.00002)
            first = (launch + u * (1 + (mode == "double"))) / hz
            self.assertAlmostEqual(j["dy"], first, delta=0.0011)
            self.assertAlmostEqual(
                j["dx"], j["x"] * (1 + (mode == "double")) / hz, delta=0.0011
            )
            y = peak = relative = 0.0
            for step in range(j["steps"] - 1):
                if step == 0:
                    y = first
                else:
                    vy -= 9.8 / hz
                    y += vy / hz
                peak = max(peak, y)
                relative = max(relative, y - (step + 1) * u / hz)
            self.assertAlmostEqual(j["world"], peak, delta=0.0011)
            self.assertAlmostEqual(j["deck"], relative, delta=0.0011)

    def test_departure_intent_and_time_origin(self):
        for backend, rows in groupby(self.jumps, key=lambda r: r["engine"]):
            self.assertIn(backend, ENGINES)
            cols = [[0, 0, 0] for _ in JUMP]
            for j in rows:
                count = cols[JUMP.index(j["method"])]
                count[0] += j["deck_pass"]
                if j["y"] < 0:
                    count[1] += j["world_pass"]
                    count[2] += j["end_ref_pass"]
                    if j["method"] == "upward":
                        self.assertEqual(j["world_pass"], j["hz"] >= 90)
                        self.assertAlmostEqual(
                            j["world_error"], 1.75 / j["hz"], delta=0.000002
                        )
            self.assertEqual(
                cols, [[162, 0, 0], [108, 27, 54], [18, 9, 18], [18, 0, 0]]
            )
