"""Apply the fixed selection rules to the CC BY v1 logs. Write aggregate counts only."""

import argparse
from collections import defaultdict
import csv
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

from freeze import NAMES, MATERIALS, rules
from intervals import read

HERE = Path(__file__).resolve().parent
GROUPS = {label: [k for k, a in zip(NAMES, MATERIALS) if a == label]
          for label in ("Skill", "Project", "Note")}
CONTROL = ("failures", "last10", "uniform", "with-empty")
ORDER = [*GROUPS, *CONTROL, *NAMES]
KEYS = ("frustration", "confusion", "engagement", "both_ce", "both_cf", "during",
        "clear_frustration", "no_next", "no_plan_success", "plan_success",
        "next_uncertain", "success_clear", "no_success_clear", "success_uncertain")


def mean(values):
    x = tuple(values)
    return sum(x, F(0)) / len(x)


def facts(intervals, i):
    item = intervals[i]
    f = item.emotions
    confused, engaged, unhappy = (key in f for key in ("confusion", "engagement", "frustration"))
    following = i + 1 < len(intervals)
    uncertain = following and intervals[i + 1].until_prompt
    success = following and any(e[1:3] == ("plan", 1) for e in intervals[i + 1].events)
    bits = (unhappy, confused, engaged, confused and engaged, confused and unhappy,
            item.intervention, unhappy and not item.intervention,
            not following, following and not success, success, uncertain,
            success and not uncertain, following and not success and not uncertain,
            success and uncertain)
    assert len(KEYS) == len(bits)
    return dict(zip(KEYS, bits))


def top(evaluations):
    selections = {}
    for name, rows in evaluations.items():
        maximum = max(rows.values())
        choices = {i for i, val in rows.items() if val == maximum}
        selections[name] = {i: F(1, len(choices)) for i in choices}
    for name, members in GROUPS.items():
        # Choose one of three fixed functions uniformly. Split its top ties.
        mixture = defaultdict(F)
        for method in members:
            for i, mass in selections[method].items():
                mixture[i] += mass / len(members)
        selections[name] = dict(mixture)
    assert all(sum(t.values()) == 1 for t in selections.values())
    return selections


def apply(intervals, functions, earlier=False):
    # No outcomes, help logs, dates or absolute times are passed to any ranker.
    ev = {i: x.events for i, x in enumerate(intervals)}
    if earlier:
        ev = {i: tuple(e for e in xs if e[0] > 0) for i, xs in ev.items()}
    eligible = {i: x for i, x in ev.items() if x}
    if not eligible:
        return None
    scores = {
        "failures": {i: sum(e[2] == -1 for e in xs) for i, xs in eligible.items()},
        "last10": {i: sum(e[2] == -1 and e[0] <= 10 for e in xs) for i, xs in eligible.items()},
        "uniform": dict.fromkeys(eligible, 0),
        "with-empty": dict.fromkeys(ev, 0),
    }
    for name, rank in functions.items():
        scores[name] = {i: rank(xs) for i, xs in eligible.items()}
    return top(scores)


def evaluate(intervals, selected):
    outcomes = [facts(intervals, i) for i in range(len(intervals))]
    scored = {}
    for name, weights in selected.items():
        vals = {k: sum(prob * outcomes[i][k] for i, prob in weights.items()) for k in KEYS}
        vals["options"] = len(weights)
        vals["first"] = outcomes[min(weights)]["frustration"]
        vals["last"] = outcomes[max(weights)]["frustration"]
        vals["low"] = int(vals["frustration"] == 1)
        vals["high"] = int(vals["frustration"] > 0)
        scored[name] = vals
    for name, members in GROUPS.items():
        # Within each rule's top set only. Do not allow a choice among the three rules.
        for column in ("first", "last", "low", "high"):
            scored[name][column] = mean(scored[x][column] for x in members)
    return scored


def distribution(values):
    # Conditional on this exact sample, independently draw one of the tied
    # choices per session. This is a sensitivity to selection, not a player model.
    law = {0: F(1)}
    for x in values:
        new = defaultdict(F)
        for k, mass in law.items():
            new[k] += mass * (1 - x)
            new[k + 1] += mass * x
        law = {k: mass for k, mass in new.items() if mass}
    assert sum(law.values()) == 1
    return law


