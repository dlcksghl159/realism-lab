"""Independent ray, layer, multiplicity and HUD checks for the fixed fixture."""

from fractions import Fraction
from itertools import product
from math import copysign, dist, sqrt

from edges import CAP, EASED, RAMPS, TEST_SETTINGS, normalized_rate
from fixture import (
    BOUNDED,
    CUT,
    DEPTHS,
    FADE,
    LANES,
    RULES,
    Fixture,
    moving,
    span,
)
from join import FlatInterval, Join, Rule, dot, move
from measure import EPS, placements, profiles, variants


def need(condition, message):
    if not condition:
        raise RuntimeError(message)


def close(a, b):
    need(abs(a - b) <= EPS, f"{a} and {b} differ")


def same(a, b):
    need(dist(a, b) <= EPS, f"{a} and {b} differ")


def rejects(fn, *args, error=ValueError):
    try:
        fn(*args)
    except error:
        return
    raise RuntimeError(f"expected {fn} to reject {args}")


def exact_weight(rule, x):
    """B's weight, rational, using a unit-interval polynomial."""
    if rule.kind in ("A", "B"):
        return int(rule.kind == "B")
    if rule.kind == "cut":
        return int(x >= 0)
    w = Fraction(rule.half)
    t = min(1, max(0, (x + w) / (2 * w)))
    if rule.kind == "eased":
        # Integrate the trapezoidal velocity profile at rational positions.
        u = min(abs(Fraction(x) / w), 1)
        h = min(Fraction(2, 3), u)
        s = Fraction(6, 5) * h + Fraction(9, 5) * (u - h) * (2 - h - u)
        return (1 + (s if x >= 0 else -s)) / 2
    return t if rule.kind == "linear" else t**2 * (3 - 2 * t)


def endpoints(f, j, q):
    """Each complete lens and each scroll layer must already agree."""
    a, b = [f.endpoint_3d(q, t) for t in (-1, 1)]
    same(Join.endpoints(j.rule, a, b).delta, j.delta)
    need(f.delta == f.flat_delta, f"3D/2D mismatch at {f}")
    for t, p in ((-1, a), (1, b)):
        same(f.endpoint_2d(q, t), p)
        same(move(q, j.delta, -t), p)
        same(f.hit_3d(p, t), q)
        same(f.hit_2d(p, t), q)
        need(abs(p[0]) < 480 and abs(p[1]) < 270, f"endpoint outside at {f}, {p}")


def fixed_color(f, rule, q, marks):
    """Independently clip A and B. Accumulate exact coincidences."""
    expected = {}
    for t in (-1, 1):
        x = q[0] - f.delta * t
        wb = exact_weight(rule, x)
        weight = wb if t == 1 else 1 - wb
        if weight > 0:
            expected[x] = expected.get(x, 0) + weight
    need(len(marks) == len(expected), f"weight count at {q}, {rule}, {f}")
    for m, (x, w) in zip(sorted(marks), sorted(expected.items())):
        same(m.position, (x, q[1]))
        close(m.weight, w)


def root_count(rule, d, q):
    """Closed-form multiplicity. Compare levels to exact squared extrema."""
    w = Fraction(rule.half)
    if rule.kind == "linear":
        if d == -w and q == 0:
            return None
        if d >= -w:
            return 1
        peak_squared = (w + d) ** 2
    elif rule.kind == "eased":
        if 6 * d == -5 * w and q == 0:
            return None
        if 6 * d >= -5 * w:
            return 1
        # Write q as a quadratic in u on the positive outer third.
        a = -9 * d / 5
        peak_squared = (d + a - (w - 2 * a) ** 2 / (4 * a)) ** 2
    else:
        # Inside the strip q = a*x + b*x^3. At a turn, x^2 = -a/(3b).
        a, b = 1 + 3 * d / (2 * w), -d / (2 * w**3)
        if a >= 0:
            return 1
        peak_squared = -(4 * a**3) / (27 * b)
    return 1 + int(q**2 <= peak_squared) + int(q**2 < peak_squared)


