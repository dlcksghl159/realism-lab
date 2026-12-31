#!/usr/bin/env python3
"""Could one game check per case beat the alternatives? No results needed."""

import argparse
from collections import Counter
import csv
from itertools import combinations
from math import comb
from pathlib import Path


def read_rows(path, first, exact=False):
    with Path(path).open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f, delimiter="\t", strict=True)
        header = next(reader, [])
        if (header[:3] != first or len(set(header)) != len(header)
                or any(not k or k != k.strip() for k in header)
                or (len(header) != 3 if exact else len(header) < 4)):
            end = "" if exact else " and one or more named alternatives"
            raise ValueError(f"{path} needs columns {', '.join(first)}{end}")
        rows = []
        for row in reader:
            if len(row) != len(header) or any(not s or s.strip() != s for s in row):
                raise ValueError(f"Check fields in {path} at line {reader.line_num}")
            rows.append(row)
    return header, rows


def load(plan, results=None):
    header, rows = read_rows(plan, ["case", "group", "choice"])
    offered = {r[0]: set(r[2:]) for r in rows}
    if not rows or len(rows) != len(offered):
        raise ValueError("Give every case a unique identifier and supply at least one case")
    scores = {}
    if results is not None:
        _, observations = read_rows(results, ["case", "question", "result"], exact=True)
        for unit, test, value in observations:
            key = (unit, test)
            if key in scores or test not in offered.get(unit, ()):
                raise ValueError(f"Unknown or repeated observation for {key}")
            if value not in ("0", "1", "?"):
                raise ValueError(f"Expected 0, 1 or ? for {key}")
            scores[key] = None if value == "?" else int(value)
    return header, rows, scores


def resistant(totals, omit):
    """The smallest signed margin left after omitting at most omit groups."""
    hits = sorted((v for v in totals.values() if v > 0), reverse=True)
    return sum(totals.values()) - sum(hits[:omit])


def openings(rows, scores, omit, budget):
    """Can favorable results for k whole cases settle the comparison?"""
    if type(budget) is not int or budget < 0:
        raise ValueError("Use a nonnegative number of cases")
    floors = [Counter() for _ in rows[0][3:]]
    updates = {}
    for case, group, chosen, *alternatives in rows:
        changes = []
        a = scores.get((case, chosen))
        for i, rival in enumerate(alternatives):
            if chosen == rival:
                continue
            b = scores.get((case, rival))
            floors[i][group] += (0 if a is None else a) - (1 if b is None else b)
            gain = (a is None) + (b is None)
            if gain:
                changes.append((i, group, gain))
        if changes:
            updates[case] = changes
    k = min(len(updates), budget)
    count = comb(len(updates), k)
    if count > 200000 or count * (len(rows) + 1) * len(floors) > 12000000:
        raise ValueError("Exact budget search is too large. Use --cases to examine disagreements.")
    best = first = None
    ties, positive, must = 0, 0, set()
    for picked in combinations(updates, k):
        bounds = [v.copy() for v in floors]
        for case in picked:
            for i, group, delta in updates[case]:
                bounds[i][group] += delta
        value = min(resistant(v, omit) for v in bounds)
        positive += value > 0
        if best is None or value > best:
            best, first, ties, must = value, picked, 1, set(picked)
        elif value == best:
            ties += 1
            must.intersection_update(picked)
    return {"eligible": len(updates), "examined": count, "size": k, "can_settle": positive, "best": best, "ties": ties,
            "first": first, "required": tuple(s for s in first if s in must)}


def review(plan, results=None, omit=1, budget=None):
    """Return exact intervals if every unknown case and question can vary freely."""
    header, rows, scores = load(plan, results)
    return _review(header, rows, scores, omit, budget)


def _review(header, rows, scores, omit, budget):
    if type(omit) is not int or omit < 0:
        raise ValueError("Use a nonnegative number of groups")
    comparisons = []
    for col, rival in enumerate(header[3:], 3):
        lower, upper = Counter(), Counter()
        differing, unknown = [], []
        for row in rows:
            unit, group, chosen = row[:3]
            alternative = row[col]
            # A shared observation cancels even if we never learn its value.
            if chosen == alternative:
                continue
            differing.append(unit)
            a, b = scores.get((unit, chosen)), scores.get((unit, alternative))
            if a is None or b is None:
                unknown.append(unit)
            lower[group] += (0 if a is None else a) - (1 if b is None else b)
            upper[group] += (1 if a is None else a) - (0 if b is None else b)
        comparisons.append({
            "alternative": rival, "different": differing, "unresolved": unknown,
            "raw": (sum(lower.values()), sum(upper.values())),
            "after": (resistant(lower, omit), resistant(upper, omit)),
        })
    # Setting unknown choices to 1 and other questions to 0 realizes every
    # upper bound together. Reverse the assignment for all lower bounds.
    joint = tuple(min(c["after"][i] for c in comparisons) for i in (0, 1))
    return {"cases": len(rows), "groups": len({r[1] for r in rows}),
            "omit": omit, "comparisons": comparisons, "joint": joint,
            "budget": None if budget is None else openings(rows, scores, omit, budget)}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("plan", type=Path, help="TSV with case, group, choice and alternative columns")
    cli.add_argument("--results", type=Path, help="Optional TSV of case, question and result (0, 1, ?)")
    cli.add_argument("--omit", type=int, default=1, help="Maximum groups to omit together, default 1")
    cli.add_argument("--budget", type=int, help="Test whether opening this many whole cases could settle it")
    cli.add_argument("--cases", action="store_true", help="Show unresolved disagreements by case")
    args = cli.parse_args()
    try:
        data = review(args.plan, args.results, args.omit, args.budget)
    except (ValueError, OSError, csv.Error) as error:
        cli.error(str(error))
    print(data["cases"], "cases,", data["groups"], "groups. Omit up to", args.omit)
    print("Margin = warnings found by choice minus warnings found by alternative.")
    for c in data["comparisons"]:
        print(c["alternative"], "different", len(c["different"]), "unresolved", len(c["unresolved"]),
              "margin", c["raw"], "worst after omission", c["after"])
        if args.cases:
            print("  Cases with unresolved differences", ", ".join(c["unresolved"]) or "none")
    low, high = data["joint"]
    print("Worst margin over all alternatives and allowed omissions", (low, high))
    if high <= 0:
        print("Strict advantage impossible with this plan and the known results.")
    elif low > 0:
        print("Strict advantage holds for every completion under these assumptions.")
    else:
        print("A strict advantage is possible. Unresolved results could change the decision.")
    if data["budget"] is not None:
        report = data["budget"]
        print("Assume ideal answers for the selected cases and the worst elsewhere.")
        print("Open", report["size"], "of", report["eligible"], "relevant cases. Best margin", report["best"])
        print("Sets that could establish a lead", report["can_settle"])
        print("Top sets", report["ties"], "of", report["examined"])
        print("First in file order", ", ".join(report["first"]) or "none")
        print("In every top set", ", ".join(report["required"]) or "none")


if __name__ == "__main__":
    main()
