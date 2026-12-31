"""Offline checks of the original DEMOS analysis and the later S1 comparison."""
from collections import defaultdict
import csv
from decimal import Decimal as D
from itertools import product
from pathlib import Path
import subprocess
import sys
from xml.etree import ElementTree as ET

import comparison
import transfer

HERE = Path(__file__).resolve().parent
VIEWS = (0, 45, 90)
STATES = ("Happy", "Sad", "Angry", "Neutral")
# Read the four saved rows in first.md independently of transfer.py.
METHODS = {"recognition": (0, 0, 45, 45), "intensity": (0, 0, 90, 0),
           "movement": (0, 0, 90, 45), "pixels": (0, 45, 0, 45),
           "0": (0,) * 4, "45": (45,) * 4, "90": (90,) * 4}
OMISSIONS = ("none", "M", "F", "Walk", "Jump", "Kick")


def records(name):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def audit():
    triples = defaultdict(list)
    ids = []
    for r in records("s1.tsv"):
        first = int(r["first_pld"])
        ids.extend((first, first + 1, first + 2))
        values = [int(r[k]) for k in ("front_pct", "medium_pct", "side_pct")]
        assert min(values) >= 0 and max(values) <= 100
        triples[r["actor"], r["action"]].append((first, r["state"], values))
    assert sorted(ids) == list(range(1, 73))
    assert set(triples) == set(product("FM", ("Walk", "Kick", "Jump")))
    by_label, by_position = [], []
    for (actor, action), group in triples.items():
        assert sorted(x[1] for x in group) == sorted(STATES)
        for (_, state, values), hypothesis in zip(sorted(group), ("Neutral", "Sad", "Happy", "Angry")):
            by_label.append((actor, action, state, values))
            by_position.append((actor, action, hypothesis, values))
    assert sum(a != b for a, b in zip(by_label, by_position)) == 11
    expected = [(360, 333, 327), (482, 469, 437), (516, 522, 532), (473, 513, 490)]
    for state, totals, paper in zip(STATES, expected, ("44.2", "45.8", "58.6", "54.3")):
        printed = [x[-1] for x in by_label if x[2] == state]
        positions = [x[-1] for x in by_position if x[2] == state]
        assert tuple(map(sum, zip(*printed))) == totals
        assert round(D(sum(totals)) / 18 - 25, 1) != D(paper)
        assert round(D(sum(map(sum, positions))) / 18 - 25, 1) == D(paper)
    changed = {(actor, action): y[1] - y[0] for actor, action, state, y in by_label if state == "Angry"}
    assert changed == {("F", "Walk"): -3, ("F", "Jump"): -3, ("F", "Kick"): -2,
                       ("M", "Walk"): 10, ("M", "Jump"): 3, ("M", "Kick"): 1}
    return by_label, by_position


def independent_scores(table, observations):
    # Every remaining expressive class has the same number of takes. Check
    # each stored mean directly from an integer sum, including unchanged views.
    keys = set()
    for row in table:
        omit, group, method = row["omit"], row["group"], row["method"]
        keys.add((omit, group, method))
        keep = [x for x in observations if omit not in x[:2]
                and (x[2] == "Neutral") == (group == "Neutral")]
        n = len(keep)
        per_class = 6 if omit == "none" else 3 if omit in ("M", "F") else 4
        assert n == int(row["takes"]) == per_class * (1 if group == "Neutral" else 3)
        choices = [METHODS[method][STATES.index(x[2])] for x in keep]
        result = [x[3][VIEWS.index(v)] for x, v in zip(keep, choices)]

        def check_mean(total, name):
            assert abs(D(row[name]) * n - total) <= D("0.0000005") * n

        check_mean(sum(result), "recognition_pct")
        for i, v in enumerate(VIEWS):
            diff = [score - x[3][i] for score, x in zip(result, keep)]
            check_mean(sum(diff), f"vs{v}_pp")
            assert choices.count(v) == int(row[f"n{v}"])
            assert sum(x > 0 for x in diff) == int(row[f"win{v}"])
            assert sum(x < 0 for x in diff) == int(row[f"loss{v}"])
            assert diff.count(0) == int(row[f"tied{v}"])
            if v == 45:
                assert sum(x <= -10 for x in diff) == int(row["fall10_45"])
    assert len(keys) == len(table) == 84
    assert keys == set(product(OMISSIONS, ("shared", "Neutral"), METHODS))