def summarize(records, counts):
    functions = rules()
    samples, sets, versions = [], [], []
    removed = []
    for version, intervals in records:
        choices = apply(intervals, functions)
        if choices is None:
            continue
        samples.append(evaluate(intervals, choices))
        sets.append(choices)
        versions.append(version)
        alt = apply(intervals, functions, earlier=True)
        if alt is not None:
            removed.append(evaluate(intervals, alt))
    counts["eligible_sessions"] = len(samples)
    counts["no_frustration_option"] = sum(r["uniform"]["high"] == 0 for r in samples)
    counts["positive_only_sessions"] = sum(r["uniform"]["low"] == 1 for r in samples)
    scores = [["policy", "n", "multiple", "mixed", "low_total", "high_total", "first_total", "last_total",
               "frustration_total", "rate", "percent"]]
    effects = [["policy", "reference", "wins", "ties", "losses", "difference", "min_drop_one",
                "max_drop_one", "difference_pp"]]
    reasons = [["policy", *KEYS]]
    strata = [["sample", "n", "policy", "frustration_total", "rate"]]
    law = [["policy", "hits", "probability"]]
    for name in ORDER:
        batch = [r[name] for r in samples]
        n = len(batch)
        total = lambda key: sum((v[key] for v in batch), F(0))
        q = [v["frustration"] for v in batch]
        scores.append([name, n, sum(v["options"] > 1 for v in batch), sum(0 < x < 1 for x in q),
                       *(total(k) for k in ("low", "high", "first", "last", "frustration")),
                       mean(q), f"{100 * float(mean(q)):.3f}"])
        reasons.append([name, *(total(k) for k in KEYS)])
        for other in ("failures", "uniform", "last10"):
            if other == name:
                continue
            diff = [v[name]["frustration"] - v[other]["frustration"] for v in samples]
            omission = [(sum(diff) - d) / (n - 1) for d in diff]
            effects.append([name, other, sum(x > 0 for x in diff), diff.count(0), sum(x < 0 for x in diff),
                            mean(diff), min(omission), max(omission), f"{100 * float(mean(diff)):.3f}"])
        for scope in sorted(set(versions)) + ["before-second"]:
            subsample = removed if scope == "before-second" else [
                s for k, s in zip(versions, samples) if k == scope
            ]
            values = [s[name]["frustration"] for s in subsample]
            strata.append([scope, len(subsample), name, sum(values), mean(values)])
        if name in ("failures", "last10"):
            law.extend([name, k, p] for k, p in sorted(distribution(q).items()))

    agree = [["methods", "sessions", "same_top_set", "same_expected_outcome"]]
    for group in [NAMES, *GROUPS.values(), *combinations(NAMES, 2)]:
        same = sum(all(t[group[0]].keys() == t[k].keys() for k in group[1:]) for t in sets)
        identical = sum(len({t[k]["frustration"] for k in group}) == 1 for t in samples)
        agree.append([",".join(group), len(samples), same, identical])
    return {
        "scores": scores, "contrasts": effects, "contexts": reasons, "agreement": agree,
        "coverage": [["count", "value"], *sorted(counts.items())], "strata": strata, "ties": law,
    }


def save(rows, create):
    for name, table in rows.items():
        assert len({len(r) for r in table}) == 1
        path = HERE / (name + ".tsv")
        if create:
            with path.open("x", newline="", encoding="utf8") as f:
                csv.writer(f, delimiter="\t", lineterminator="\n").writerows(table)
        with path.open(encoding="utf8", newline="") as f:
            assert list(csv.reader(f, delimiter="\t")) == [list(map(str, r)) for r in table], name


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path, help="raw CSV folder from v1")
    cli.add_argument("--prefix", default="", help="optional filename prefix")
    cli.add_argument("--write", action="store_true", help="create new tables exclusively")
    args = cli.parse_args()
    results = summarize(*read(args.folder, args.prefix))
    save(results, args.write)
    print("Seven aggregate tables agree with the frozen proposals and source data.")
