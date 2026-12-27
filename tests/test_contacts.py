"""World to support coordinates with real tick data and analytical transforms."""

import csv
import math
from pathlib import Path
import random
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts")
)
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "studies/landing"))
import contacts
import export_contacts


class Contacts(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name)

    def file(self, name, rows):
        header = (
            "time_s,marker,support,planted,x_m,y_m,z_m"
            if name == "feet"
            else "time_s,support,x_m,y_m,z_m,qx,qy,qz,qw"
        )
        path = self.path / (name + ".csv")
        with path.open("w", newline="", encoding="utf8") as f:
            out = csv.writer(f)
            out.writerow(header.split(","))
            out.writerows(rows)
        return path

    def test_pitch_bank_and_quaternion_sign(self):
        # Compare to a forward rotation matrix independent of the inverse implementation.
        gen = random.Random(43)
        poses, markers = [], []
        for i in range(120):
            q = [gen.uniform(-1, 1) for _ in range(4)]
            a, b, c, w = [v / math.hypot(*q) for v in q]
            x, y, z = base = [gen.uniform(-30, 30) for _ in range(3)]
            t = i / 60
            poses.append([t, "ferry", *base, *[(-1) ** i * v for v in (a, b, c, w)]])
            for marker in ("toe", "heel"):
                u, v, r = (
                    (0.1 + i * 0.003, -0.007, 0.2 + i * 0.004)
                    if marker == "toe"
                    else (0.07, i * 0.0001, -0.12)
                )
                px = (
                    x
                    + (1 - 2 * b * b - 2 * c * c) * u
                    + 2 * (a * b - c * w) * v
                    + 2 * (a * c + b * w) * r
                )
                py = (
                    y
                    + 2 * (a * b + c * w) * u
                    + (1 - 2 * a * a - 2 * c * c) * v
                    + 2 * (b * c - a * w) * r
                )
                pz = (
                    z
                    + 2 * (a * c - b * w) * u
                    + 2 * (b * c + a * w) * v
                    + (1 - 2 * a * a - 2 * b * b) * r
                )
                markers.append([t, marker, "ferry", 1, px, py, pz])
        out = contacts.analyze(
            self.file("feet", markers), self.file("poses", poses), 0, 1 / 60
        )
        toe, heel = out["windows"]
        self.assertAlmostEqual(toe["max_drift_mm"], 595)
        self.assertAlmostEqual(toe["max_speed_m_s"], 0.3)
        self.assertAlmostEqual(toe["min_clearance_mm"], -7)
        self.assertAlmostEqual(toe["max_clearance_mm"], -7)
        self.assertAlmostEqual(toe["vertical_delta_mm"], 0)
        self.assertAlmostEqual(heel["max_drift_mm"], 0)
        self.assertAlmostEqual(heel["vertical_delta_mm"], 11.9)

    def test_handover_and_explicit_release(self):
        times = [0, 0.02, 0.5, 0.52, 0.56, 1, 1.02]
        feet = [
            [t, "left", "A" if i < 2 else "B", int(i != 4), 1, 0, 1]
            for i, t in enumerate(times)
        ]
        poses = [[r[0], r[2], 1, 0, 0, 0, 0, 0, 1] for r in feet if r[3]]
        result = contacts.analyze(
            self.file("feet", feet), self.file("poses", poses), 0, 0.02
        )
        self.assertEqual([w["support"] for w in result["windows"]], ["A", "B", "B"])
        self.assertEqual([w["samples"] for w in result["windows"]], [2, 2, 2])

    def test_rejects_bad_pairs(self):
        feet = self.file("feet", [[t, "f", "d", 1, 0, 0, 0] for t in (1, 2)])
        a, b = ([t, "d", 0, 0, 0, 0, 0, 0, 1] for t in (1, 2))
        for bad in [
            [a],
            [a, a, b],
            [a, [2.00001, *b[1:]]],
            [a, b[:-1] + [0]],
            [a, b[:-1] + [1.01]],
            [a, b[:-1] + [float("inf")]],
        ]:
            with self.assertRaises(ValueError):
                contacts.analyze(feet, self.file("poses", bad))
        for maximum in (0, 0.9, float("nan")):
            with self.assertRaises(ValueError):
                contacts.analyze(feet, max_gap_s=maximum)
        with self.assertRaises(ValueError):
            contacts.analyze(feet, plane_y_m=math.inf)

    def test_real_tick_data(self):
        sample = [
            case
            for case in export_contacts.read()
            if case[0] == "jolt"
            and case[1] == 60
            and case[2].get("route") == "turntable"
            and case[2]["sync"]
        ]
        self.assertEqual(len(sample), 1)
        k, n, c, rows = sample[0]
        export_contacts.save(self.path, n, rows)
        diffs = list(
            export_contacts.compare(self.path, n, export_contacts.ride(k, n, c, rows))
        )
        self.assertEqual(len(diffs), 16)
        self.assertLess(max(diffs), 0.0001)
