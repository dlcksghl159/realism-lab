"""Recompute selection, transfer, compound cases and tied ranges. Python 3.10+."""

import argparse
import csv
import io
from collections import Counter
from itertools import combinations, product
from math import isfinite
from pathlib import Path
from statistics import mean
import sys


HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parents[1] / "skills" / "realism-lab" / "scripts"
sys.dont_write_bytecode = True
sys.path.insert(0, str(SCRIPTS))
from distinguish import Panel, read, Item, Table  # noqa: E402
from figure import figure  # noqa: E402


def check(ok, note):
    if not ok:
        raise ValueError(note)


def load():
    with (SCRIPTS / "distinguish.tsv").open(encoding="utf8") as f:
        base = read(f)
    with (HERE / "observed.tsv").open(encoding="utf8") as f:
        first = list(csv.reader(f, delimiter="\t"))
    with (HERE / "follow-up.tsv").open(encoding="utf8") as f:
        second = list(csv.reader(f, delimiter="\t"))
    check(len(first) == 16 * 37 + 1 and len(second) == 18 * 37 + 1, "Number of rows")
    check(tuple(first[0][9:]) == tuple(second[0][3:-1]) == base.cases, "Cases")
    check(
        len(base.items) == 16 and len(base.cases) == 11 and second[0][-1] == "compound",
        "Expected fields",
    )
    samples = [(1030, 726, 24, 65, 0, 0)]
    for shape, rate, s, angle in product(
        [(390, 347), (1376, 612)], (12, 30, 60), (17, 54, 86), (0, 60)
    ):
        samples.append((*shape, rate, s, angle, 0.071))
    names = [(a.name, a.family) for a in base.items] + [
        ("stopped", "park"),
        ("behind", "trace"),
    ]
    shots = []
    for i, params in enumerate(samples):
        values = []
        for j, meta in enumerate(names):
            row = second[18 * i + j + 1]
            check(
                len(row) == 15 and row[0] == str(i) and tuple(row[1:3]) == meta,
                "Wrong case alignment",
            )
            if j < 16:
                data = first[16 * i + j + 1]
                check(
                    [data[0], *data[7:]] == row[:-1]
                    and tuple(map(float, data[1:7])) == params,
                    "Changed base",
                )
            ns = tuple(map(float, row[3:]))
            check(
                ns[0] == 0 and all(isfinite(x) and x >= 0 for x in ns),
                "Invalid displacement",
            )
            if i == 0 and j < 16:
                check(
                    tuple(str(int(x > 2)) for x in ns[:-1]) == base.items[j].readings,
                    "Wrong cut",
                )
            values.append(ns)
        shots.append(values)
    return base, names, samples, shots


def models(shots, threshold):
    # Transpose the table into one bit pattern per version. Unlike the
    # installed tool, this check uses tuples of outputs, not pair masks.
    return [
        [
            sum((x > threshold) << j for j, x in enumerate(case))
            for case in zip(*rows, strict=True)
        ]
        for rows in shots
    ]


def separation(signals):
    distinct = len(signals) * (len(signals) - 1) // 2
    for n in Counter(signals).values():
        distinct -= n * (n - 1) // 2
    return distinct


def matches(on, expected):
    if not on:
        return 3
    if len(on) > 1:
        return 2
    return 0 if on[0] == expected else 1


def direct(bits, choice, names):
    sources = {names[j][1] for j in choice}
    joined = sum(1 << j for j in choice)
    signals = [v & joined for v in bits[:-1]]
    survive = min(
        separation(
            [v & sum(1 << j for j in choice if names[j][1] != family) for v in signals]
        )
        for family in sources
    )
    return (
        sum(v.bit_count() for v in signals),
        sum(v != 0 for v in signals),
        separation(signals),
        survive,
    )


def score_transfer(choice, contexts):
    mask = sum(1 << j for j in choice)
    lookup = {}
    for i, v in enumerate(contexts[0][:-1]):
        lookup.setdefault(v & mask, []).append(i)
    pairs = hits = 0
    verdicts = [0] * 4
    novel = [0] * 4
    rows = []
    for shot in contexts[1:]:
        signals = [x & mask for x in shot[:-1]]
        coverage = separation(signals)
        alarms = sum(x != 0 for x in signals)
        correct = [0] * 4
        for j, v in enumerate(signals):
            code = matches(lookup.get(v), j)
            verdicts[code] += 1
            correct[code] += 1
        conflict = matches(lookup.get(shot[-1] & mask), -1)
        novel[conflict] += 1
        rows.append([coverage, alarms, *correct, conflict])
        hits += alarms
        pairs += coverage
    check(sum(verdicts) == 396 and sum(novel) == 36 and not novel[0], "Transfer totals")
    return [pairs, hits, *verdicts, *novel[1:]], rows


