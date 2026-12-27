"""Compare the geometry planner with independent integer and fractional searches."""

from fractions import Fraction
from itertools import product
from json import dumps, loads
from pathlib import Path
import random
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "skills" / "realism-lab" / "scripts"
sys.path.insert(0, str(SCRIPTS))
import allocate


def model(budget, rows):
    return dict(
        budget=budget,
        groups=[
            dict(
                name=f"part-{i}",
                tiers=[
                    dict(key=str(j), triangles=c, loss=v)
                    for j, (c, v) in enumerate(tiers)
                ],
            )
            for i, tiers in enumerate(rows)
        ],
    )


def exhaustive(budget, rows):
    """Every integer assignment plus every single-group interpolation edge."""
    best = bound = None
    for chosen in product(*rows):
        n = sum(t[0] for t in chosen)
        if n > budget:
            continue
        loss = sum(Fraction(t[1]) for t in chosen)
        best = min(best or (loss, n), (loss, n))
        bound = loss if bound is None else min(bound, loss)
        for (c, v), options in zip(chosen, rows):
            for more, value in options:
                if more - c > budget - n:
                    ratio = Fraction(budget - n, more - c)
                    bound = min(bound, loss + ratio * (Fraction(value) - Fraction(v)))
    return best, bound


class Planner(unittest.TestCase):
    def test_visible_edge_case(self):
        # The intermediate tier sits above the relaxation but is the best affordable tier.
        data = model(4, [[(1, 20), (4, 13), (6, 0), (4, 18)]])
        fast = allocate.choose(data)
        exact = allocate.choose(data, exact=True)
        self.assertEqual(fast["spent"], 1)
        self.assertEqual(fast["loss"], 20)
        self.assertEqual(fast["fractional_lower_bound"], 8)
        self.assertFalse(fast["optimal"])
        self.assertEqual(exact["loss"], 13)
        self.assertEqual(exact["spent"], 4)
        self.assertEqual(exact["additive_gap"], 5)
        self.assertTrue(exact["optimal"])
        with self.assertRaisesRegex(ValueError, "limit"):
            allocate.choose(data, exact=True, max_steps=0)

    def test_seeded_exhaustive(self):
        rng = random.Random(37018)
        for trial in range(256):
            rows = [
                [
                    (rng.randrange(13), rng.randrange(36) / rng.choice([1, 2, 7]))
                    for _ in range(rng.randint(1, 4))
                ]
                for _ in range(rng.randint(1, 4))
            ]
            minimum = sum(min(c for c, _ in g) for g in rows)
            maximum = sum(max(c for c, _ in g) for g in rows)
            for budget in (minimum, rng.randint(minimum, maximum), maximum + 1):
                data = model(budget, rows)
                (loss, cost), bound = exhaustive(budget, rows)
                for exact in [True, False]:
                    out = allocate.choose(data, exact=exact)
                    total = actual = 0
                    for row, group in zip(out["choices"], rows, strict=True):
                        c, v = group[int(row["key"])]
                        self.assertEqual((row["triangles"], row["loss"]), (c, v))
                        total += c
                        actual += Fraction(v)
                    self.assertLessEqual(total, budget)
                    self.assertEqual(out["spent"], total)
                    self.assertEqual(out["unused"], budget - total)
                    self.assertEqual(out["loss"], float(actual))
                    self.assertEqual(out["fractional_lower_bound"], float(bound))
                    self.assertEqual(out["additive_gap"], float(actual - bound))
                    self.assertGreaterEqual(actual, loss)
                    if exact:
                        self.assertEqual((actual, total), (loss, cost), trial)
                    if out["optimal"]:
                        self.assertEqual(actual, loss)

    def test_errors(self):
        valid = model(2, [[(2, 4)]])
        for x in (
            None,
            {},
            [],
            model(1, [[(2, 0)]]),
            model(8, []),
            model(8, [[]]),
            model(2, [[(1, -1)]]),
            model(2, [[(0, True)]]),
            model(3, [[(1, float("nan"))]]),
            model(3, [[(2, float("inf"))]]),
            model(12, [[(1.5, 1)]]),
            model(2**53, [[(0, 1)]]),
            model(True, [[(1, 1)]]),
            dict(budget=2, groups=[None]),
            dict(budget=4, groups=valid["groups"] * 2),
        ):
            with self.assertRaises(ValueError):
                allocate.choose(x)
        group = valid["groups"][0]
        group["tiers"] *= 2
        with self.assertRaisesRegex(ValueError, "Duplicate tier"):
            allocate.choose(valid)
        group["name"] = " "
        with self.assertRaisesRegex(ValueError, "nonempty"):
            allocate.choose(valid)

    def test_standalone(self):
        data = model(720, [[(100, 98), (460, 3)], [(220, 60), (530, 5)]])
        report = subprocess.run(
            [sys.executable, "-I", "-S", str(SCRIPTS / "allocate.py"), "-", "--exact"],
            input=dumps(data),
            capture_output=True,
            text=True,
            check=True,
        )
        self.assertEqual(loads(report.stdout)["spent"], 680)
        self.assertEqual(loads(report.stdout)["loss"], 63)
