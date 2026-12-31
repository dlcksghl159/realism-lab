"""Audit synchronized steering, landing and text traces using the portable reader."""
from __future__ import annotations

import argparse
import csv
import io
import math
import re
import sys
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parents[1] / "skills/realism-lab/scripts"
sys.path.insert(0, str(SCRIPTS))
import slices


def require(ok, message="Check the source trace"):
    if not ok:
        raise ValueError(message)


def read(name):
    with (HERE.parent / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def grouped(items, *labels):
    runs = {}
    for row in items:
        key = tuple(row[k] for k in labels)
        runs.setdefault(key, []).append(row)
    return runs


def tsv(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def header(*labels):
    return ("case", "step", "draw", "pick", *labels)


def flag(value):
    return "-" if value is None else str(int(value))


def as_rows(table):
    return [r for run in table[2].values() for r in run.values()]


def boat(which, contract):
    result = []
    runs = grouped(read("rowing/" + which + "-keys"), "input", "rule")
    require(len(runs) == {"course": 7, "transfer": 8}[which])
    for (path, rule), trace in runs.items():
        case = ".".join([which, path, rule])
        require([int(row["t"]) for row in trace] == list(range(1, 57)))
        due = next(int(r["t"]) for r in trace if int(r["draw_step"]) >= 10)
        chosen = {14, 32, due}
        if len(chosen) < 3:
            chosen.add(37)
        require(due in (10, 18) and len(chosen) == 3)
        number = down = fired = 0
        for row in trace:
            t = int(row["t"])
            draw = int(row["draw_step"])
            event = row["events"]
            require(event == "-" or re.fullmatch(r"(?:[RLHB][*+-])+", event))
            pressed = False
            for key, change in re.findall(r"([RLHB])([*+-])", event):
                if key == "B":
                    if change == "+":
                        require(not down)
                        number += 1
                        down, pressed = number, True
                    elif change == "-":
                        require(down)
                        down = 0
                    else:
                        require(down)
            expected = 0
            if t >= 32 and not fired and down and (contract == "hold" or pressed):
                expected = fired = down
            if t > 40:
                require(expected == 0 and int(row["consumed"]) == 0, "Late activation")
            if not 10 <= t <= 40:
                continue

            require(draw == (9 if t < due else t))
            if t == 10:
                require((path == "free") == (not down))
                require(int(row["denied"]) == down)
            if t == due and path != "free":
                missed = row["pixel_flag"] == "0"
                if missed:
                    require((path, rule, due) == ("tap-timer", "fresh", 18))
                    require(all(r["pixel_flag"] == "0" for r in trace if int(r["t"]) > t))
            else:
                missed = None
            steering = int(row["move"]) != 8 * float(row["axis"])
            activation = int(row["consumed"]) != expected
            result.append((case, t, int(draw == t), int(t in chosen),
                           flag(steering), flag(activation), flag(missed)))

    if which == "course":
        a, b = runs["long", "hold"], runs["release", "queue"]
        different = {k for k in a[0] if any(x[k] != y[k] for x, y in zip(a, b))}
        require(different == {"input", "rule", "events", "release", "held"})
        require(a[31]["held"] == "1" and b[31]["held"] == "0" and a[31]["consumed"] == "1")
        require(all(r["bonus"] == "12" for r in runs["again", "fresh"][40:42]))
    return result


def distance(a, b):
    return abs((a - b + 180) % 360 - 180)


def pier(loaded):
    target = -170 if loaded else 60
    source = "loaded" if loaded else "frames"
    result = [header("actor", "facing", "position")]
    for (scene, mode), rows in grouped(read("landfall/" + source), "scene", "mode").items():
        if scene not in (("loaded",) if loaded else ("jump", "aim")):
            require(scene in ("turn", "wrap", "refuse"))
            continue
        require([int(row["tick"]) for row in rows] == list(range(25)))
        for tick, row in enumerate(rows):
            actor = distance(float(row["actor"]), target)
            err = distance(float(row["drawn"]), target)
            miss = math.hypot(float(row["x"]) - .2, float(row["z"]) - .5)
            require(abs(err - float(row["error_deg"])) < 2e-6 and abs(miss - float(row["miss_m"])) < 2e-6)
            result.append((scene + "." + mode, tick, "-", int(tick in (0, 1, 12)), flag(actor > 1),
                           flag(err > 1) if actor <= 1 else "-", flag(miss > .01)))
    require(len(result) == 1 + 25 * (3 if loaded else 13))
    return result


def sign(view):
    issues = "cached end interpolate project backing".split()
    order = "start move inside scroll hold".split()
    result = [header(*issues)]
    dropped = 0
    for row in read("caret/" + view):
        kind, scale, step = row["trial"].split("-")
        require(row["view"] == view and scale in ("1", "2"))
        if kind == "edge":
            dropped += 1
            continue
        require(kind in ("fixed", "move") and row["visible"] == "1")
        j = order.index(step)
        result.append((".".join([view, kind, scale]), j, "-", int(j in (1, 2, 3)),
                       *(flag(float(row[k]) > .5) for k in issues)))
    require(dropped == (8 if view == "flat" else 0))
    require(len(result) == 21)
    return result


def inputs():
    for contract in ("fresh", "hold"):
        labels = header("steering", "activation", "signal")
        a = boat("course", contract)
        b = boat("transfer", contract)
        for label, group in (("all", a + b), ("course", a), ("transfer", b)):
            yield label + "-" + contract, [labels] + group
    for loaded in (False, True):
        yield ("loaded" if loaded else "pier"), pier(loaded)
    for view in ("flat", "turn"):
        yield view, sign(view)


def compact(d):
    return ",".join(map(str, d.values()))


def census(table, n):
    # Direct count over independent case–issue pairs. Any n-subset other
    # than one drawn entirely from clean slots sees at least one failure.
    issues, steps, runs = table
    size = len(steps)
    total = 0
    for run in runs.values():
        for i in range(len(issues)):
            k = sum(row.values[i] == "1" for row in run.values())
            total += math.comb(size, n) - math.comb(size - k, n)
    return total


def audit_signals():
    # Count what a general review would sacrifice to look at every signal.
    good = (10, 18)
    for contract in ("fresh", "hold"):
        raw = [header("steering", "activation", "signal")]
        raw += boat("course", contract) + boat("transfer", contract)
        table = slices.load(io.StringIO(tsv(raw)))
        top = 0
        tied = []
        for t in table[1]:
            if t in good:
                continue
            keep = set(good + (t,))
            summary = slices.score(table, lambda r: r.step in keep)
            require(summary["reviewed_opportunities"]["signal"] == 14)
            value = summary["case_issue_pairs"]
            if value > top:
                tied, top = [], value
            if value == top:
                tied.append(t)
        require(top == (5 if contract == "fresh" else 9) and tied == [32])
        full = slices.score(table, lambda r: True)["case_issue_pairs"]
        best = []
        for t in range(10, 41):
            if t not in (18, 32):
                rec = slices.score(table, lambda r: r.step in (18, 32, t))
                if rec["case_issue_pairs"] == full:
                    best.append(t)
                    require(rec["reviewed_opportunities"]["signal"] == 3)
        require(best == [14, 15, 16, 17])
    rows = read("rowing/course-keys") + read("rowing/transfer-keys")
    last = [r for r in rows if r["t"] == "40"]
    require(sum(r["pixel_white"] != r["pixel_red"] for r in last) == 8)


def outputs():
    expected = {
        "all-fresh": (6, 1, 1, 0, 1, 6),
        "all-hold": (10, 1, 1, 0, 1, 10),
        "pier": (10, 8, 5, 2, 10, 10),
        "loaded": (1, 1, 1, 0, 1, 1),
        "flat": (10, 2, 10, 10, 10, 10),
        "turn": (14, 2, 14, 14, 14, 14),
    }
    tables = {}
    totals = [("set", "plan", "cases", "rows", "new", "held", "untracked", "pairs", "leaders", "issues",
               "affected", "fail_rows", "unresolved", "reviewed", "eligible")]
    positions = [("set", "step", "pairs", "leaders", "affected", "reviewed", "eligible")]
    bounds = [("set", "budget", "choices", "same_leaders", "partial", "disjoint", "none",
               "example_best", "example_worst", "found_pairs", "frequency")]
    for group, rows in inputs():
        text = tsv(rows)
        if group == "all-fresh":
            tables[SCRIPTS / "slices.tsv"] = text
        if group in ("all-hold", "loaded", "pier", "flat", "turn"):
            tables[HERE / f"{group}.tsv"] = text
        table = slices.load(io.StringIO(text))
        issues, steps, runs = table
        reports = {plan: slices.score(table, pick) for plan, pick in slices.schedules(steps)}
        for plan, report in reports.items():
            d = report["draws"]
            totals.append((group, plan, len(runs), report["rows"], d["new"], d["held"], d["untracked"],
                           report["case_issue_pairs"], ",".join(report["leaders"]) or "-",
                           ",".join(issues), *(compact(report[k]) for k in (
                               "affected_cases", "failing_rows", "unresolved_cases",
                               "reviewed_opportunities", "eligible_opportunities"))))
        if group in expected:
            require(expected[group] == tuple(q["case_issue_pairs"] for q in reports.values()), group)
        if group in ("all-fresh", "all-hold"):
            require(reports["all"]["draws"] == {"new": 441, "held": 24, "untracked": 0})
            for plan, signals in (("spaced", 11), ("script", 14)):
                r = reports[plan]
                require(r["draws"] == {"new": 42, "held": 3, "untracked": 0})
                require(r["reviewed_opportunities"]["signal"] == signals)
            require(reports["all"]["failing_rows"]["steering"] == 28)
            require(reports["all"]["leaders"] == ["activation"])
        if group in ("flat", "turn"):
            def separates(times):
                return any(row.values[0] != row.values[1] and row.step in times for row in as_rows(table))

            require([t for t in steps if separates([t])] == [1])
            for key, selector in slices.schedules(steps):
                separation = slices.contrast(table, selector, ["cached", "end"])
                require(separation["only_second_fails"] == 0)
                require(separation["only_first_fails"] == (2 if key in ("all", "script") else 0))
            require(sum(separates(triple) for triple in combinations(steps, 3)) == 6)
            if group == "turn":
                require(all(row.values[1] == row.values[2] for row in as_rows(table)))
        for t in steps:
            r = slices.score(table, lambda row: row.step == t)
            positions.append((group, t, r["case_issue_pairs"], ",".join(r["leaders"]) or "-",
                              compact(r["affected_cases"]), compact(r["reviewed_opportunities"]),
                              compact(r["eligible_opportunities"])))
        for n in (1, 3):
            result = slices.common(table, n)
            dist = result["reviewed_pairs_histogram"]
            ranks = result["leader_sets"]
            require(sum(k * v for k, v in dist.items()) == census(table, n))
            require(sum(ranks.values()) == sum(dist.values()) == math.comb(len(steps), n))
            if group.startswith("all-"):
                require(ranks == ({"same": 1, "disjoint": 23, "none": 7} if n == 1 else
                                  {"same": 435, "disjoint": 4025, "none": 35}))
                if n == 3:
                    require(dist[expected[group][0]] == 4)
            for retained, frequency in dist.items():
                bounds.append((group, n, result["sets"], *(ranks.get(k, 0) for k in (
                    "same", "partial", "disjoint", "none")),
                    ",".join(map(str, result["first_best_in_hindsight"][1])),
                    ",".join(map(str, result["first_worst_in_hindsight"][1])), retained, frequency))
    audit_signals()
    tables[HERE / "totals.tsv"] = tsv(totals)
    tables[HERE / "singles.tsv"] = tsv(positions)
    tables[HERE / "choices.tsv"] = tsv(bounds)
    return tables


def main(write=False):
    for path, text in outputs().items():
        if write:
            path.write_text(text, encoding="utf-8", newline="\n")
        require(path.read_text(encoding="utf-8") == text, path.name + " changed")
    print("Matched the boat, pier and sign tables for every shared single and triple.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Regenerate the tables and skill sample")
    main(parser.parse_args().write)
