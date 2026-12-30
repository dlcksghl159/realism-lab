"""Small menus with known alternatives, including shared and independent orders."""

from collections import Counter
from contextlib import redirect_stdout
from fractions import Fraction
from io import StringIO
from itertools import permutations
import json
from pathlib import Path
import random
import sys
import unittest

SCRIPTS = Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"
sys.path.insert(0, str(SCRIPTS))
import shortlist as s  # noqa: E402

HEADER = "pool\tprobe\tslots\ta\tb\n"
TRIAL = HEADER + "Hud\t안내\t1\t1,-2\t2\nHud\t입력\t1\t1,-2\t2\n"
HITS = "pool\tprobe\thit\nHud\t안내\t1\nHud\t입력\t0\n"


class TestShortlist(unittest.TestCase):
    def test_blind_and_unordered(self):
        study = s.read_plan(StringIO(TRIAL))
        self.assertEqual(set(s.audit(study)), {"pools"})
        reordered = HEADER + "".join(reversed(TRIAL[len(HEADER) :].splitlines(True)))
        self.assertEqual(study, s.read_plan(StringIO(reordered)))
        hits = s.read_hits(StringIO(HITS), study)
        report = s.audit(study, hits, shared=True)
        self.assertEqual(report["shared_probabilities"], {"0": "1"})
        self.assertEqual(report["independent_counts"], {"-1": 1, "0": 2, "1": 1})
        self.assertEqual(set(report["mean_hits"].values()), {"1/2"})

    def test_lexicographic(self):
        group = s.top({"c": (1, 5), "a": (1, 5), "b": (2, -9), "d": (-1, 9)}, 2)
        self.assertEqual(group.fixed, ("b",))
        self.assertEqual(group.tied, ("a", "c"))
        self.assertEqual(group.describe()["lists"], 2)
        one = s.top({"a": 1, "b": 1}, 2)
        self.assertEqual((one.take, one.tied, one.fixed), (0, (), ("a", "b")))

    def test_validation(self):
        for data in (
            "",
            HEADER,
            TRIAL + TRIAL.splitlines(True)[1],
            TRIAL.replace("\t1,-2", "\t9", 1),
            TRIAL.replace("\t1\t", "\t0\t"),
            TRIAL.replace("\t1\t", "\t2\t", 1),
            TRIAL.replace("\t1\t", "\t3\t"),
            TRIAL.replace("안내", " 안내"),
            TRIAL.replace("1,-2", "3.0"),
            TRIAL.replace("1,-2", "1,"),
        ):
            with self.subTest(data=data), self.assertRaises(ValueError):
                s.read_plan(StringIO(data))
        study = s.read_plan(StringIO(TRIAL))
        for data in (
            HITS.replace("Hud", "Other"),
            HITS.replace("\t0", "\t?"),
            HITS.replace("입력", "안내"),
            HITS.rsplit("Hud", 1)[0],
            HITS + "Hud\tMore\t0\n",
        ):
            with self.subTest(data=data), self.assertRaises(ValueError):
                s.read_hits(StringIO(data), study)

    def test_shared_ties_against_direct_ranking(self):
        rng = random.Random(1039)
        for _ in range(120):
            names = tuple("abcdef"[: rng.randrange(2, 7)])
            slots = rng.randrange(1, len(names) + 1)
            a, b = ({n: rng.randrange(2) for n in names} for _ in range(2))
            hits = {n for n in names if rng.randrange(2)}

            def points(col, order):
                return len(
                    hits.intersection(sorted(order, key=col.get, reverse=True)[:slots])
                )

            reference = Counter(
                points(b, t) - points(a, t) for t in permutations(names)
            )
            observed = s.common(s.top(a, slots), s.top(b, slots), hits)

            def norm(hist):
                return {k: Fraction(n, sum(hist.values())) for k, n in hist.items()}

            self.assertEqual(norm(reference), norm(observed))

    def test_two_pools(self):
        output = StringIO()
        with redirect_stdout(output):
            s.main(
                [
                    str(SCRIPTS / "shortlist.tsv"),
                    "--hits",
                    str(SCRIPTS / "shortlist-hits.tsv"),
                    "--shared",
                    "--json",
                ]
            )
        report = json.loads(output.getvalue())
        self.assertEqual(
            report["mean_hits"], {"a": "1", "b": "71/70", "unranked": "9/7"}
        )
        self.assertEqual(report["independent_pairs"], 3640)
        self.assertEqual(
            report["independent_probabilities"], report["shared_probabilities"]
        )
        self.assertEqual(report["pools"]["Warzone 2100"]["b"]["lists"], 364)

    def test_large_tie(self):
        names = tuple(map(str, range(100)))
        a = s.top(dict.fromkeys(names, 1), 6)
        b = s.top({k: int(int(k) % 5 != 0) for k in names}, 6)
        hits = set(names[::5])
        hist = s.common(a, b, hits)
        self.assertEqual(s.expected(hist), Fraction(-6, 5))
        self.assertEqual((min(hist), max(hist)), (-6, 0))
