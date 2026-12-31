"""Reproduce the prospective DEMOS comparison offline. See before.md and method.md."""
from __future__ import annotations

import argparse
import csv
from collections import Counter, defaultdict
from dataclasses import dataclass
from fractions import Fraction as Q
from itertools import permutations
from pathlib import Path
import re

from extract import CODES, HEADER

HERE = Path(__file__).resolve().parent
SCALE = 10**6
VIEWS = (0, 45, 90)
ORDER = (45, 0, 90)
COUNTS = dict(Happiness=156, Sadness=147, Anger=151, Fear=169, Disgust=152, Neutral=113)
FIVE = tuple(COUNTS)[:-1]
SHARED = FIVE[:3]
MEASURES = ("recognition", "intensity", "movement", "pixels")
PROPOSALS = MEASURES[1:]
REFERENCES = ("45", "0", "mix")


@dataclass
class Take:
    key: str
    actor: str
    emotion: str
    views: dict[int, tuple[int, ...]]


def mean(values):
    values = list(values)
    return Q(sum(values), len(values))


def fmt(value):
    """Exact results stay in millionths until the last step."""
    integer = round(value)
    whole, part = divmod(abs(integer), SCALE)
    return f"{'-' if integer < 0 else ''}{whole}.{part:06d}"


def read(lines):
    records = csv.reader(lines, delimiter="\t")
    if tuple(next(records)) != HEADER:
        raise ValueError("Unexpected ratings header")
    takes = {}
    for key, actor, emotion, view, a, i, s, p in records:
        if (emotion not in CODES or not re.fullmatch("[FM][0-9]{2}", actor)
                or not re.fullmatch(f"{actor}{CODES[emotion]}[0-5]V[1-9][0-9]*", key)
                or view not in ("0", "45", "90")):
            raise ValueError(f"Unknown recording key {key}, {view}")
        take = takes.setdefault(key, Take(key, actor, emotion, {}))
        if int(view) in take.views:
            raise ValueError(f"Duplicate view in published table at {key}, {view}")
        values = (Q(a) * 100, Q(i), Q(s), Q(p))
        if not (0 <= values[0] <= 100 and all(1 <= v <= 9 for v in values[1:3])
                and values[3] >= 0):
            raise ValueError(f"Out of range at {key}, {view}")
        take.views[int(view)] = tuple(round(x * SCALE) for x in values)
    for take in takes.values():
        if set(take.views) != set(VIEWS):
            raise ValueError(f"Incomplete take at {take.key}")
    if Counter(t.emotion for t in takes.values()) != COUNTS or len({t.actor for t in takes.values()}) != 22:
        raise ValueError("Unexpected composition of the pinned complete sample")
    return list(takes.values())


def groups(takes):
    result = defaultdict(list)
    for t in takes:
        result[t.emotion, t.actor].append(t.key)
    return result


def plan(takes, order):
    """Select from the current clip, other actors, or all actors for future use."""
    current = {name: {} for name in MEASURES}
    prior = {name: {} for name in MEASURES}
    locked = {}
    for emotion in COUNTS:
        group = [t for t in takes if t.emotion == emotion]
        for j, name in enumerate(MEASURES):
            totals = Counter()
            actors = defaultdict(Counter)
            for t in group:
                current[name][t.key] = max(order, key=lambda v: t.views[v][j])
                for v in order:
                    totals[v] += t.views[v][j]
                    actors[t.actor][v] += t.views[v][j]
            # Every included take has all three angles, so the divisor is common.
            if len(actors) < 2:
                raise ValueError(f"Need a second actor for {emotion}")
            prior[name][emotion] = {
                actor: max(order, key=lambda v: totals[v] - own[v])
                for actor, own in actors.items()
            }
            if emotion in (*SHARED, "Neutral"):
                locked[emotion, name] = (max(order, key=totals.get),
                                         tuple(Q(totals[v], len(group)) for v in VIEWS))
    policies = {name: current[name] for name in PROPOSALS}
    policies.update({str(v): {t.key: v for t in takes} for v in VIEWS})
    policies["highest_recorded"] = current["recognition"]
    for name in MEASURES:
        policies["prior_" + name] = {t.key: prior[name][t.emotion][t.actor] for t in takes}
    return policies, prior, locked


def reassignment(takes, picks):
    counts = defaultdict(Counter)
    for t in takes:
        counts[t.emotion, t.actor][picks[t.key]] += 1
    expected = {}
    for t in takes:
        visits = counts[t.emotion, t.actor]
        expected[t.key] = Q(sum(n * t.views[v][0] for v, n in visits.items()), sum(visits.values()))
    return expected


def by_class(values, cells):
    result = defaultdict(list)
    for (emotion, _), keys in cells.items():
        result[emotion].extend(values[k] for k in keys)
    return {c: mean(xs) for c, xs in result.items()}


