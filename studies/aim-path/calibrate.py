"""Calibrate from the first 32 public files and four designated spokes only."""
from __future__ import annotations

import argparse
from collections import Counter
import csv
from decimal import Decimal as D, ROUND_HALF_EVEN, localcontext
import io
from itertools import combinations, groupby
from pathlib import Path

import paths
import records

HERE = Path(__file__).resolve().parent
RULES = paths.RULES[1:]


def recount(trials):
    """Independent visit grouping and pairwise cosines for calibration scores."""
    labels = Counter()
    events = []
    for trial in trials:
        if (trial.number-1) % 9 + 1 not in (1, 4, 5, 9) or not 0 <= trial.person < 32:
            raise ValueError("Trial outside calibration partition")
        distance = [abs(p - trial.target) for p in trial.path]
        runs = [list(run) for _, run in groupby(distance, key=lambda r: r <= trial.radius)]
        if not runs or len(runs) == 1 and runs[0][0] > trial.radius:
            labels["absent"] += 1
        elif runs[0][0] <= trial.radius:
            labels["started"] += 1
        elif len(runs) == 2:
            labels["clean"] += 1
        elif 4 * max(runs[2]) < 5 * trial.radius:
            labels["shallow"] += 1
        else:
            labels["excursion"] += 1
            k = len(runs[0])
            with localcontext() as ctx:
                ctx.prec = 55
                steps = []
                for i in range(max(1, k-7), k+1):
                    a, b = trial.path[i-1:i+1]
                    x = D(str(b.real)) - D(str(a.real))
                    y = D(str(b.imag)) - D(str(a.imag))
                    steps.append((x, y, (x**2 + y**2).sqrt()))
                lengths = [l for x, y, l in steps]
                moving = [s for s in steps if s[2]]
                n = len(moving)
                total = D(n)
                for (x, y, length), (a, b, size) in combinations(moving, 2):
                    total += 2 * (x*a + y*b) / (length*size)
                scatter = 1 - max(D(0), total).sqrt()/n if n else D(0)
                short = -sum(lengths) / len(lengths)
                slow = D(0)
                if len(steps) >= 3:
                    slow = (sum(lengths) - sum(lengths[-2:])) / (len(steps)-2) - sum(lengths[-2:])/2
                events.append(tuple(value.quantize(D("0.000001"), rounding=ROUND_HALF_EVEN)
                                    for value in (scatter, short, slow)))
    return labels, events


def tsv(header, rows):
    stream = io.StringIO()
    out = csv.writer(stream, delimiter="\t", lineterminator="\n")
    out.writerow(header)
    out.writerows(rows)
    return stream.getvalue()


def inspect_ties(trials, goals):
    # Added after observing the calibration cutoff. This changes no threshold.
    counts = Counter()
    for trial, goal in zip(trials, goals):
        if goal.label != "excursion":
            continue
        end = next(i for i, p in enumerate(trial.path) if abs(p - trial.target) <= trial.radius)
        if paths.recent(trial.path, end)[0] != 0:
            continue
        points = trial.path[max(0, end-8):end+1]
        with localcontext() as ctx:
            ctx.prec = 60
            steps = [(D(str(b.real)) - D(str(a.real)), D(str(b.imag)) - D(str(a.imag)))
                     for a, b in zip(points, points[1:]) if a != b]
            counts["eight_moving"] += len(steps) == 8
            counts["endpoint_agrees"] += not trial.end_disagrees
            if len(steps) < 2:
                counts["insufficient"] += 1
                continue
            x, y = steps[0]
            aligned = all(x*b == y*a and x*a + y*b > 0 for a, b in steps[1:])
            counts["collinear" if aligned else "rounded"] += 1
    print("Exploratory check within zero scatter")
    for key in ("insufficient", "collinear", "rounded", "eight_moving", "endpoint_agrees"):
        print(key, counts[key])


def calibration():
    trials, audit = records.calibration()
    labels, checks = recount(trials)
    observed = list(paths.training_scores(trials))
    if checks != observed:
        raise ValueError("Independent calibration scores disagree")
    limits = paths.cutoffs(observed)
    goals = [paths.event(t.path, t.target, t.radius, limits) for t in trials]
    if Counter(goal.label for goal in goals) != labels:
        raise ValueError("Independent first visit counts disagree")
    inspect_ties(trials, goals)
    m = len(observed)
    rank = (4*m + 4) // 5
    rows = []
    if limits is not None:
        for i, (rule, cutoff) in enumerate(zip(RULES, limits)):
            column = [r[i] for r in checks]
            higher = sum(x > cutoff for x in column)
            equal = column.count(cutoff)
            flagged = sum(goal.marks[1+i] is not None for goal in goals if goal.label == "excursion")
            if not higher < rank <= higher + equal == flagged:
                raise ValueError("Cutoff rank or ties disagree")
            rows.append([rule, f"{cutoff:.6f}", m, rank, higher, equal, flagged])
    head = "signal cutoff excursions rank higher tied caught".split()
    counts = [("scheduled", 512), ("people_scheduled", 32),
              ("people_valid", len({t.person for t in trials})),
              ("people_excursion", len({t.person for t, g in zip(trials, goals) if g.label == "excursion"}))]
    status = "valid missing extra_copies identical conflicting invalid unknown_key empty disagree".split()
    counts.extend((key, audit[key]) for key in status)
    counts.extend((key, audit[key]) for key in sorted(audit) if key not in status)
    counts.extend((key, labels[key]) for key in ("absent", "started", "clean", "shallow", "excursion"))
    return {"cutoffs.tsv": tsv(head, rows), "calibration.tsv": tsv(["measure", "count"], counts)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Create the two calibration summaries once")
    options = parser.parse_args()
    tables = calibration()
    for name, contents in tables.items():
        print(contents, end="")
        if options.write:
            with (HERE / name).open("x", encoding="utf-8", newline="\n") as output:
                output.write(contents)
        elif (HERE / name).read_text(encoding="utf-8") != contents:
            raise ValueError(f"Stored summary differs in {name}")
