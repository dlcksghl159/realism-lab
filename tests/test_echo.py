"""Check the public direction case, reporting denominators and Web Audio baselines."""

import json
from pathlib import Path
import sys
import unittest

ECHO = Path(__file__).resolve().parents[1] / "studies/echo"
sys.path.insert(0, str(ECHO))
from apertures import length, reference, sample, valid
from arrivals import bearing


def read(name):
    return json.loads((ECHO / (name + ".json")).read_bytes())


class Hearing(unittest.TestCase):
    def test_known_costs(self):
        a, b = (2000, 5000), (6000, 5000)
        self.assertEqual(reference("W", a, b), (4000, ((a, b),)))
        self.assertFalse(valid("D", (a, b)))
        distance, options = reference("D", a, b)
        self.assertEqual(len(options), 2)
        self.assertAlmostEqual(distance, 2 * (1820**2 + 2500**2) ** 0.5 + 360)
        self.assertLess(bearing(options[0]) * bearing(options[1]), 0)

    def test_headline_counterexample(self):
        plan = "DWW"
        a, b = (2000, 4500), (14000, 6500)
        target, (best,) = reference(plan, a, b)
        three, five = [sample(plan, a, b, k) for k in (3, 5)]
        self.assertAlmostEqual(bearing(best), bearing(three))
        self.assertEqual(round(abs(bearing(best) - bearing(five))), 106)
        self.assertEqual(
            [round((length(p) - target) / 10) for p in (three, five)], [53, 16]
        )

    def test_counts(self):
        report = read("arrivals")
        cases = report["counts"]
        self.assertEqual(cases["paths"], 34000)
        self.assertEqual(cases["pairs"] - cases["leaked_caption"], 1694)
        for method, row in report["methods"]["all"].items():
            self.assertEqual(sum(e[0] for e in row["events"]), 112826, method)
        self.assertEqual(
            sum(e[1] for e in report["methods"]["all"]["5"]["events"]), 926
        )
        transfer = read("continuity")
        self.assertEqual(transfer["selected"], 50)
        scores = transfer["scores"]
        self.assertEqual(scores["other/idle/50"]["switches"], 0)
        self.assertEqual(scores["higher/idle/50"]["switches"], 2844)
        self.assertEqual(scores["all/cross/400"]["failed"], 80)

    def test_offline_impulses(self):
        pairs, labels, slots = 0, 0, 0
        for name in ["chromium", "firefox", "webkit"]:
            measurements = read(name)
            self.assertEqual(measurements["engine"], name)
            rows = measurements["results"]
            self.assertEqual([r["rate"] for r in rows], [44100, 48000])
            for r in rows:
                self.assertEqual(
                    r["missing"] + r["captionErrors"] + r["missingCues"], 0
                )
                self.assertLess(r["ratioError"], 0.001)
                self.assertLess(r["energyError"], 0.002)
                self.assertEqual(r["quietPeak"], 0)
                self.assertGreater(r["peak"], 0)
                self.assertLess(r["peak"], 1)
                self.assertEqual(r["pairs"], r["equalPcm"])
                self.assertEqual(r["count"] * 6, r["cueChecks"])
                pairs += r["pairs"]
                labels += r["pairs"] - r["equalText"]
                slots += 3 * r["count"]
        self.assertEqual((pairs, labels, slots), (528, 432, 3456))
