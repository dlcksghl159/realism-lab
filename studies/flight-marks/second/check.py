"""Recount the reserved throw grid without importing or calling the JS readers."""
from __future__ import annotations

import csv
import itertools as it
import math
import statistics
from fractions import Fraction
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).resolve().parent
VIEWS = ("Flat", "Depth")
STYLES = ("Bare", "Two", "Five", "Cut", "Solid", "Reset")
CLOCKS = ("Fit", "Rim", "Ink")
TOL = 1e-9


def read(name, folder=HERE):
    with (folder / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def near(actual, stored):
    if actual is None:
        assert stored == "-"
    else:
        assert abs(actual - float(stored)) <= .000501, (actual, stored)


def tangent(view, gap, side):
    x = -gap - 1
    if view == "Flat":
        return 24 * (x + side)
    z = 20 + 1.5 * gap
    return 480 * math.tan(math.atan2(x, z) + side * math.asin(1 / math.hypot(x, z)))


@lru_cache(maxsize=None)
def invert(view, coord, side):
    # Invert the angular camera by bisection, independently of the closed form.
    low, high = 0., 16.
    for _ in range(65):
        g = (low + high) / 2
        if tangent(view, g, side) > coord:
            low = g
        else:
            high = g
    assert abs(tangent(view, low, side) - coord) < 1e-8
    return low


def interval(rows):
    # Each endpoint of a possible flight comes from two active pixel limits.
    # All tested present gaps are strictly positive and two distinct observations
    # bound speed away from zero whenever the rows are consistent here.
    if len(rows) == 1:
        return (0., math.inf)
    candidates = []
    for (a, *first), (b, *last) in it.combinations(rows, 2):
        if a == b:
            continue
        for left, right in it.product(first, last):
            v = (right - left) / (b - a)
            g = left - v * a
            if v > TOL and all(lo - TOL <= g + t*v <= hi + TOL for t, lo, hi in rows):
                candidates.append(1000 * g / v)
    if not candidates:
        return None
    assert max(lo for _, lo, _ in rows) > min(hi for _, _, hi in rows)
    return min(candidates), max(candidates)


def estimate(rows):
    lo, hi = interval(rows)
    return ((lo + hi) / 2 if math.isfinite(hi) else None, lo, hi)


def sample(view, width, phase, speed, turn, span, style, drawn=.1, assumed=.1):
    # Both directions reduce to these same coordinates after reflecting the camera.
    scale = width / 640
    now = 3.25
    b = math.inf if turn == "straight" else .045

    def gap(t):
        if t <= b:
            return now + t * speed
        return now + b * speed - .75 * speed * (t - b)

    def limits(t):
        return tangent(view, gap(t), -1), tangent(view, gap(t), 1)

    def column(x, side):
        p = scale*x + phase - .5
        i = math.floor(p + 1e-10) if side == 1 else math.ceil(p - 1e-10)
        return (i + .5 - phase) / scale

    def constrain(x, side, age):
        p = column(x, side)
        ends = [invert(view, q, side) for q in (p, p + side / scale)]
        return age, min(ends), max(ends)

    rows = []
    for index in range(1 + span*24 // 1000):
        age = index / 24
        left, right = limits(age)
        if style == "Cut" and age > b:
            right -= .3 * (right-left)
        rows.append(constrain(right, 1, age))
    fit = None
    if len(rows) > 1:
        # In these equally spaced two- and three-frame histories the endpoints
        # alone fix the regression slope. All rows contribute to the intercept.
        mid = [(lo+hi)/2 for _, lo, hi in rows]
        slope = (mid[-1]-mid[0]) / rows[-1][0]
        if slope > TOL:
            fit = 1000 * (statistics.mean(mid) / slope - rows[-1][0] / 2)
    while interval(rows) is None:
        rows.pop()
    rim = estimate(rows)
    end = min(b, drawn) if style == "Reset" else drawn
    front = max(limits(0)[1], limits(end)[1])
    rear = limits(min(b, end))[0]
    reason, ink = "none", rim
    if style != "Bare":
        if column(front, 1) > column(limits(0)[1], 1):
            reason = "ahead"
        else:
            combined = [*rows, constrain(rear, -1, assumed)]
            if interval(combined) is not None:
                ink, reason = estimate(combined), "used"
            else:
                reason = "conflict"
    return {"truth": 3250 / speed, "reason": reason, "Fit": (fit, None, None), "Rim": rim, "Ink": ink}


def hit(row, clock, window=25):
    point = row[clock][0]
    return point is not None and abs(point-row["truth"]) <= window + TOL


def inputs():
    for width, shift, speed, _ in it.product((640, 320), (0, .25, .5, .75), (12, 16), (-1, 1)):
        yield width, shift, speed


@lru_cache(maxsize=None)
def group(view, turn, span, style, drawn=.1, assumed=.1):
    return [sample(view, w, p, v, turn, int(span), style, drawn, assumed) for w, p, v in inputs()]

def check_scores():
    totals = read("totals")
    keys = set()
    for row in totals:
        view, turn, span, style, method = list(row.values())[:5]
        keys.add((view, turn, span, style, method))
        data = group(view, turn, span, style)
        assert len(data) == int(row["n"]) == 32
        errors = [r[method][0]-r["truth"] for r in data if r[method][0] is not None]
        assert 32-len(errors) == int(row["abstain"])
        near(statistics.mean(errors) if errors else None, row["bias_ms"])
        near(statistics.mean(map(abs, errors)) if errors else None, row["mae_ms"])
        near(statistics.pstdev(errors) if errors else None, row["sd_ms"])
        for window in (15, 25, 40):
            assert sum(hit(r, method, window) for r in data) == int(row[f"hit{window}"])
            if method == "Fit":
                continue
            narrow = [r for r in data if r[method][2]-r[method][1] <= 2*window + TOL]
            assert len(narrow) == int(row[f"narrow{window}"])
            assert sum(not hit(r, method, window) for r in narrow) == int(row[f"wrong{window}"])
            contains = sum(r[method][1]-TOL <= r["truth"] <= r[method][2]+TOL for r in data)
            assert contains == int(row["contains"])
    assert len(keys) == len(totals) == 144

    for row in read("pairs"):
        view, turn, span, style, base, method = list(row.values())[:6]
        a, b = group(view, turn, span, style), group(view, turn, span, base)
        assert sum(hit(r, "Ink") and not hit(t, method) for r, t in zip(a, b)) == int(row["gain25"])
        assert sum(hit(t, method) and not hit(r, "Ink") for r, t in zip(a, b)) == int(row["loss25"])
        both = [(r, t) for r, t in zip(a, b) if r["Ink"][0] is not None and t[method][0] is not None]
        assert len(both) == int(row["both"])
        for w in (15, 25, 40):
            delta = sum(hit(r, "Ink", w)-hit(t, method, w) for r, t in zip(a, b))
            near(100*delta/len(a), row[f"delta{w}_pp"])
        if both:
            near(100*statistics.mean(hit(r, "Ink")-hit(t, method) for r, t in both), row["both25_pp"])
            near(statistics.mean(r["Ink"][0]-t[method][0] for r, t in both), row["bias_diff_ms"])
            near(statistics.mean(abs(r["Ink"][0]-r["truth"])-abs(t[method][0]-t["truth"]) for r, t in both),
                 row["mae_diff_ms"])
        else:
            assert row["both25_pp"] == row["bias_diff_ms"] == row["mae_diff_ms"] == "-"


def check_age():
    rows = read("age")
    assert len(rows) == 24
    for row in rows:
        view, turn, span = row["view"], row["history"], row["span"]
        length = {"83.333": 2/24, "100.000": .1, "125.000": 3/24}[row["ink_ms"]]
        assert int(row["poses"]) == 1 + int(span)*24 // 1000
        for name, assumed in (("fixed", .1), ("known", length)):
            data = group(view, turn, span, "Five", length, assumed)
            for field, method in (("fit", "Fit"), ("rim", "Rim"), (name, "Ink")):
                assert sum(hit(r, method) for r in data) == int(row[field+"25"])
            assert sum(r["reason"] == "used" for r in data) == int(row[name+"_used"])
            assert sum(r["Ink"][0] is None for r in data) == int(row[name+"_abstain"])


def check_decision():
    scores = {}
    for wave, folder in (("first", HERE.parent), ("second", HERE)):
        for row in read("totals", folder):
            key = (wave, *list(row.values())[:5])
            scores[key] = (int(row["hit25"]), int(row["n"]))
    decisions = read("decision")
    keys = set()
    for row in decisions:
        wave, view, turn, span, base = list(row.values())[:5]
        group_key = (wave, view, turn, span)
        keys.add((*group_key, base))
        marked, n = scores[group_key + ("Five", "Ink")]
        bare, n2 = scores[group_key + ("Bare", base)]
        assert n == n2 == int(row["n"])
        assert marked-bare == int(row["net25"])
        delta = Fraction(100*(marked-bare), n)
        required = 5 if turn == "straight" and span == "40" else -2
        near(delta, row["delta25_pp"])
        assert required == int(row["budget_pp"])
        assert (delta >= required) == bool(int(row["pass"]))
    expected = set()
    for wave, turns in (("first", ("straight", "20", "65")), ("second", ("straight", "45"))):
        for view, turn, span in it.product(VIEWS, turns, ("40", "120")):
            for base in (("Fit", "Rim") if turn == "straight" else ("Rim",)):
                expected.add((wave, view, turn, span, base))
    assert keys == expected and len(decisions) == 28
    print("Margins within budget", sum(int(r["pass"]) for r in decisions), "of", len(keys))


if __name__ == "__main__":
    check_scores()
    check_decision()
    check_age()
    print("Independent angular projections, interval corners and exploratory ages verified.")
