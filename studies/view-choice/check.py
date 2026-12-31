"""Check DEMOS ratings, camera choices and reported effects offline in Python 3.10+."""
from __future__ import annotations

from collections import Counter, defaultdict
import csv
from decimal import Decimal as D, ROUND_HALF_EVEN
import hashlib
import io
from itertools import permutations
from pathlib import Path
from xml.etree import ElementTree as ET

import angles
import extract
import figure

HERE = Path(__file__).resolve().parent
VIEWS = (45, 0, 90)
FIVE = ("Happiness", "Sadness", "Anger", "Fear", "Disgust")
ALL = (*FIVE, "Neutral")
FIELDS = {"recognition": "accuracy_mean", "intensity": "intensity_mean",
          "movement": "subj_move_mean", "pixels": "obj_move_mean"}
EPS = D("0.000001")


def rows(name):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def average(values):
    xs = list(values)
    return sum(xs) / len(xs)


def close(expected, reported):
    assert abs(expected - D(reported)) <= EPS / 2 + D("1e-16"), (expected, reported)


def source():
    # Cross-check the paper independently, using unrounded source values.
    raw = (HERE / "ratings.tsv").read_text(encoding="utf-8")
    assert hashlib.sha256(raw.encode()).hexdigest() == (
        "24fb235511fb53bf3973582a851c6c346804b3a323e50416d417a856b45d7ba1")
    data = rows("ratings.tsv")
    assert len(data) == 2664
    for v, y, intensity in zip((0, 45, 90), ("0.620", "0.622", "0.591"), ("5.81", "5.69", "5.62")):
        part = [r for r in data if int(r["view"]) == v]
        assert len(part) == 888
        assert round(average(D(r["accuracy_mean"]) for r in part), 3) == D(y)
        assert round(average(D(r["intensity_mean"]) for r in part), 2) == D(intensity)
        assert Counter(r["emotion"] for r in part) == dict(zip(ALL, (156, 147, 151, 169, 152, 113)))
    for c, y in zip(ALL, ("0.672", "0.455", "0.670", "0.637", "0.506", "0.755")):
        values = [D(r["accuracy_mean"]) for r in data if r["emotion"] == c]
        assert round(average(values), 3) == D(y)

    # Work with independent decimal arithmetic and explicit actor-by-class cells.
    takes = defaultdict(dict)
    for r in data:
        tag, v = (r["emotion"], r["actor"], r["take"]), int(r["view"])
        assert v not in takes[tag]
        scores = {}
        for name, field in FIELDS.items():
            val = D(r[field])
            if name != "pixels":
                assert abs(val * 42 - round(val * 42)) < D("1e-10")
            scores[name] = (val * (100 if name == "recognition" else 1)).quantize(
                EPS, rounding=ROUND_HALF_EVEN)
        takes[tag][v] = scores
    assert len(takes) == 888 and all(set(t) == set(VIEWS) for t in takes.values())
    group_sizes = Counter(k[:2] for k in takes)
    assert len(group_sizes) == 132 and (min(group_sizes.values()), max(group_sizes.values())) == (4, 10)
    return takes


def check_choices(takes):
    picks = {r["take"]: r for r in rows("picks.tsv")}
    locked = {(r["order"], r["expression"], r["measure"]): r for r in rows("locked.tsv")}
    assert len(picks) == 888 and len(locked) == 96
    actors = sorted({k[1] for k in takes})
    assert len(actors) == 22
    for name in FIELDS:
        for c in ALL:
            keys = [k for k in takes if k[0] == c]
            # Derive each prior from a fresh selection without the actor's rows.
            votes = Counter()
            for actor in actors:
                train = [t for t in keys if t[1] != actor]
                best = max(VIEWS, key=lambda v: sum(takes[t][v][name] for t in train))
                votes[best] += 1
                for t in keys:
                    if t[1] == actor:
                        assert int(picks[t[2]]["prior_" + name]) == best
            if c in ("Fear", "Disgust"):
                continue
            means = {v: average(takes[k][v][name] for k in keys) for v in VIEWS}
            for order in permutations(VIEWS):
                rec = locked["/".join(map(str, order)), c, name]
                assert len(keys) == int(rec["takes"])
                assert int(rec["chosen"]) == max(order, key=means.get)
                for v in VIEWS:
                    close(means[v], rec["mean" + str(v)])
                if order == VIEWS:
                    assert tuple(votes[v] for v in (0, 45, 90)) == tuple(
                        int(rec[k]) for k in ("held_out_actor_votes0", "votes45", "votes90"))
    for key, views in takes.items():
        for field in FIELDS:
            method = "highest_recorded" if field == "recognition" else field
            assert int(picks[key[2]][method]) == max(VIEWS, key=lambda v: views[v][field])
    return picks