def centered(j, d):
    """An explicit answer at zero for both signs, including exterior roots."""
    w = j.rule.half
    if root_count(j.rule, d, 0) is None:
        rejects(j.roots, 0, error=FlatInterval)
        radius = w if j.rule.kind == "linear" else 2 * w / 3
        for x in (-radius, -radius / 2, 0, radius / 2, radius):
            close(j.axis(x), 0)
        return
    if -d > w:
        r = float(-d)
    elif j.rule.kind == "cubic" and -3 * d > 2 * w:
        r = w * sqrt(3 + 2 * w / d)
    elif j.rule.kind == "eased" and -6 * d > 5 * w:
        a = -9 * d / 5
        b, c = w - 2 * a, d + a
        r = w * (-b + sqrt(b * b - 4 * a * c)) / (2 * a)
    else:
        r = 0
    same(j.roots(0), (-r, 0, r) if r else (0,))


def verify_mark(f, j, q, p):
    side = j.rule.weight(dot(j.normal, p))
    same(j.chart(p), q)
    same(f.hit_3d(p, side), q)
    same(f.hit_2d(p, side), q)
    same(f.endpoint_3d(q, side), p)
    same(f.endpoint_2d(q, side), p)
    need(abs(p[0]) < 480 and abs(p[1]) < 270, f"outside at {q}, {j}")
    if abs(dot(j.normal, p)) >= j.rule.half:
        same(f.endpoint_3d(q, copysign(1, dot(j.normal, p))), p)


def checks_at(f, rule, q):
    j = f.join(rule)
    marks = j.contributions(q)
    if not rule.ramp:
        fixed_color(f, rule, q, marks)
        return
    need(len(marks) == root_count(rule, f.delta, q[0]), f"multiplicity {j}, {q}")
    for m in marks:
        verify_mark(f, j, q, m.position)
        close(m.weight, 1)
    if q[0] == 0:
        centered(j, f.delta)
    if rule.kind == "linear":
        # Main and motion checks always have w+d > 0.
        w, x, d = rule.half, q[0], f.delta
        guess = x * w / (w + d) if abs(x) <= w + d else x - copysign(1, x) * d
        close(marks[0].position[0], guess)
    if rule in BOUNDED:
        estimates = placements(j, q)
        same(estimates["solve"], marks[0].position)
        a, b = (f.endpoint_3d(q, i) for i in (-1, 1))
        t = exact_weight(rule, q[0])
        same(estimates["once"], tuple((1 - t) * x + t * y for x, y in zip(a, b)))


def main_traces():
    for z in DEPTHS:
        f = Fixture(z)
        for q in span(z):
            endpoints(f, f.join(CUT), q)
            for rule in RULES:
                checks_at(f, rule, q)
        journey = list(moving(z))
        need(len(journey) == 61 and journey == journey[::-1], "motion reversal")
        for i, f in enumerate(journey):
            q = (0, LANES[z])
            endpoints(f, f.join(CUT), q)
            need(f.cm == 30 - abs(i - 30), f"separation at {i}")
            for rule in RULES:
                checks_at(f, rule, q)


def sweep():
    for kind, width, name in (*variants(), (EASED.kind, CAP, EASED.name)):
        k = {"linear": Fraction(1), "cubic": Fraction(3, 2), "eased": Fraction(6, 5)}[kind]
        tally = 0
        for f, j in profiles(kind, width):
            tally += 1
            shift = f.flat_delta
            d = shift * Fraction(str(j.normal[0]))
            w = Fraction(j.rule.half)
            if width is None:
                # Extremes over the whole depth interval, without sampling it.
                lo = Fixture(2, f.anchor, f.cm).flat_delta
                hi = Fixture(12, f.anchor, f.cm).flat_delta
                need(w == max(12, 2 * k * max(abs(lo), abs(hi))), f"fit {name}, {f}")
            rate = min(1, 1 + k * d / w)
            norm = k * abs(shift) / w
            close(j.min_slope, rate)
            close(j.deformation, norm)
            need((j.min_slope < 0) == (rate < 0), f"fold {j}")
            need((j.min_slope == 0) == (rate == 0), f"singularity {j}")
            need((j.deformation > 0.5) == (norm > Fraction(1, 2)), f"bound {j}")
            centered(j, d)
            for x in (1, -7, 13, 37):
                need(len(j.roots(x)) == root_count(j.rule, d, x), f"root count {j}, {x}")
            # Deliberately oblique points away from the center, plus the tie.
            for q in ((0, 0), (29, -11)):
                if q == (0, 0) and root_count(j.rule, d, 0) is None:
                    rejects(j.contributions, q, error=FlatInterval)
                    continue
                marks = j.contributions(q)
                for mark in marks:
                    verify_mark(f, j, q, mark.position)
                if norm <= Fraction(1, 2):
                    need(len(marks) == 1, f"multiple roots inside budget {j}")
                    same(j.pin(q), marks[0].position)
                else:
                    rejects(j.pin, q)
        need(tally == 300, name)


