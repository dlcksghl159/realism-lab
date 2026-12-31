"""Reproduce aggregate held-out results using the published scorer and 48 public files."""
from __future__ import annotations

import argparse
from collections import Counter
import csv
from fractions import Fraction as F
import io
from pathlib import Path
from statistics import mean, median

import compare
import paths
import records

HERE = Path(__file__).resolve().parent


def shown(value):
    return "NA" if value is None else f"{float(value):.6f}"


def pct(n, d):
    return shown(100 * n / d if d else None)


def points(value):
    return shown(100 * value if value is not None else None)


def table(rows):
    stream = io.StringIO()
    writer = csv.DictWriter(stream, list(rows[0]), delimiter="\t", lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return stream.getvalue()


def groups(results):
    main = results["main"]
    for name, part in results.items():
        yield name, part, (0, 1), len(part) if name == "agreement" else 960
    for key, choices in (("radius", (20, 50)), ("ring", (100, 300)), ("spoke", records.TEST)):
        for value in choices:
            numbers = {n for n, x in paths.LAYOUT.items()
                       if x.spoke in records.TEST and getattr(x, key) == value}
            yield f"{key}_{value}", [r for r in main if r.number in numbers], (0, 1), 48*len(numbers)
    for k, name in enumerate(("minus", "plus")):
        yield "side_" + name, main, (k,), 960


def macro(totals, field, denominator, j):
    values = [F(getattr(t, field)[j], getattr(t, denominator))
              for t in totals if getattr(t, denominator)]
    return (len(values), points(mean(values) if values else None))


def summarize(name, rows, sides, scheduled):
    counts = compare.count(rows, sides)
    individuals = [compare.count([r for r in rows if r.person == i], sides) for i in range(48)]
    goals = [r.goal for r in rows]
    decoys = [r.decoys[i] for r in rows for i in sides]
    g, d = Counter(e.label for e in goals), Counter(e.label for e in decoys)
    people_goal = {r.person for r in rows if r.goal.marks[0] is not None}
    people_decoy = {r.person for r in rows if any(r.decoys[i].marks[0] is not None for i in sides)}
    measured = d["through"] + d["back"] + d["graze"]
    if counts.excursions != g["excursion"] or counts.entries != measured + d["unobserved"] + d["skipped"]:
        raise ValueError("Inconsistent denominators")
    visits = dict(group=name, scheduled=scheduled, valid=len(rows), people=len({r.person for r in rows}),
                  no_goal_people=48-len(people_goal), no_decoy_people=48-len(people_decoy),
                  disagree=sum(r.end_disagrees for r in rows),
                  outside_presses=sum(r.outside_presses for r in rows),
                  trials_with_outside_press=sum(r.outside_presses > 0 for r in rows),
                  goal_absent=g["absent"], goal_started=g["started"], clean=g["clean"],
                  shallow=g["shallow"], excursions=g["excursion"],
                  goal_skipped=sum(e.skipped for e in goals),
                  excursion_skipped=sum(e.skipped and e.label == "excursion" for e in goals),
                  decoy_copies=len(decoys), decoy_absent=d["absent"], decoy_started=d["started"],
                  decoy_entries=counts.entries, decoy_skipped=d["skipped"], through=d["through"],
                  back=d["back"], graze=d["graze"], unobserved_exit=d["unobserved"], measured=measured)
    scores, equal_people, timing = [], [], []
    differences, reference = counts.differences(), counts.reference()
    for j, rule in enumerate(paths.RULES):
        common = dict(group=name, rule=rule)
        exposed = counts.distance[j]
        scores.append(dict(**common, caught=counts.hits[j], missed=counts.excursions-counts.hits[j],
                           catch_pct=pct(counts.hits[j], counts.excursions), alarms=counts.alarms[j],
                           alarm_pct=pct(counts.alarms[j], counts.entries), clean_flags=counts.clean_flags[j],
                           clean_pct=pct(counts.clean_flags[j], counts.clean),
                           difference_pp=points(differences[j] if differences else None),
                           strongest=paths.RULES[reference] if reference is not None else "NA",
                           scatter_lead_pp=points(counts.lead()), exposed_r=shown(exposed),
                           exposure_pct=pct(exposed, counts.distance[0]),
                           mean_exposed_r=shown(exposed/measured if measured else None)))
        n, catch = macro(individuals, "hits", "excursions", j)
        k, alarm = macro(individuals, "alarms", "entries", j)
        c, clean = macro(individuals, "clean_flags", "clean", j)
        equal_people.append(dict(**common, catch_defined=n, catch_missing=48-n, catch_pct=catch,
                                 alarm_defined=k, alarm_missing=48-k, alarm_pct=alarm,
                                 clean_defined=c, clean_missing=48-c, clean_pct=clean))
        caught = [e.marks[j] for e in goals if e.label == "excursion" and e.marks[j] is not None]
        moves = [m.moving_steps for m in caught]
        gf = [e.marks[j] for e in goals if e.marks[j] is not None]
        df = [e.marks[j] for e in decoys if e.marks[j] is not None]
        by_label = Counter(e.label for e in decoys if e.marks[j] is not None)
        timing.append(dict(**common, goal_flags=len(gf), per100_goals=pct(len(gf), scheduled),
                           shallow_flags=sum(e.label == "shallow" and e.marks[j] is not None for e in goals),
                           goal_no_motion=sum(m.moving_steps == 0 for m in gf),
                           exit_next_sample=sum(m.next_sample_exits for m in caught),
                           moves1=moves.count(1), moves2=moves.count(2), moves3=moves.count(3),
                           moves4=moves.count(4), moves5plus=sum(x >= 5 for x in moves),
                           moving_sum=sum(moves), mean_moves=shown(mean(moves) if moves else None),
                           median_moves=shown(median(moves) if moves else None),
                           decoy_flags=len(df), per100_copies=pct(len(df), scheduled*len(sides)),
                           decoy_no_motion=sum(m.moving_steps == 0 for m in df),
                           through_flags=by_label["through"], back_flags=by_label["back"],
                           graze_flags=by_label["graze"], unobserved_flags=by_label["unobserved"]))
    return visits, scores, equal_people, timing


def sensitivity(results, audit):
    rows = results["main"]
    people, directions = compare.omissions(rows)
    low, high, undefined = compare.bootstrap(rows)
    valid = [x for x in people if x is not None]
    output = dict(people_omitted=len(people), people_defined=len(valid),
                  people_positive=sum(x > 0 for x in valid),
                  people_min_pp=points(min(valid, default=None)), people_max_pp=points(max(valid, default=None)))
    for spoke, lead in directions.items():
        output[f"omit_spoke_{spoke}_pp"] = points(lead)
    output.update(resamples=5000, undefined=undefined, p05_pp=points(low), p95_pp=points(high))
    output["missing_bound_pp"] = points(compare.conservative(compare.count(rows), 960-len(rows)))
    geo = results["segments"]
    for unit in ("goal", "minus", "plus"):
        def get(r):
            return r.goal if unit == "goal" else r.decoys[0 if unit == "minus" else 1]

        pairs = [(get(a), get(b)) for a, b in zip(rows, geo)]
        output[unit + "_added_entries"] = sum(not a.entered and b.entered for a, b in pairs)
        output[unit + "_earlier_skips"] = sum(a.entered and b.skipped for a, b in pairs)
    for key, value in compare.decision(results, unresolved=bool(audit["unknown_key"])).items():
        output["pass_" + key] = int(value)
    return [dict(check=key, value=value) for key, value in output.items()]


def crossed(rows):
    """Exploratory joint breakdown added after seeing the planned ring split."""
    result = []
    for i, (ring, radius) in enumerate(paths.BLOCKS):
        cell = [r for r in rows if (r.number-1)//9 == i]
        t = compare.count(cell)
        for j, name in enumerate(paths.RULES):
            result.append(dict(block=i+1, ring=ring, radius=radius, rule=name, trials=len(cell),
                               excursions=t.excursions, caught=t.hits[j], catch_pct=pct(t.hits[j], t.excursions),
                               entries=t.entries, alarms=t.alarms[j], alarm_pct=pct(t.alarms[j], t.entries),
                               clean=t.clean, clean_flags=t.clean_flags[j], clean_pct=pct(t.clean_flags[j], t.clean),
                               difference_pp=points(t.differences()[j] if t.differences() else None)))
    return table(result)


def generate(trials, audit):
    results = compare.compare(trials)
    status = "valid missing extra_copies identical conflicting invalid unknown_key empty disagree".split()
    status.extend(key for key in sorted(audit) if key not in status)
    checks = [dict(check=k, value=audit[k]) for k in status]
    checks.extend(sensitivity(results, audit))
    visits, scores, people, timing = [], [], [], []
    for group in groups(results):
        v, s, m, t = summarize(*group)
        visits.append(v)
        scores.extend(s)
        people.extend(m)
        timing.extend(t)
    tables = {"visits.tsv": table(visits), "scores.tsv": table(scores), "people.tsv": table(people),
              "timing.tsv": table(timing), "sensitivity.tsv": table(checks), "layouts.tsv": crossed(results["main"])}
    return tables, results


def public_test():
    trials, audit = records.load(records.listing()[32:], records.TEST)
    if len({(t.person, t.number) for t in trials}) != len(trials):
        raise ValueError("Repeated held-out trial")
    if any(not 0 <= t.person < 48 or (t.number-1) % 9 + 1 not in (2, 3, 6, 7, 8) for t in trials):
        raise ValueError("Trial outside held-out panel")
    return trials, audit


def verify(tables):
    for name, text in tables.items():
        if (HERE / name).read_text(encoding="utf-8") != text:
            raise ValueError(f"Reproduction differs in {name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Create six new summary files once")
    args = parser.parse_args()
    tables, _ = generate(*public_test())
    if args.write:
        for name, text in tables.items():
            with (HERE / name).open("x", encoding="utf-8", newline="\n") as output:
                output.write(text)
    else:
        verify(tables)
    print(tables["sensitivity.tsv"], end="")
