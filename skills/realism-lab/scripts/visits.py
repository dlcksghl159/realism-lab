"""Rank binary play observations by incident count, affected IDs and observed rate.

Use local anonymous keys. A case might be a particular view of a room, a
control layout or a warning. Each ID can have at most one result per case.
Use another case for another opportunity. '?' and absent rows are unknown.
"""

import argparse
from collections import defaultdict
import csv
from fractions import Fraction
import json
from pathlib import Path
import re
import sys


FIELDS = ("unit", "case", "group", "error")
TOKEN = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,79}")
METRICS = ("errors", "affected", "rate")


def completions(ranges):
    """If every cell is a possible binary visit, bound the set of tied winners.

    Groups use disjoint cases. We can fill every gap in one group with 1 and
    the rest with 0, or the reverse. No independence or sampling model.
    """
    bounds = {}
    for i, metric in enumerate(METRICS):
        lows = {g: v[0][i] for g, v in ranges.items()}
        highs = {g: v[1][i] for g, v in ranges.items()}
        floor = max(lows.values())
        top = max(highs.values())
        # A group can win alone even if its own upper bound exceeds its lower.
        top_names = [g for g, h in highs.items() if h == top]
        sole = top_names[0] if len(top_names) == 1 else None
        runner = max((v for g, v in highs.items() if g != sole), default=0)
        bounds[metric] = {
            "possible": [g for g, v in highs.items() if v >= floor],
            "guaranteed": [g for g, v in lows.items() if v >= (runner if g == sole else top)],
        }
    return bounds


def rank_visits(rows, *, matched=False, split=False, bounds=False):
    """Consume mappings once. Return a JSON-compatible aggregate with all ties."""
    labels = {}
    pairs = {}
    units = set()
    for line, row in enumerate(rows, 2):
        if not isinstance(row, dict) or set(row) != set(FIELDS):
            raise ValueError(f"Row {line} needs exactly unit, case, group and error.")
        unit, key, label, bit = (row[k] for k in FIELDS)
        if not all(isinstance(x, str) and TOKEN.fullmatch(x) for x in (unit, key, label)):
            raise ValueError(f"Invalid anonymous code on row {line}. See the guide.")
        if bit not in ("0", "1", "?"):
            raise ValueError(f"Expected 0, 1 or ? on row {line}.")
        if (unit, key) in pairs:
            raise ValueError(f"Repeated unit and case on row {line}. Use distinct opportunities.")
        if labels.setdefault(key, label) != label:
            raise ValueError(f"One case belongs to different groups on row {line}.")
        units.add(unit)
        pairs[unit, key] = bit
    if not pairs:
        raise ValueError("No observations.")
    expected = len(units)
    group_cases = defaultdict(set)
    for key, label in labels.items():
        group_cases[key if split else label].add(key)
    if matched:
        complete = defaultdict(int)
        for (unit, _), bit in pairs.items():
            complete[unit] += bit != "?"
        units = {u for u in units if complete[u] == len(labels)}
        if not units:
            raise ValueError("No IDs observed on all listed cases.")
    counts = defaultdict(int)
    observed_by_unit = defaultdict(int)
    hits = defaultdict(int)
    affected = defaultdict(set)
    for (unit, key), bit in pairs.items():
        if unit not in units or bit == "?":
            continue
        group = key if split else labels[key]
        counts[group] += 1
        if bounds:
            observed_by_unit[group, unit] += 1
        if bit == "1":
            hits[group] += 1
            affected[group].add(unit)
    values = {}
    result = []
    fully_clear = defaultdict(int)
    ranges = {}
    for (group, unit), n in observed_by_unit.items():
        if n == len(group_cases[group]) and unit not in affected[group]:
            fully_clear[group] += 1
    for name, cases in sorted(group_cases.items()):
        n = counts[name]
        rate = Fraction(hits[name], n) if n else None
        if n:
            values[name] = (hits[name], len(affected[name]), rate)
        result.append({
            "name": name,
            "cases": sorted(cases),
            "observed": n,
            "unobserved_cells": len(units) * len(cases) - n,
            "errors": hits[name],
            "affected": len(affected[name]),
            "rate": str(rate) if rate is not None else None,
        })
        if bounds:
            cells = len(units) * len(cases)
            worst = hits[name] + cells - n
            ranges[name] = (
                (hits[name], len(affected[name]), Fraction(hits[name], cells)),
                (worst, len(units) - fully_clear[name], Fraction(worst, cells)),
            )
            result[-1]["if_all_cells_possible"] = {
                key: [str(lo), str(hi)] if key == "rate" else [lo, hi]
                for key, lo, hi in zip(METRICS, *ranges[name])
            }
    leaders = {}
    for i, metric in enumerate(METRICS):
        high = max((x[i] for x in values.values()), default=None)
        leaders[metric] = [k for k, x in values.items() if x[i] == high]
    report = {"provided_ids": expected, "included_ids": len(units), "leaders": leaders, "groups": result}
    if bounds:
        report["if_all_cells_possible"] = completions(ranges)
    return report


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("file", type=Path, help="UTF-8 tab-separated file")
    cli.add_argument("--matched", action="store_true", help="retain IDs observed in every case")
    cli.add_argument("--split", action="store_true", help="show individual cases instead of grouping")
    cli.add_argument("--bounds", action="store_true", help="assume every empty cell could be 0 or 1")
    args = cli.parse_args()
    try:
        with args.file.open(newline="", encoding="utf-8-sig") as f:
            table = csv.DictReader(f, delimiter="\t", strict=True)
            if tuple(table.fieldnames or []) != FIELDS:
                raise ValueError("Expected these tab-separated columns in order: unit, case, group, error.")
            data = rank_visits(table, matched=args.matched, split=args.split, bounds=args.bounds)
        json.dump(data, sys.stdout, indent=2)
        print()
    except (OSError, csv.Error, ValueError) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    main()