def verify_tables():
    for filename, generated in transfer.calculate().items():
        assert (HERE / filename).read_text(encoding="utf-8") == generated, filename
    first = {(r["method"], r["group"]): r for r in records("scores.tsv")}
    saved = records("transfer.tsv")
    assert len(saved) == 98
    earlier = [r for r in saved if r["archive"] == "DEMOS"]
    assert {(r["method"], r["group"]) for r in earlier} == set(product(METHODS, ("shared", "Neutral")))
    for row in earlier:
        name = row["method"]
        reference = first[name if name.isdecimal() else "prior_" + name, row["group"]]
        assert row["omit"] == "none"
        assert all(row[k] == reference[k] for k in row if k not in ("archive", "omit", "method"))
    labels, positions = audit()
    independent_scores([r for r in saved if r["archive"] == "S1"], labels)
    other = records("positions.tsv")
    assert all(r["archive"] == "positions_only" for r in other)
    independent_scores(other, positions)
    calls = records("decisions.tsv")
    passing = {r["method"]: [k for k in r if r[k] == "1"] for r in calls}
    assert len(calls) == 4 and all(r["repeated"] == "0" for r in calls)
    assert passing == {"recognition": ["DEMOS_both", "DEMOS_quiet", "S1_both", "S1_quiet"],
                       "intensity": ["DEMOS_both", "S1_both"],
                       "movement": ["DEMOS_quiet", "S1_both", "S1_quiet"],
                       "pixels": ["DEMOS_quiet", "S1_quiet"]}


def boundaries():
    # A tie with either reference fails. Exactly two points of neutral loss passes.
    good = {(archive, omit, name, group): {"vs0_pp": 1, "vs45_pp": -2 if group == "Neutral" else 1}
            for archive, omit, name, group in product(("DEMOS", "S1"), OMISSIONS, METHODS,
                                                      ("shared", "Neutral"))}
    assert all(x[-1] for x in transfer.decisions(good))
    for a, omit, group, field, value in [("S1", "M", "shared", "vs45_pp", 0),
                                        ("S1", "Kick", "shared", "vs0_pp", 0),
                                        ("DEMOS", "none", "Neutral", "vs45_pp", D("-2.01"))]:
        change = (a, omit, "recognition", group)
        trial = {**good, change: {**good[change], field: value}}
        assert [x[-1] for x in transfer.decisions(trial)] == [0, 1, 1, 1]

    rows, choices = records("s1.tsv"), records("locked.tsv")
    assert transfer.read_takes(rows[::-1]) == transfer.read_takes(rows)
    for fn, bad in [(transfer.read_takes, rows[1:]), (transfer.read_takes, rows + rows[:1]),
                    (transfer.read_takes, [dict(rows[0], front_pct="101"), *rows[1:]]),
                    (transfer.read_takes, [dict(rows[0], state="Other"), *rows[1:]]),
                    (transfer.saved_choices, choices[1:]),
                    (transfer.saved_choices, [dict(choices[0], chosen="75"), *choices[1:]])]:
        try:
            fn(bad)
        except ValueError:
            continue
        raise AssertionError("Invalid input passed")


def chart():
    svg = (HERE / "comparison.svg").read_text(encoding="utf-8")
    root = ET.fromstring(svg)
    assert svg == comparison.draw() and root.get("viewBox") == "0 0 1080 708"
    labels = [tag.text for tag in root.findall(".//{*}text")]
    assert [s for s in labels if s and "." in s and s.startswith(("+", "−"))] == [
        "+1.17", "+1.70", "+2.22", "+0.33", "+7.44", "−0.89", "−3.00", "+1.56"]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without optimization to enable assertions")
    subprocess.run([sys.executable, "-B", "-S", str(HERE / "check.py")], check=True)
    verify_tables()
    boundaries()
    chart()
    print("Verified 72 S1 percentages, 4 saved rules, 3 fixed views, 5 omissions and both charts.")
    print("All 4 article summaries differ by printed label and match under the separate position check.")
