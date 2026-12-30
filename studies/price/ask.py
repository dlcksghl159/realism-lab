"""Pick up to two tests from a small TSV of replayed cases. Uses only the standard library."""

import argparse
import csv
from dataclasses import dataclass
from fractions import Fraction
from pathlib import Path


@dataclass(frozen=True)
class Case:
    weight: int
    actions: frozenset[str]
    readings: dict[str, str]


def table(lines):
    rows = list(csv.reader(lines, delimiter="\t"))
    if len(rows) < 3:
        raise ValueError("Include column names, one cost row and at least one case")
    header, fees, *body = rows
    if header[:3] != ["case", "weight", "actions"] or fees[:3] != ["cost", "", ""]:
        raise ValueError("Use the first two rows of menu.tsv as the template")
    names = header[3:]
    if (
        not body
        or not names
        or len(set(header)) != len(header)
        or any(not n.strip() or n.strip() != n for n in names)
    ):
        raise ValueError("Need cases and distinct named tests")
    if any(len(row) != len(header) for row in rows):
        raise ValueError("Give every row the same number of tab-separated fields")
    costs = dict(zip(names, map(int, fees[3:]), strict=True))
    if min(costs.values()) <= 0:
        raise ValueError("Give every test a positive integer cost")
    cases = {}
    for key, weight, labels, *answers in body:
        actions = frozenset(label.strip() for label in labels.split(","))
        if (
            not key.strip()
            or key.strip() != key
            or key in cases
            or int(weight) < 1
            or "" in actions
            or "?" in actions
        ):
            raise ValueError(f"Check the case name, positive integer weight and actions in {key!r}")
        if any(not s.strip() or s.strip() != s for s in answers):
            raise ValueError(f"Use a short answer or ? in {key!r}")
        cases[key] = Case(int(weight), actions, dict(zip(names, answers, strict=True)))
    return costs, list(cases.values())


def shared(group):
    return tuple(sorted(frozenset.intersection(*(c.actions for c in group))))


def split(group, name):
    children = {}
    for case in group:
        value = case.readings[name]
        if value == "?":
            return {}  # Never use a missing answer to isolate a case.
        children.setdefault(value, []).append(case)
    return children


def search(prices, cases, setup=0, cap=None):
    if setup < 0 or (cap is not None and cap < 0):
        raise ValueError("Use nonnegative costs and limits")
    if shared(cases):
        return [(Fraction(0), 0, None, ())]
    fees = {name: cost + setup for name, cost in prices.items()}
    total = sum(c.weight for c in cases)
    plans = []
    for first, fee in fees.items():
        children = split(cases, first)
        if not children:
            continue
        spent = total * fee
        peak = fee
        path = []
        for answer, group in children.items():
            options = shared(group)
            if options:
                path.append((answer, options, ()))
                continue
            feasible = []
            for name, extra in fees.items():
                tails = split(group, name)
                if tails and all(shared(tail) for tail in tails.values()):
                    feasible.append((extra, name))
            if not feasible:
                break
            price = min(f for f, _ in feasible)
            spent += price * sum(c.weight for c in group)
            peak = max(peak, fee + price)
            path.append((answer, (), tuple(k for f, k in feasible if f == price)))
        else:
            if cap is None or peak <= cap:
                plans.append((Fraction(spent, total), peak, first, path))
    if not plans:
        return []
    lowest = min(row[0] for row in plans)
    return [row for row in plans if row[0] == lowest]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("menu", nargs="?", type=Path, default=Path(__file__).with_name("menu.tsv"))
    cli.add_argument("--setup", type=int, default=0, help="Added cost per request")
    cli.add_argument("--cap", type=int, help="Maximum total cost on any path")
    args = cli.parse_args()
    try:
        with args.menu.open(encoding="utf-8-sig", newline="") as f:
            prices, cases = table(f)
        plans = search(prices, cases, args.setup, args.cap)
    except (OSError, ValueError, csv.Error) as exc:
        cli.error(str(exc))
    if not plans:
        print("No two-test plan meets the limit with known readings. Add evidence.")
    for mean, peak, name, path in plans:
        if name is None:
            print("Already shared", ", ".join(shared(cases)))
            continue
        print(f"Try {name} first. Mean {mean}, maximum {peak}.")
        for value, actions, seconds in path:
            if actions:
                print(f"  {value} -> try {', '.join(actions)}")
            else:
                print(f"  {value} -> read {' or '.join(seconds)}")
                group = split(cases, name)[value]
                for second in seconds:
                    for v, child in split(group, second).items():
                        print(f"    {second} {v} -> try {', '.join(shared(child))}")


if __name__ == "__main__":
    main()
