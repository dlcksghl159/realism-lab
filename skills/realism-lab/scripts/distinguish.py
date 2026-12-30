"""Pick a small set of game checks that distinguish known explanations.

Read a tab-separated table. Columns are test, family, clean and alternatives.
A cell is a discrete observation. Use ? for an unavailable reading. Only
observed differences separate cases. No package, network or project scan.
"""

import argparse
import csv
from dataclasses import dataclass
from itertools import combinations
import json
from math import comb
from pathlib import Path
import sys


@dataclass(frozen=True)
class Item:
    name: str
    family: str
    readings: tuple[str, ...]


@dataclass(frozen=True)
class Table:
    cases: tuple[str, ...]
    items: tuple[Item, ...]


def read(stream) -> Table:
    rows = csv.reader(stream, delimiter="\t", strict=True)
    header = next(rows, [])
    if len(header) < 4 or header[:3] != ["test", "family", "clean"]:
        raise ValueError("Start with test, family, clean and one or more alternatives")
    cases = tuple(header[2:])

    def valid(s):
        return s and s.strip() == s and s.isprintable()

    if len(set(header)) != len(header) or not all(valid(x) and x != "?" for x in cases):
        raise ValueError("Use distinct case names")
    seen = set()
    items = []
    for line, cells in enumerate(rows, 2):
        if len(cells) != len(header) or not all(map(valid, cells)):
            raise ValueError(
                f"Line {line} needs {len(header)} fields with ? for unknown readings"
            )
        name, family, *values = cells
        if name in seen or "?" in (name, family):
            raise ValueError(f"Check the name or family on line {line}")
        seen.add(name)
        items.append(Item(name, family, tuple(values)))
    if not items:
        raise ValueError("Include one or more observations")
    return Table(cases, tuple(items))


class Panel:
    """Score unweighted, fixed-size panels. The row order breaks ties for display."""

    metrics = ("sum", "alarms", "pairs", "surviving")

    def __init__(self, table: Table):
        self.table = table
        self.pairs = list(combinations(range(len(table.cases)), 2))
        # The pairs containing the clean version come first.
        self.alarms = (1 << (len(table.cases) - 1)) - 1
        self.masks = []
        for item in table.items:
            v = item.readings
            self.masks.append(
                sum(
                    1 << bit
                    for bit, (i, j) in enumerate(self.pairs)
                    if v[i] != v[j] and v[i] != "?" and v[j] != "?"
                )
            )

    def combined(self, selection):
        together, families, total = 0, {}, 0
        for k in selection:
            family = self.table.items[k].family
            mask = self.masks[k]
            total += (mask & self.alarms).bit_count()
            together |= mask
            families[family] = families.get(family, 0) | mask
        return together, families, total

    def scores(self, selection):
        together, groups, total = self.combined(selection)
        worst = together.bit_count()
        for removed in groups:
            remaining = 0
            for name, mask in groups.items():
                if name != removed:
                    remaining |= mask
            worst = min(worst, remaining.bit_count())
        return total, (together & self.alarms).bit_count(), together.bit_count(), worst

    def missing(self, selection):
        covered = self.combined(selection)[0]
        cases = self.table.cases
        return [
            (cases[a], cases[b])
            for k, (a, b) in enumerate(self.pairs)
            if not (covered & (1 << k))
        ]

    def options(self, count):
        if not 1 <= count <= len(self.masks):
            raise ValueError(
                "Budget must be between one and the number of available checks"
            )
        return combinations(range(len(self.masks)), count)

    def example(self, selection):
        return [self.table.items[i].name for i in selection]

    def summarize(self, count):
        results = []
        for metric in self.metrics:
            results.append(dict(goal=metric, score=-1, ties=0))
        for selected in self.options(count):
            values = self.scores(selected)
            for i, record in enumerate(results):
                if values[i] < record["score"]:
                    continue
                if values[i] > record["score"]:
                    record.update(
                        score=values[i],
                        ties=0,
                        low=list(values),
                        high=list(values),
                        example=self.example(selected),
                        unresolved=self.missing(selected),
                    )
                record["ties"] += 1
                for j, value in enumerate(values):
                    record["low"][j] = min(record["low"][j], value)
                    record["high"][j] = max(record["high"][j], value)
        for rec in results:
            for key in ("low", "high"):
                rec[key] = dict(zip(self.metrics, rec[key], strict=True))
        return {
            "budget": count,
            "panels": comb(len(self.masks), count),
            "alternatives": len(self.table.cases) - 1,
            "all_pairs": len(self.pairs),
            "unknown_cells": sum(item.readings.count("?") for item in self.table.items),
            "unresolved_with_every_test": self.missing(range(len(self.masks))),
            "goals": results,
        }


def describe(result):
    yield f"{result['panels']} panels of {result['budget']} checks"
    yield f"{result['alternatives']} alternatives, {result['all_pairs']} pairs, {result['unknown_cells']} unknown readings"
    yield "Sum counts individual alarms. Alarms counts distinct alternatives."
    yield "Pairs counts all separated pairs. Surviving drops the worst whole family."
    for row in result["goals"]:
        low, high = row["low"], row["high"]
        yield ""
        yield f"{row['goal']} = {row['score']} across {row['ties']} best panels"
        yield "  " + "  ".join(f"{k} {low[k]}-{high[k]}" for k in Panel.metrics)
        yield "  First set in source order - " + ", ".join(row["example"])
        if row["unresolved"]:
            yield "  Still tied here - " + ", ".join(
                f"{a}/{b}" for a, b in row["unresolved"]
            )
    stuck = result["unresolved_with_every_test"]
    if stuck:
        yield ""
        yield "Add a different observation for " + ", ".join(
            f"{a}/{b}" for a, b in stuck
        )
    yield "Use a new condition to check the choice. An unmodeled cause could fit the same pattern."


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    parser.add_argument(
        "--budget", type=int, required=True, help="number of equal-cost checks"
    )
    parser.add_argument("--json", action="store_true")
    parser.add_argument(
        "--count", action="store_true", help="show the number of subsets before scoring"
    )
    args = parser.parse_args()
    try:
        with args.file.open(encoding="utf-8-sig", newline="") as f:
            table = read(f)
        if not 1 <= args.budget <= len(table.items):
            raise ValueError("Choose a positive budget that fits the table")
        if args.count:
            print(comb(len(table.items), args.budget))
            return
        report = Panel(table).summarize(args.budget)
    except (OSError, ValueError, csv.Error) as e:
        parser.error(str(e))
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(*describe(report), sep="\n")


if __name__ == "__main__":
    main()
