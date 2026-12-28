"""Check guard timings in milliseconds, retaining floating-point brackets."""

import argparse
import json
import math
from collections import Counter

from arc_score import cases
from window_score import read, HERE

TOL = 0.000000001  # ms, one picosecond for cross-language comparisons
MODES = ("strict", "witness", "us", "ns")


def analytic(duration, mm, y, d, angle, *_):
    q2 = (16 + mm) ** 2 - max(0, y - 180) ** 2
    if q2 < 0:
        return None
    s = min(max(math.sqrt(max(0, d * d - q2)), 190), 1090)
    c = (s * s + d * d - q2) / (2 * s * d)
    if c > 1:
        return None
    arc = math.acos(max(-1, c))
    first = duration * (angle + 68 - math.degrees(arc)) / 136
    return first if 1 <= first <= duration - 1 else None


def decide(trace, opening, tie):
    state, low, high, _ = trace
    if state != "hit":
        return state
    if high < opening:
        return "body"
    if low >= opening:
        return "parry"
    return "tie" if high - low <= tie else "uncertain"


def score(obj):
    offsets = obj["offsets"]
    limits = obj["limits"]
    inputs = list(cases())
    valid = {i: val for i, row in enumerate(inputs) if (val := analytic(*row)) is not None}
    if len(valid) != 3014 or list(valid) != [v[0] for v in obj["out"]]:
        raise ValueError("Case selection")
    if limits != [0.001, 0.000001] or offsets != sorted([0, *[s * float(f"1e-{i}") for s in (-1, 1)
                                                                for i in range(8)]]):
        raise ValueError("Boundary choices")
    stats = [{k: Counter(dict(wrong=0, unknown=0, ties=0, work=0, retry=0)) for k in MODES} for _ in offsets]
    worst = {name: 0 for name in MODES}
    unexpected = uncovered = wide = separated = 0
    largest = [0.0] * 3
    for i, t, first, medium, fine, log in obj["out"]:
        total = inputs[i][0]
        expected = valid[i]
        if abs(t * total - expected) > TOL or len(log) != len(offsets):
            raise ValueError("Polar time")
        for j, (state, low, high, samples) in enumerate((first, medium, fine)):
            if state != "hit" or not 0 <= low <= high <= 1 or type(samples) is not int or samples < 2:
                raise ValueError("Unexpected trace shape")
            if not low * total - TOL <= expected <= high * total + TOL:
                uncovered += 1
            largest[j] = max(largest[j], (high - low) * total)
        for k, (opening, strict, witness, a, b) in enumerate(log):
            delta = offsets[k]
            if abs(opening * total - expected - delta) > TOL:
                raise ValueError("Guard time")
            expected_answer = "parry" if delta <= 0 else "body"
            if strict != decide(first, opening, 0) or witness != ("parry" if first[2] >= opening else "body"):
                raise ValueError("Guard classification")
            for index, (name, row, candidate) in enumerate(zip(
                    MODES, [(strict, 0), (witness, 0), a, b], [None, None, medium, fine], strict=True)):
                answer, rerun = row
                m = stats[k][name]
                used = first
                if index > 1:
                    limit = limits[index - 2]
                    initial = decide(first, opening, limit / total)
                    if rerun not in (0, 1) or rerun != (initial == "uncertain"):
                        raise ValueError("Unexpected refinement")
                    if rerun:
                        m["retry"] += 1
                        m["work"] += candidate[3]
                        used = candidate
                    if answer != decide(used, opening, limit / total):
                        raise ValueError("Unexpected judgement")
                    if answer == "tie":
                        m["ties"] += 1
                        wide += int((used[2] - used[1]) * total > limit + TOL or abs(delta) > limit + TOL)
                m["work"] += first[3]
                if answer == "uncertain":
                    m["unknown"] += 1
                elif ("parry" if answer == "tie" else answer) != expected_answer:
                    m["wrong"] += 1
                    worst[name] = max(worst[name], abs(delta))
                    unexpected += int(index >= 2 and answer != "tie")
                if index >= 2 and abs(delta) >= 0.01 and answer != expected_answer:
                    separated += 1
    totals = {}
    for name in MODES:
        t = {k: sum(v[name][k] for v in stats) for k in stats[0][name]}
        t["per_query"] = round(t["work"] / (len(valid) * len(offsets)), 6)
        totals[name] = t
    return dict(geometries=len(valid), count=len(valid) * len(offsets), offsets=offsets, limits=limits,
                max_width_ms=largest, largest_error_ms=worst, uncovered=uncovered, unexpected=unexpected,
                wide=wide, separated=separated, accepted=not (uncovered or separated or unexpected or wide),
                totals=totals, rows=stats)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--write", action="store_true")
    result = score(read("tie-runs"))
    file = HERE / "ties.json"
    if cli.parse_args().write:
        file.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    elif json.loads(file.read_bytes()) != result:
        raise SystemExit("Tie results differ")
    for k, v in result.items():
        if k != "rows":
            print(k, v)
