"""Compare interval providers with independent integer and polar references."""

import argparse
from collections import Counter
import gzip
import json

from arc_score import cases as polar, entry_ns
from windows import FAMILIES, N, SCHEDULES, HERE

METHODS = ("callback", "priority", "entries", "parts", "strike")
PROBES = ("24", "60", "144", "interval", "refined")
ISSUES = ("end", "query", "order", "precision")
DECISIONS = ("parry", "body", "clear")


def read(name):
    return json.loads(gzip.decompress((HERE / (name + ".json.gz")).read_bytes()))


def check_trace(trace):
    for i, event in enumerate(trace):
        if (len(event) != 4 or any(type(v) is not int for v in event)
                or not 0 <= event[0] < 256 or not 0 <= event[1] < 3
                or any(v < 0 for v in event[2:]) or (event[1] < 2 and i != len(trace) - 1)):
            raise ValueError("Bad event")


def damage(trace):
    return sorted(v[2] for v in trace if v[1] == 2)


def terminal(trace):
    if trace and trace[-1][1] < 2:
        return trace[-1][1:3]


def new_counts():
    return dict(trace=0, damage=0, terminal=0, reversal=0, reverse_trace=0)


def score(truth, runs, n=N):
    if len(runs) != n:
        raise ValueError("Number of fixtures")
    totals = {k: new_counts() | dict(switch=0, first=None) for k in METHODS}
    by_type = {k: {v: 0 for v in METHODS} for k in FAMILIES}
    by_time = {k: [new_counts() for _ in SCHEDULES] for k in METHODS}
    for i, (expected, fixture) in enumerate(zip(truth, runs, strict=True)):
        check_trace(expected)
        wanted, stop = damage(expected), terminal(expected)
        if len(fixture) != len(SCHEDULES):
            raise ValueError("Schedules")
        for period, row in enumerate(fixture):
            for m, (name, pair) in enumerate(zip(METHODS, row, strict=True)):
                a, b = pair
                check_trace(a)
                check_trace(b)
                t = totals[name]
                error = a != expected
                tail = b != expected
                info = dict(trace=error, damage=damage(a) != wanted, terminal=terminal(a) != stop,
                            reversal=a != b, reverse_trace=tail)
                for key, val in info.items():
                    t[key] += val
                    by_time[name][period][key] += val
                by_type[FAMILIES[i % len(FAMILIES)]][name] += error
                if error and t["first"] is None:
                    t["first"] = [i, period, expected, a]
        for m, name in enumerate(METHODS):
            if any(part[m][0] != fixture[0][m][0] for part in fixture[1:]):
                totals[name]["switch"] += 1
    return dict(rows=n * len(SCHEDULES), totals=totals, schedule=by_time, family=by_type)


def verify_probes(rows):
    valid = {}
    for i, row in enumerate(polar()):
        entry = entry_ns(*row[:5])
        if entry is not None and 1_000_000 <= entry <= (row[0] - 1) * 1_000_000:
            valid[i] = entry
    if len(rows) != len(valid) * 3:
        raise ValueError("Guard rows")
    seen = set()
    for i, ns, shift, *rest in rows:
        if valid.get(i) != ns or (i, shift) in seen or len(rest) != 5 or shift not in [-0.1, 0, 0.1]:
            raise ValueError("Invalid first contact row")
        seen.add((i, shift))
        if any(k not in DECISIONS for k in rest[:3]):
            raise ValueError("Invalid frame test")
        for item in rest[3:]:
            if item is None:
                continue
            outcome, samples, at = item
            if outcome not in (*DECISIONS, *ISSUES) or type(samples) is not int or samples < 2:
                raise ValueError("Invalid trace")
            if (outcome in ("parry", "body")) != (at is not None):
                raise ValueError("Invalid timestamp")
        if not rest[3] or (rest[3][0] in ISSUES) != (rest[4] is not None):
            raise ValueError("Retry policy")
    return len(valid)

def gates(rows):
    valid = verify_probes(rows)
    summary = {}
    for delta, label in ((-0.1, "before"), (0.1, "after"), (0, "equal")):
        expected = "body" if delta > 0 else "parry"
        log = {}
        for i, name in enumerate(PROBES):
            found = Counter()
            first_wrong = first_pending = None
            count = total_work = retries = 0
            for actor, ns, shift, *row in rows:
                if shift != delta:
                    continue
                if i < 3:
                    result = row[i]
                else:
                    result = (row[i] or row[3])[0]
                    total_work += row[3][1]
                    if i == 4 and row[i]:
                        retries += 1
                        total_work += row[4][1]
                count += 1
                found[result] += 1
                if result in ISSUES:
                    if first_pending is None:
                        first_pending = [actor, result]
                elif result != expected and first_wrong is None:
                    first_wrong = [actor, result]
            if count != valid:
                raise ValueError("Bad denominator")
            pending = sum(found[k] for k in ISSUES)
            log[name] = dict(wrong=count - found[expected] - pending, pending=pending,
                             first_wrong=first_wrong, first_pending=first_pending, work=total_work,
                             retries=retries, outcomes=dict(sorted(found.items())))
        summary[label] = log
    return dict(geometries=valid, rows=len(rows), scores=summary)


def compute():
    events = score(read("window-truth"), read("window-runs"))
    guard = gates(read("parry-runs"))
    decision = events["totals"]["strike"]
    accepted = not (
        decision["trace"] or decision["reverse_trace"]
        or any(guard["scores"][side]["refined"]["wrong"] for side in ("before", "after"))
    )
    return dict(events=events, guard=guard, accepted=accepted)


if __name__ == "__main__":
    command = argparse.ArgumentParser()
    command.add_argument("--write", action="store_true")
    args = command.parse_args()
    meta = compute()
    path = HERE / "windows.json"
    if args.write:
        path.write_bytes((json.dumps(meta, indent=2) + "\n").encode())
    elif meta != json.loads(path.read_bytes()):
        raise SystemExit("Guard or event results changed")
    for name, row in meta["events"]["totals"].items():
        print(name, [row[k] for k in (*new_counts(), "switch")])
    for tag, rows in meta["guard"]["scores"].items():
        print(tag, {k: [v["wrong"], v["pending"]] for k, v in rows.items()})
    print("Meets stated criterion", meta["accepted"])
