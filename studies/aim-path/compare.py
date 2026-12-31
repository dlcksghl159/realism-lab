"""Apply the saved calibration and the prespecified comparisons to supplied trials."""
from __future__ import annotations

import csv
from dataclasses import dataclass
from decimal import Decimal
from fractions import Fraction as F
import hashlib
import io
from math import fsum
from pathlib import Path
from random import Random

import paths

HERE = Path(__file__).resolve().parent
REFERENCES = (0, 2, 3)  # fixed, short, slowing


def locked():
    source = (HERE / "cutoffs.tsv").read_text(encoding="utf-8")
    if hashlib.sha256(source.encode()).hexdigest() != (
            "2941e0577be194858cde3138afd6bbf8c645642fa7e098dacf95f2cb98efe97f"):
        raise ValueError("Unexpected calibration table")
    rows = list(csv.DictReader(io.StringIO(source), delimiter="\t"))
    if tuple(r["signal"] for r in rows) != paths.RULES[1:]:
        raise ValueError("Rule order changed")
    return tuple(Decimal(r["cutoff"]) for r in rows)


def compare(trials):
    limits = locked()
    results = {name: [paths.score(t, limits, mode) for t in trials] for name, mode in paths.MODES.items()}
    results["agreement"] = [r for r in results["main"] if not r.end_disagrees]
    return results


def flags(events):
    return tuple(sum(event.marks[i] is not None for event in events) for i in range(4))


@dataclass(frozen=True)
class Counts:
    excursions: int
    entries: int
    clean: int
    hits: tuple[int, ...]
    alarms: tuple[int, ...]
    clean_flags: tuple[int, ...]
    distance: tuple[float, ...]

    def differences(self):
        if self.excursions == 0 or self.entries == 0:
            return None
        return tuple(F(h, self.excursions) - F(a, self.entries) for h, a in zip(self.hits, self.alarms))

    def reference(self):
        scores = self.differences()
        return None if scores is None else max(REFERENCES, key=scores.__getitem__)

    def lead(self):
        scores = self.differences()
        return None if scores is None else scores[1] - max(scores[i] for i in REFERENCES)


def count(results, sides=(0, 1)):
    goals = [r.goal for r in results]
    risk = [e for e in goals if e.label == "excursion"]
    clean = [e for e in goals if e.label == "clean"]
    entered = [r.decoys[s] for r in results for s in sides if r.decoys[s].entered]
    travel = tuple(fsum(event.marks[i].exposure for event in entered if event.marks[i] is not None
                        and event.marks[i].exposure is not None) for i in range(4))
    return Counts(len(risk), len(entered), len(clean), flags(risk), flags(entered), flags(clean), travel)


def conservative(totals, missing):
    if not totals.excursions or not totals.entries:
        return None
    hits, false = totals.hits, totals.alarms
    n, d = totals.excursions + missing, totals.entries + 2*missing
    candidate = F(hits[1], n) - F(false[1] + 2*missing, d)
    controls = [F(hits[i] + missing, n) - F(false[i], d) for i in (2, 3)]
    return candidate - max(F(0), *controls)


def omissions(rows):
    people = [count([r for r in rows if r.person != i]).lead() for i in range(48)]
    directions = {s: count([r for r in rows if paths.LAYOUT[r.number].spoke != s]).lead()
                  for s in (0, 2, 4, 6, 8)}
    return people, directions


def bootstrap(rows):
    """Resample paired people at the fixed destinations. Return nearest ranks."""
    by_person = [count([r for r in rows if r.person == i]) for i in range(48)]
    rng = Random(20261231)
    values = []
    for _ in range(5000):
        sample = [by_person[rng.randrange(48)] for _ in range(48)]
        h, d = sum(t.excursions for t in sample), sum(t.entries for t in sample)
        if h and d:
            nums = [sum(t.hits[i] for t in sample)*d - sum(t.alarms[i] for t in sample)*h
                    for i in range(4)]
            values.append(F(nums[1] - max(nums[i] for i in REFERENCES), h*d))
    values.sort()
    n = len(values)
    if not n:
        return None, None, 5000
    return values[(n+19)//20-1], values[(19*n+19)//20-1], 5000-n


def decision(results, unresolved=False):
    """All calls concern scatter. Calibration has 512 valid trials and 61 excursions."""
    rows = results["main"]
    totals = count(rows)
    missing = 960 - len(rows)
    other = totals.reference()
    people, directions = omissions(rows)
    near = count(results["near"]).lead()
    conservative_lead = conservative(totals, missing)
    subjects = {r.person for r in rows if r.goal.label == "excursion"}
    tests = {
        "coverage": 0 <= missing <= 48 and not unresolved,
        "opportunities": totals.excursions >= 40 and len(subjects) >= 12,
        "catches": totals.excursions > 0 and 4*totals.hits[1] >= 3*totals.excursions,
        "decoys": totals.entries > 0 and 4*totals.alarms[1] <= 3*totals.entries,
        "distance": totals.distance[0] > 0 and 4*totals.distance[1] <= 3*totals.distance[0],
        "advantage": other is not None and totals.lead() >= F(1, 10),
        "clean": other is not None and totals.clean > 0 and
                 20*(totals.clean_flags[1] - totals.clean_flags[other]) <= totals.clean,
        "people": all(x is not None and x > 0 for x in people),
        "directions": all(x is not None and x > 0 for x in directions.values()),
        "near": near is not None and near > 0,
        "missing_bound": conservative_lead is not None and conservative_lead > 0,
    }
    return {**tests, "prototype": all(tests.values())}