def check_scores(takes, picks):
    groups = defaultdict(list)
    for k in takes:
        groups[k[:2]].append(k)
    scores = rows("scores.tsv")
    assert len(scores) == 88 and len({(r["method"], r["group"]) for r in scores}) == 88
    for r in scores:
        method, group = r["method"], r["group"]
        classes = {"five": FIVE, "shared": FIVE[:3]}.get(group, (group,))
        keys = [k for k in takes if k[0] in classes]
        assert len(keys) == int(r["takes"])
        angle = {k: int(picks[k[2]][method]) for k in keys}

        def score(k, v):
            return takes[k][v]["recognition"]

        def weighted(values):
            return average(average(values[k] for k in keys if k[0] == c) for c in classes)

        seen = {k: score(k, angle[k]) for k in keys}
        close(weighted(seen), r["recognition_pct"])
        close(weighted({k: max(score(k, v) for v in VIEWS) - seen[k] for k in keys}),
              r["recognition_gap_pp"])
        losses = {k: max(x["intensity"] for x in takes[k].values())
                  - takes[k][angle[k]]["intensity"] for k in keys}
        close(weighted(losses), r["intensity_gap"])
        assert sum(x >= 1 for x in losses.values()) == int(r["cost1"])
        for v in VIEWS:
            delta = {k: seen[k] - score(k, v) for k in keys}
            close(weighted(delta), r[f"vs{v}_pp"])
            assert sum(x > 0 for x in delta.values()) == int(r[f"win{v}"])
            assert sum(x == 0 for x in delta.values()) == int(r[f"tied{v}"])
            assert sum(x < 0 for x in delta.values()) == int(r[f"loss{v}"])
            n = sum(angle[k] == v for k in keys)
            assert n == int(r[f"n{v}"]) == len(keys) - int(r[f"changed{v}"])
            if v == 45:
                assert sum(x <= -10 for x in delta.values()) == int(r["fall10_45"])
        # Every other take in this actor / expression cell lends its angle once,
        # including the take itself. This checks the mixture without a histogram.
        residual = {k: seen[k] - average(score(k, angle[j]) for j in groups[k[:2]]) for k in keys}
        close(weighted(residual), r["vs_mix_pp"])


def malformed():
    sample = "F01H0V1_0.mp4 F01 Female 0 Happiness 0 1 0.5 5 4 600".split()
    row = "\t".join(extract.record(sample))
    header = "\t".join(extract.HEADER) + "\n"
    for body, message in [(row, "Incomplete"), (row + "\n" + row, "Duplicate"),
                          (row.replace("0.5", "1.5"), "Out of range")]:
        try:
            angles.read(io.StringIO(header + body))
        except ValueError as error:
            assert message in str(error)
        else:
            raise AssertionError(message)
    try:
        extract.record([sample[0].replace("_0", "_45"), *sample[1:]])
    except ValueError as error:
        assert "disagrees" in str(error)
    else:
        raise AssertionError("Mismatched filename")
    # A singleton must gain zero even if its chosen angle is much better.
    item = angles.Take("first", "one", "A", {0: (0,), 45: (50,), 90: (100,)})
    assert angles.reassignment([item], {"first": 90}) == {"first": 100}


if __name__ == "__main__":
    malformed()
    takes = source()
    check_scores(takes, check_choices(takes))
    for name, text in angles.calculate().items():
        assert (HERE / name).read_text(encoding="utf-8") == text, name
    calls = rows("orders.tsv")
    assert len(calls) == 18 and all(r[k] == "0" for r in calls for k in ("pass_positive", "pass2", "pass5"))
    svg = (HERE / "views.svg").read_text(encoding="utf-8")
    assert svg == figure.draw() and ET.fromstring(svg).get("viewBox") == "0 0 1080 660"
    print("Verified 888 DEMOS triplets, 22 actor omissions, 6 tie orders and 4 locked choices per expression.")
