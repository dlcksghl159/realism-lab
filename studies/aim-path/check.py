"""Offline checks on synthetic paths and aggregate calibration counts. No downloads."""
from __future__ import annotations

from collections import Counter
import csv
from dataclasses import replace
from decimal import Decimal as D
from fractions import Fraction as F
import hashlib
from math import atan2, degrees, isclose
from pathlib import Path

import compare
import paths as p
import records

HERE = Path(__file__).resolve().parent


def calibration():
    limits = compare.locked()
    assert limits == (D("0.000000"), D("-13.762507"), D("-7.393100"))
    text = (HERE / "calibration.tsv").read_text(encoding="utf-8")
    assert hashlib.sha256(text.encode()).hexdigest() == (
        "42244488e02a39afeeb823e38f14899cb93a439c46dc38ad370537f3f733de11")
    counts = {k: int(n) for k, n in csv.reader(text.splitlines()[1:], delimiter="\t")}
    assert counts["scheduled"] == counts["valid"] == 32 * 4 * 4
    assert sum(counts[k] for k in ("clean", "shallow", "excursion", "absent", "started")) == 512
    with (HERE / "cutoffs.tsv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f, delimiter="\t"):
            assert int(r["excursions"]) == counts["excursion"] == 61
            assert int(r["higher"]) < int(r["rank"]) == 49 <= int(r["caught"])
            assert int(r["caught"]) == int(r["higher"]) + int(r["tied"])
    assert p.cutoffs([]) is None
    toy = [(x, -x, 0) for x in (0, 0, 1, 2, 3, 4)]
    assert p.cutoffs(toy) == (0, -3, 0)


def geometry():
    headings = []
    for group in (records.TRAIN, records.TEST):
        rows = [x for x in p.LAYOUT.values() if x.spoke in group]
        headings.append({round(degrees(atan2(x.direction.imag, x.direction.real))) for x in rows})
    assert len(p.LAYOUT) == 36 and headings[0].isdisjoint(headings[1])
    assert headings[1] == {-130, -50, -10, 70, 150}
    for n, layout in p.LAYOUT.items():
        for near in (False, True):
            for side in (-1, 1):
                disc = layout.decoy(side, near)
                assert abs(disc - layout.target) > 2 * layout.radius
                assert abs(disc - layout.previous) > layout.old_radius + layout.radius
        line = tuple(layout.previous + (layout.target-layout.previous)*i/60 for i in range(61))
        trial = p.Trial(0, n, layout.target, layout.radius, line)
        event = p.score(trial, compare.locked())
        assert event.goal.label == "clean" and all(d.label == "through" for d in event.decoys)
        swapped = replace(event, decoys=event.decoys[::-1])
        assert compare.count([event]) == compare.count([swapped])


def signals():
    assert p.signals([0, 1, 2, 3]) == (0, -1, 0)
    assert p.signals([0, 2, 0]) == (1, -2, 0)
    assert p.signals([0, 2, 2, 2]) == (0, D("-0.666667"), 2)
    assert p.signals([0, 1j, 1+1j])[0] == D("0.292893")
    assert p.signals([0, 0.0000005])[1] == 0
    assert p.signals([0, 0.0000015])[1] == D("-0.000002")
    assert p.recent([0, 4, 0] + [0]*7 + [1], 10)[0] == 0
    assert p.recent([0, 4, 0] + [0]*7 + [1], 10, 16)[0] > 0


def visits():
    # Use nonzero toy thresholds to exercise conditions absent from the saved scatter rule.
    limits = (D(".1"), D("-2"), D(".5"))

    def inspect(path, *, exact=False, late=False, decoy=False):
        return p.event(path, 0, 1, limits, p.Settings(geometric=exact, repeated=late),
                       1 if decoy else None)

    assert inspect([]).label == "absent"
    assert inspect([-4, -3, -2]).label == "absent"
    assert inspect([0, 4, 0]).label == "started"
    assert inspect([-2, -1, 0, 1]).label == "clean"
    assert inspect([-2, 0, 1.24, 0, 3]).label == "shallow"
    assert inspect([-2, 0, 1.25]).label == "excursion"
    assert inspect([-2, 0, 1.2, -1.2, -3], exact=True).label == "shallow"
    assert inspect([-2, 0, 1.2, -1.2, -3]).label == "excursion"
    prefix = [-4, -3, -2, -0.5]
    for suffix in ([], [3], [0, 0, 0, -1.5], [-1, 0, 1]):
        marks = inspect(prefix + suffix).marks
        assert [m is not None for m in marks] == [True, False, True, False]
    assert inspect(prefix).marks[0].moving_steps == 0
    assert inspect(prefix + [3]).marks[0].next_sample_exits
    assert inspect([-2+1j, 2+1j], exact=True).label == "absent"
    assert inspect([-2, 2, 0]).label == "clean"
    skip = inspect([-2, 2, 0], exact=True)
    assert skip.label == "excursion" and skip.skipped and not any(skip.marks)
    assert inspect([-2, 2], exact=True, decoy=True).label == "skipped"
    assert inspect([-2, -0.1, -2], decoy=True).label == "back"
    assert inspect([-2, 0.5, 2], decoy=True).label == "graze"
    assert inspect([-2, 0], decoy=True).label == "unobserved"
    clip = inspect([-2, -0.25, 3], decoy=True)
    assert clip.label == "through" and clip.marks[0].exposure == 1.25
    assert isclose(p.until_boundary(0.6j, 2+0.6j, 1), 0.8)
    turn = [-3, -2, -1, 0, -0.5, -0.2, 0.5, 1.2]
    assert inspect(turn, decoy=True).marks[1] is None
    late = inspect(turn, decoy=True, late=True)
    assert isclose(late.marks[0].exposure, 3) and isclose(late.marks[1].exposure, 1.5)
    assert late.marks[1].moving_steps == 3


def inputs():
    target = p.LAYOUT[1].target
    point = [target.real, target.imag]
    row = dict(trial_number=1, sequence_index=1, position_index=1, target_radius=50,
               target_x=point[0], target_y=point[1], trace_points_count=0, press_points_count=2,
               joystick_trajectory={"coordinates": []}, press_locations={"coordinates": [[0, 0], point]})
    trials, counts = records.select([row, row, {"trial_number": 2}], 0, records.TRAIN)
    assert counts["identical"] == counts["empty"] == counts["valid"] == 1
    assert counts["missing"] == 15 and trials[0].outside_presses == 1
    _, counts = records.select([row, dict(row, target_radius=20)], 0, records.TRAIN)
    assert counts == Counter(missing=15, extra_copies=1, conflicting=1)
    for change in (dict(target_x=0), dict(trace_points_count=1), dict(target_radius=20),
                   dict(press_locations={"coordinates": [point, [0, 0]]}),
                   dict(press_locations={"coordinates": [[float("nan"), 0], point]})):
        _, counts = records.select([dict(row, **change)], 0, records.TRAIN)
        assert counts["invalid"] == 1 and not counts["valid"]


def budgets():
    # Construct a ten percentage point advantage in an artificial panel.
    mark = p.Mark(1, False, 1)

    def event(label, active):
        return p.Event(label, False, (mark, mark if active else None, None, None))

    held = [n for n, x in p.LAYOUT.items() if x.spoke in records.TEST]
    rows = []
    for person in range(48):
        for k, number in enumerate(held):
            j = (k + person) % 20
            goal = event("excursion" if j < 8 else "clean", j < 6)
            rows.append(p.Result(person, number, goal, (event("through", j < 13),)*2, False, 0))
    totals = compare.count(rows)
    assert totals.reference() == 0 and totals.lead() == F(1, 10)
    assert compare.conservative(totals, 0) == totals.lead() > compare.conservative(totals, 1)
    assert compare.bootstrap(rows) == (F(1, 10), F(1, 10), 0)
    assert compare.decision({"main": rows, "near": rows})["prototype"]
    assert not compare.decision({"main": rows, "near": rows}, unresolved=True)["prototype"]
    assert not compare.decision({"main": [], "near": []})["prototype"]
    # Exercise every mode without touching any participant file.
    l = p.LAYOUT[2]
    trial = p.Trial(0, 2, l.target, l.radius, (l.previous, l.target, l.target))
    for part in compare.compare([trial]).values():
        assert part[0].goal.marks[0] == part[0].goal.marks[1]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without optimization to enable assertions")
    calibration()
    geometry()
    signals()
    visits()
    inputs()
    budgets()
    print("Verified the calibration summaries and synthetic cases across all 36 layouts.")