def report(names, bits, n, goal_ids, cut, write_arms):
    lines = []
    arms = []
    for goal, panels in goal_ids.items():
        check(bool(panels), goal)
        c = panels[0]
        first, trace = score_transfer(c, bits)
        other = [score_transfer(p, bits)[0] for p in panels[1:]]
        train = [direct(bits[0], p, names) for p in panels]
        pairs = [row[0] for row in [first, *other]]
        row = [
            n,
            goal,
            cut,
            len(panels),
            ",".join(names[i][0] for i in c),
            *train[0],
            min(t[2] for t in train),
            max(t[2] for t in train),
            min(pairs),
            round(mean(pairs), 4),
            max(pairs),
            *first,
        ]
        lines.append(row)
        if write_arms and goal != "random":
            arms.extend([[n, goal, cut, i, *shot] for i, shot in enumerate(trace, 1)])
    return lines, arms


def ties_audit(names, cases, panels, measured):
    """Compare every equally complete panel before and after recalibration."""
    audit = [
        [
            "set",
            "extra",
            "calibration",
            "readings",
            "right",
            "wrong",
            "ambiguous",
            "new",
            "compound_wrong",
            "compound_ambiguous",
            "compound_new",
            "wrong_names",
        ]
    ]
    errors = [["set", "extra", "calibration", "true", "match", "runs"]]
    count_events = Counter()
    models = measured[2]
    for k, choice in enumerate(panels, 1):
        for extra in [False, True]:
            tests = tuple(choice)
            if extra:
                tests += (
                    next(j for j, (key, _) in enumerate(names) if key == "tripod-x"),
                )
            mask = sum(1 << j for j in tests)
            for same in (False, True):
                label = [k, "tripod-x" if extra else "-", "local" if same else "fixed"]
                counts, novel = [0] * 4, [0] * 4
                mistakes = Counter()
                for run, shot in enumerate(models[1:], 1):
                    lookup = {}
                    reference = shot if same else models[0]
                    for j, v in enumerate(reference[:-1]):
                        lookup.setdefault(v & mask, []).append(j)
                    for j, v in enumerate(shot):
                        found = lookup.get(v & mask)
                        out = matches(found, j)
                        is_new = j == len(cases) - 1
                        (novel if is_new else counts)[out] += 1
                        if out == 0:
                            continue
                        decoded = ",".join(cases[i] for i in found) if found else "?"
                        count_events[(*label, cases[j], decoded)] += 1
                        if is_new and out == 1:
                            mistakes[decoded] += 1
                        if k == 1 and is_new and same and not extra and out == 3:
                            check(run in LOST + [18], "Unexpected local rejection")
                check(sum(counts) == 396 and sum(novel) == 36 and novel[0] == 0, label)
                check(not same or counts[1] == counts[3] == 0, "Within-view lookup")
                if not same:
                    if not extra:
                        check(
                            counts + novel[1:] == score_transfer(choice, models)[0][2:],
                            label,
                        )
                    expect = [0, 36, 0, 0] if k == 1 and not extra else [0, 0, 0, 36]
                    check(novel == expect, "Unexpected outcome for compound")
                    if k == 1:
                        check(counts[0] == 334, label)
                        check(count_events[(*label, "tangent", "clean")] == 36, label)
                elif k == 1 and not extra:
                    check(novel == [0, 31, 0, 5], label)
                audit.append(
                    [
                        *label,
                        ",".join(names[i][0] for i in tests),
                        *counts,
                        *novel[1:],
                        ",".join(f"{key}={value}" for key, value in mistakes.items())
                        or "-",
                    ]
                )
    errors += [[*label, count] for label, count in sorted(count_events.items())]
    return audit, errors


def aim_audit(names, cases, shots):
    with (HERE / "aim.tsv").open(encoding="utf8") as fp:
        table = list(csv.DictReader(fp, delimiter="\t"))
    check(len(table) == 4, "Tripod correction")
    for item in table:
        cut = int(item["px"])
        run = int(item["run"])
        value = shots[run][names.index(("tripod-lamp", "lock"))][
            cases.index(item["case"])
        ]
        check(
            item["test"] == "tripod-lamp"
            and float(item["pilot"]) > cut >= value == float(item["centered"]),
            "Tripod placement",
        )
    check(Counter(row["px"] for row in table) == {"4": 3, "2": 1}, "Aim thresholds")


