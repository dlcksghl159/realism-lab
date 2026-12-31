"""Compare the repair priorities left by different samples of a game trace.

Use anonymous case codes and aligned steps. Keep event and draw timing separate.
This reads one local UTF-8 TSV. It never makes a network request.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from collections import Counter
from dataclasses import dataclass
from itertools import combinations
from pathlib import Path


@dataclass(frozen=True)
class Row:
    case: str
    step: int
    draw: str
    pick: bool
    values: str


def check(condition, message):
    if not condition:
        raise ValueError(message)


def label(s):
    return re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}", s) is not None


def load(stream):
    reader = csv.reader(stream, delimiter="\t", quoting=csv.QUOTE_NONE)
    fields = next(reader, [])
    check(fields[:4] == ["case", "step", "draw", "pick"], "Expected case, step, draw, pick, then issue columns")
    check(len(fields) == len(set(fields)) and 5 <= len(fields) <= 68, "Use 1–64 distinct issue names")
    check(all(label(v) for v in fields[4:]), "Use short ASCII codes for issue columns")
    issues = fields[4:]
    runs = {}
    for i, parts in enumerate(reader, 2):
        check(len(parts) == len(fields), f"Wrong column count on line {i}")
        case, step, draw, pick, *answers = parts
        check(label(case) and re.fullmatch("[0-9]{1,12}", step), f"Invalid case or integer step on line {i}")
        check(draw in ("1", "0", "-") and pick in ("1", "0"), f"Invalid draw or pick on line {i}")
        check(all(v in ("1", "0", "-", "?") for v in answers), f"Expected 1, 0, ? or - on line {i}")
        step = int(step)
        run = runs.setdefault(case, {})
        check(step not in run, f"Duplicate case and step on line {i}")
        run[step] = Row(case, step, draw, pick == "1", "".join(answers))
    check(runs, "No cases")
    steps = sorted(next(iter(runs.values())))
    check(all(sorted(run) == steps for run in runs.values()), "Align the steps in every case, using ? for unknown")
    return issues, steps, runs


def leaders(counts):
    first = max(counts.values())
    return sorted(k for k, v in counts.items() if v == first and v)


def score(table, selected):
    """Count each case with a known failure once per issue. Give unreviewed opportunities their own column."""
    issues, steps, runs = table
    totals = {k: 0 for k in issues}
    unknown = totals.copy()
    eligible = totals.copy()
    checked = totals.copy()
    failed = totals.copy()
    cost = Counter()
    lengths = []
    for run in runs.values():
        rows = [(row, selected(row)) for row in run.values()]
        opened = [row for row, keep in rows if keep]
        cost.update(row.draw for row in opened)
        lengths.append(len(opened))
        for idx, key in enumerate(issues):
            values = [row.values[idx] if keep else "?" for row, keep in rows if row.values[idx] != "-"]
            totals[key] += "1" in values
            unknown[key] += "1" not in values and "?" in values
            eligible[key] += len(values)
            checked[key] += len(values) - values.count("?")
            failed[key] += values.count("1")
    return {
        "rows": sum(lengths),
        "per_case": [min(lengths), max(lengths)],
        "draws": {"new": cost["1"], "held": cost["0"], "untracked": cost["-"]},
        "affected_cases": totals,
        "unresolved_cases": unknown,
        "reviewed_opportunities": checked,
        "eligible_opportunities": eligible,
        "failing_rows": failed,
        "case_issue_pairs": sum(totals.values()),
        "leaders": leaders(totals),
    }


def schedules(steps):
    """Odd windows have one middle. Preserve both real samples in an even window."""
    def at(*values):
        return lambda row: row.step in values

    if len(steps) % 2:
        middle = [("middle", steps[len(steps) // 2])]
    else:
        middle = [("lower", steps[len(steps) // 2 - 1]), ("upper", steps[len(steps) // 2])]
    yield "all", lambda row: True
    yield "first", at(steps[0])
    for name, value in middle:
        yield name, at(value)
    yield "last", at(steps[-1])
    if len(steps) >= 3:
        for name, value in middle:
            suffix = "" if name == "middle" else "_" + name
            yield "spaced" + suffix, at(steps[0], value, steps[-1])
    yield "script", lambda row: row.pick


def common(table, n):
    """Enumerate common step sets using one bit per case, separately for each issue."""
    issues, steps, runs = table
    check(n in (1, 3) and len(steps) >= n, "Too few common positions")
    if n == 3:
        check(len(steps) <= 85, "For triples use 85 or fewer positions, or ask for a specific set with --at")
    reference = score(table, lambda row: True)
    lead = reference["leaders"]
    full = reference["case_issue_pairs"]
    masks = {}
    for t in steps:
        bitmap = [0] * len(issues)
        for slot, run in enumerate(runs.values()):
            for i, value in enumerate(run[t].values):
                if value == "1":
                    bitmap[i] |= 1 << slot
        masks[t] = bitmap
    distribution = Counter()
    priority = Counter()
    best = worst = None
    for picked in combinations(steps, n):
        masks_now = list(masks[picked[0]])
        for t in picked[1:]:
            for i, bits in enumerate(masks[t]):
                masks_now[i] |= bits
        counts = {key: bits.bit_count() for key, bits in zip(issues, masks_now)}
        current = leaders(counts)
        if not current:
            priority["none"] += 1
        elif current == lead:
            priority["same"] += 1
        elif set(current).isdisjoint(lead):
            priority["disjoint"] += 1
        else:
            priority["partial"] += 1
        found = sum(counts.values())
        distribution[found] += 1
        if best is None or found > best[0]:
            best = (found, picked)
        if worst is None or found < worst[0]:
            worst = (found, picked)
    return {
        "sets": sum(distribution.values()),
        "reviewed_pairs_histogram": dict(sorted(distribution.items())),
        "leader_sets": dict(sorted(priority.items())),
        "all_known_pairs_in_full_trace": full,
        "first_best_in_hindsight": best,
        "first_worst_in_hindsight": worst,
    }


def contrast(table, selected, names):
    """Can two alternative implementations be told apart on the same opportunities?"""
    issues, steps, runs = table
    check(len(names) == 2 and len(set(names)) == 2 and set(names).issubset(issues),
          "Pass exactly two distinct issue columns to --contrast")
    a, b = map(issues.index, names)
    differing = set()
    counts = Counter()
    for step in steps:
        for run in runs.values():
            row = run[step]
            pair = row.values[a] + row.values[b]
            if "-" in pair:
                counts["inapplicable"] += 1
            elif not selected(row) or "?" in pair:
                counts["unknown"] += 1
            else:
                counts[pair] += 1
                if pair in ("10", "01"):
                    differing.add(step)
    return {
        "columns": names,
        "only_first_fails": counts["10"], "only_second_fails": counts["01"],
        "both_fail": counts["11"], "both_pass": counts["00"],
        "unreviewed_or_unknown": counts["unknown"], "inapplicable": counts["inapplicable"],
        "steps_showing_a_difference": sorted(differing),
    }


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, help="UTF-8 TSV. See references/visits.md")
    parser.add_argument("--at", help="Open just these integer steps per case, e.g. 10,25,40")
    parser.add_argument("--enumerate", action="store_true", help="Compare all common singles and triples")
    parser.add_argument("--contrast", help="Compare two alternative methods at the same steps, e.g. cached,end")
    args = parser.parse_args()
    try:
        with args.file.open("r", encoding="utf-8-sig", newline="") as f:
            table = load(f)
        _, steps, runs = table
        plans = list(schedules(steps))
        if args.at is not None:
            pieces = args.at.split(",")
            check(all(re.fullmatch("[0-9]{1,12}", v) for v in pieces), "Use a comma-separated set of steps")
            custom = set(map(int, pieces))
            check(len(custom) == len(pieces) and custom.issubset(steps), "Use distinct steps present in the trace")
            plans = [("custom", lambda row: row.step in custom)]
        result = {
            "cases": len(runs), "steps_per_case": len(steps),
            "reviews": {name: score(table, pick) for name, pick in plans}
        }
        if args.contrast is not None:
            for name, pick in plans:
                result["reviews"][name]["contrast"] = contrast(table, pick, args.contrast.split(","))
        if args.enumerate:
            result["singles"] = common(table, 1)
            if len(steps) >= 3:
                result["triples"] = common(table, 3)
        print(json.dumps(result, indent=2))
    except (ValueError, OSError, csv.Error) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    run()