def boundaries():
    for bad in ("bad", "fade", "linear", "cubic", "eased"):
        rejects(Rule, bad)
    rejects(Rule, "cut", 1)
    rejects(Rule, "linear", float("nan"))
    rejects(Join, CUT, (float("inf"), 0))
    rejects(Join, CUT, (1, 0), (1, 1))
    rejects(Join(FADE, (1, 0)).chart, (0, 0))
    rejects(Join(FADE, (1, 0)).pin, (0, 0))
    for budget in (-1, 1, float("nan")):
        rejects(Join(BOUNDED[0], (1, 0)).pin, (0, 0), budget)
    f = Fixture(6)
    rejects(f.join(BOUNDED[0]).pin, (0, float("nan")))
    rejects(f.join(EASED).roots, float("nan"))
    rejects(f.join(EASED).chart, (float("nan"), 0))
    rejects(f.join(EASED).contributions, (float("nan"), 0))
    for r in (Rule("linear", 20), Rule("cubic", 30), Rule("eased", 27)):
        j = f.join(r)
        for x in j.breaks():
            if abs(x) < r.half or r.kind == "linear":
                level = j.axis(x)
                roots = j.roots(level)
                need(x in roots and len(roots) == 2, f"double root at {x}")
    centered(f.join(Rule("linear", 24)), f.delta)
    centered(f.join(Rule("cubic", 36)), f.delta)
    centered(Join(EASED, (-60, 0)), Fraction(-60))
    centered(Join(EASED, (-66, 0)), Fraction(-66))
    # Tangential displacement. Every point has one owner, even at the jump.
    j = Fixture(2).join(CUT, (0, 1))
    for y, x in ((-1e-6, 24), (0, -24), (1e-6, -24)):
        (mark,) = j.contributions((0, y))
        same(mark.position, (x, y))
    j = Fixture(2).join(Rule("linear", 30), (0, 1))
    close(j.min_slope, 1)
    close(j.deformation, 0.8)
    rejects(j.pin, (1, 2))
    # Exchanging the endpoint labels and reversing the normal preserves
    # the whole varying-camera projection. The cut tie has a separate owner.
    for r, n in product((*BOUNDED, EASED), ((0, 1), (0.8, 0.6), (-1, 0))):
        j = Join(r, (18, -7), n)
        swapped = Join(r, (-18, 7), (-n[0], -n[1]))
        for q in ((21, 13), (0, 0), (117, 51)):
            same(j.pin(q), swapped.pin(q))
            same(j.chart(j.pin(q)), q)


def edge_checks():
    for (cm, anchor), rule, sign in product(TEST_SETTINGS, RAMPS, (-1, 1)):
        for z in (anchor, 12):
            f = Fixture(z, anchor, cm)
            j = f.join(rule, (sign, 0))
            for x in range(-160, 161):
                q = (x, -30)
                (mark,) = j.contributions(q)
                verify_mark(f, j, q, mark.position)
                close(j.axis(sign * mark.position[0]), sign * x)
                close(rule.weight(x), 2 * exact_weight(rule, x) - 1)
                if j.deformation <= 0.5:
                    same(j.pin(q), mark.position)
                else:
                    rejects(j.pin, q)
            for x, side in product((-72, -48, 0, 48, 72), (-1, 1)):
                step = 0.001 * side
                finite = (-3 * j.axis(x) + 4 * j.axis(x + step) - j.axis(x + 2 * step)) / (2 * step)
                rate = 0 if abs(x + step) > CAP else normalized_rate(rule, x / CAP)
                close(finite, 1 + j.d * rate / CAP)