def run():
    base, names, samples, shots = load()
    measured = {k: models(shots, k) for k in (1, 2, 4)}
    controls(base)
    summary = [
        [
            "candidates",
            "rule",
            "px",
            "ties",
            "first",
            "sum",
            "alarm",
            "pairs",
            "worst",
            "least_in_sample",
            "most_in_sample",
            "least_transfer",
            "mean_transfer",
            "most_transfer",
            "test_pairs",
            "test_alarm",
            "right",
            "wrong",
            "ambiguous",
            "new",
            "compound_wrong",
            "compound_ambiguous",
            "compound_new",
        ]
    ]
    conditions = [
        [
            "candidates",
            "rule",
            "px",
            "run",
            "pairs",
            "alarm",
            "right",
            "wrong",
            "ambiguous",
            "new",
            "compound",
        ]
    ]
    all_best = []
    for n in (16, 18):
        bits = measured[2]
        table = Table(
            base.cases,
            tuple(
                Item(key, fam, tuple(str(int(v > 2)) for v in shots[0][i][:-1]))
                for i, (key, fam) in enumerate(names[:n])
            ),
        )
        solver = Panel(table)
        all_panels = list(combinations(range(n), 4))
        scores = [direct(bits[0], c, names) for c in all_panels]
        for selection, s in zip(all_panels, scores, strict=True):
            check(solver.scores(selection) == s, selection)
        choices = {"random": all_panels}
        for j, goal in enumerate(Panel.metrics):
            high = max(s[j] for s in scores)
            choices[goal] = [
                a for a, s in zip(all_panels, scores, strict=True) if s[j] == high
            ]
        total = 55 - len(solver.missing(range(n)))
        for count in range(1, n + 1):
            best = [
                a for a in combinations(range(n), count) if solver.scores(a)[2] == total
            ]
            if best:
                all_best.append((n, total, count, best))
                if n == 18:
                    choices["complete"] = best
                break
        for cut in (2, 1, 4):
            lines, arms = report(names, measured[cut], n, choices, cut, True)
            summary.extend(lines)
            conditions.extend(arms)
    check(
        [(n, c, k, len(a)) for n, c, k, a in all_best] == EXPECTED,
        "Changed calibration coverage",
    )
    rejected = []
    for i, rows in enumerate(shots):
        check(rows[16][3] == 0 and rows[17][6] == 0, "Negative probe control")
        if rows[16][2] <= 2:
            rejected.append(i)
    check(rejected == LOST, "Stationary check changed")
    check(all(rows[17][5] > 2 for rows in shots), "Lost lag check")
    accepted = [["candidates", "pairs", "budget", "readings"]] + [
        [n, p, k, ",".join(names[j][0] for j in c)]
        for n, p, k, sets in all_best
        for c in sets
    ]
    first = tuple(names[j][0] for j in all_best[-1][-1][0])
    case_names = base.cases + ("compound",)
    rows = [
        {
            name: dict(zip(case_names, v, strict=True))
            for (name, _), v in zip(names, shot, strict=True)
        }
        for shot in shots
    ]
    aim_audit(names, case_names, shots)
    audit, errors = ties_audit(names, case_names, all_best[-1][-1], measured)
    table = rows[0]
    check(all(table[k]["rig"] > 2 for k in first), "A different complete pattern")
    for row in rows:
        check(all(row[k]["compound"] > 2 for k in first), "Changed unlisted case")
        check(
            row["tripod-x"]["rig"] > 2 >= row["tripod-x"]["compound"],
            "Check on a locked camera",
        )
    return {
        "panels.tsv": summary,
        "ties.tsv": audit,
        "errors.tsv": errors,
        "held.tsv": conditions,
        "smallest.tsv": accepted,
        "which.svg": figure(base.cases, table, first),
    }


EXPECTED = [(16, 53, 4, 21), (18, 55, 5, 7)]
LOST = [13, 15, 16, 17]


def controls(base):
    # Unknown samples never distinguish a pair by themselves.
    small = read(
        io.StringIO(
            "test\tfamily\tclean\tcopy\tleft\tright\n"
            "x\trig\t0\t0\t1\t?\ny\trig\t0\t0\t1\t1\nz\tlock\t0\t0\t0\t1\n"
        )
    )
    p = Panel(small)
    check(p.scores((0,)) == (1, 1, 2, 0), "Missing-data control")
    check(p.scores((0, 1)) == (3, 2, 4, 0), "Same-source control")
    check(p.scores((1, 2)) == (3, 2, 5, 3), "Drop a source")
    check(p.missing((0, 1, 2)) == [("clean", "copy")], "Duplicate clean")
    record = Panel(base).summarize(4)
    check(
        record["panels"] == 1820
        and [r["ties"] for r in record["goals"]] == [1, 1146, 21, 2],
        record,
    )
    check(
        record["unresolved_with_every_test"]
        == [("time", "place"), ("eye", "endpoint")],
        "New sensor proposals",
    )
    for bad in (
        "test\tfamily\tclean\tclean\na\tb\t0\t1\n",
        "test\tfamily\tclean\tcase\na\tb\t0\t\n",
        "test\tfamily\tclean\tcase\na\tb\t0\t1\na\tb\t1\t0\n",
    ):
        try:
            read(io.StringIO(bad))
        except ValueError:
            continue
        raise AssertionError("Invalid input accepted")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="regenerate the summary tables"
    )
    args = parser.parse_args()
    for filename, table in run().items():
        text = (
            table
            if isinstance(table, str)
            else "".join("\t".join(map(str, row)) + "\n" for row in table)
        )
        if args.write:
            (HERE / filename).write_bytes(text.encode("utf8"))
        check((HERE / filename).read_text("utf8") == text, filename)
    print("Wake panels verified, 37 views, 3 thresholds, known and compound cases")