def score_rows(takes, cells, name, picks):
    mix = reassignment(takes, picks)
    actual = {t.key: t.views[picks[t.key]][0] for t in takes}
    differences = {str(v): {t.key: actual[t.key] - t.views[v][0] for t in takes} for v in VIEWS}
    differences["mix"] = {k: x - mix[k] for k, x in actual.items()}
    gaps = [{t.key: max(x[j] for x in t.views.values()) - t.views[picks[t.key]][j]
             for t in takes} for j in (0, 1)]
    metrics = [by_class(values, cells) for values in (actual, *gaps, *differences.values())]
    rows = []
    for group, labels in [("five", FIVE), ("shared", SHARED), *((c, (c,)) for c in COUNTS)]:
        keys = [t.key for t in takes if t.emotion in labels]
        row = [name, group, len(keys), *(sum(picks[k] == v for k in keys) for v in VIEWS)]
        row.extend(fmt(mean(values[c] for c in labels)) for values in metrics)
        row.extend((sum(gaps[1][k] >= SCALE for k in keys),
                    sum(differences["45"][k] <= -10 * SCALE for k in keys)))
        for v in VIEWS:
            delta = [differences[str(v)][k] for k in keys]
            row.extend((sum(picks[k] != v for k in keys), sum(x > 0 for x in delta),
                        delta.count(0), sum(x < 0 for x in delta)))
        rows.append(row)
    return rows, differences


def sign(x):
    return (x > 0) - (x < 0)


def stress(values, cells):
    """Omitting a whole actor leaves the other actor-by-emotion mixtures intact."""
    classes = by_class(values, cells)
    expressive = {pair: keys for pair, keys in cells.items() if pair[0] in FIVE}
    actors = sorted({a for c, a in expressive})
    sums, counts = Counter(), Counter()
    for (c, a), keys in expressive.items():
        sums[c, a] = sum(values[k] for k in keys)
        counts[c, a] = len(keys)
        sums[c] += sums[c, a]
        counts[c] += counts[c, a]
    overall = mean(classes[c] for c in FIVE)
    pooled = Q(sum(sums[c] for c in FIVE), sum(counts[c] for c in FIVE))
    balanced = mean(mean(Q(sums[c, a], counts[c, a]) for a in actors if counts[c, a]) for c in FIVE)
    actor_drop = {
        a: mean(Q(sums[c] - sums[c, a], counts[c] - counts[c, a]) for c in FIVE)
        for a in actors
    }
    class_drop = {c: mean(classes[d] for d in FIVE if d != c) for c in FIVE}

    def extremes(dropped):
        return [fmt(min(dropped.values())), fmt(max(dropped.values())),
                sum(sign(x) != sign(overall) for x in dropped.values())]

    row = [fmt(overall), fmt(pooled), fmt(balanced), *extremes(actor_drop), *extremes(class_drop)]
    robust = min(overall, *actor_drop.values(), *class_drop.values()) > 0
    return overall, classes, robust, row


def table(header, rows):
    width = len(header.split())
    if any(len(row) != width for row in rows):
        raise ValueError("Table width mismatch")
    return "".join("\t".join(map(str, row)) + "\n" for row in [header.split(), *rows])


def reports(takes):
    cells = groups(takes)
    summaries, sensitivity, orders, lock = [], [], [], []
    for order in permutations(ORDER):
        label = "/".join(map(str, order))
        policies, prior, locked = plan(takes, order)
        if order == ORDER:
            picks = table("take " + " ".join(policies),
                          [[t.key, *(choice[t.key] for choice in policies.values())]
                           for t in sorted(takes, key=lambda t: t.key)])
        for (c, name), (v, means) in locked.items():
            votes = Counter(prior[name][c].values())
            lock.append([label, c, name, COUNTS[c], *map(fmt, means), v, *(votes[a] for a in VIEWS)])
        for name, choice in policies.items():
            rows, differences = score_rows(takes, cells, name, choice)
            if order == ORDER:
                summaries.extend(rows)
            if name not in PROPOSALS:
                continue
            tests = {ref: stress(differences[ref], cells) for ref in REFERENCES}
            for ref, (_, _, _, details) in tests.items():
                sensitivity.append([label, name, ref, *details])
            gain, classes, _, _ = tests["45"]
            stable = all(test[2] for test in tests.values())
            protects = min(classes.values()) >= -2 * SCALE
            calls = [int(stable and protects and gain >= n * SCALE) for n in (0, 2, 5)]
            orders.append([label, name, *(fmt(test[0]) for test in tests.values()),
                           fmt(min(classes[c] for c in FIVE)), fmt(classes["Neutral"]),
                           int(stable), int(protects), *calls])
    return {
        "picks.tsv": picks,
        "scores.tsv": table("method group takes n0 n45 n90 recognition_pct recognition_gap_pp "
                            "intensity_gap vs0_pp vs45_pp vs90_pp vs_mix_pp cost1 fall10_45 "
                            "changed0 win0 tied0 loss0 changed45 win45 tied45 loss45 "
                            "changed90 win90 tied90 loss90", summaries),
        "stress.tsv": table("order method reference equal_class_pp pooled_pp equal_actor_pp "
                            "omit_actor_min_pp omit_actor_max_pp actor_sign_changes "
                            "omit_class_min_pp omit_class_max_pp class_sign_changes", sensitivity),
        "orders.tsv": table("order method vs45_pp vs0_pp vs_mix_pp worst_class_pp neutral_pp "
                            "stable protects pass_positive pass2 pass5", orders),
        "locked.tsv": table("order expression measure takes mean0 mean45 mean90 chosen "
                            "held_out_actor_votes0 votes45 votes90", lock)
    }


def calculate():
    with (HERE / "ratings.tsv").open(encoding="utf-8", newline="") as source:
        return reports(read(source))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate the five result tables")
    args = parser.parse_args()
    for name, result in calculate().items():
        if args.write:
            (HERE / name).write_text(result, encoding="utf-8", newline="\n")
        elif (HERE / name).read_text(encoding="utf-8") != result:
            raise SystemExit(f"{name} differs")
        print(name, len(result.splitlines()) - 1, "rows")
