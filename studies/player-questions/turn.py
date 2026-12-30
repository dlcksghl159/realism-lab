"""Two one-stick couriers, a camera turn and two explicit heading contracts."""

from collections import Counter
from dataclasses import dataclass
from decimal import Decimal, localcontext
from fractions import Fraction as F
from functools import cache
from itertools import product

# Pythagorean triples describe rightward headings halfway through a turn.
TRIPLES = ((99, 20, 101), (24, 7, 25), (12, 5, 13), (4, 3, 5), (21, 20, 29), (3, 4, 5))
HALVES = (
    (F(1), F(0)),
    *((F(a, c), F(s * b, c)) for a, b, c in TRIPLES for s in (1, -1)),
    (F(0), F(1)),
)
START = HALVES[0]
ORIGINS = ((0, 7), (0, -7))
METHODS = ("First", "Last", "Half", "Own", "Live")
DISTANCE = 5
RADIUS2 = F(25, 16)
BOTH = (0, 1)


def rotation(half):
    a, b = half
    return a * a - b * b, 2 * a * b


@dataclass(frozen=True)
class Case:
    half: tuple
    after: tuple
    sticks: tuple

    @property
    def mixed(self):
        return self.after[0] != self.after[1]

    @property
    def right(self):
        return rotation(self.half)


def trials():
    for half, after, signs in product(
        HALVES, product((False, True), repeat=2), product((-1, 1), repeat=2)
    ):
        yield Case(half, after, signs)


def offset(pos, direction, sign):
    return tuple(x + sign * DISTANCE * h for x, h in zip(pos, direction, strict=True))


def goals(case, contract="trail"):
    """The guide writer consumes only the scripted ages and the view, never a controller output."""
    if contract not in ("trail", "screen"):
        raise ValueError(contract)
    return tuple(
        offset(pos, case.right if new or contract == "screen" else START, sign)
        for pos, new, sign in zip(ORIGINS, case.after, case.sticks, strict=True)
    )


def drive(case, method, active=BOTH):
    """The angle is static for the scored segment. One command can be replayed alone."""
    if method not in METHODS:
        raise ValueError(method)
    starts = [case.right if case.after[i] else START for i in active]
    order = sorted(range(len(active)), key=lambda i: case.after[active[i]])
    if method == "Live":
        starts = [case.right] * len(active)
    elif method in ("First", "Last"):
        slot = order[0 if method == "First" else -1]
        starts = [starts[slot]] * len(active)
    elif method == "Half" and len(set(starts)) > 1:
        starts = [case.half] * len(active)
    return tuple(
        offset(ORIGINS[role], basis, case.sticks[role])
        for role, basis in zip(active, starts, strict=True)
    )


def dist2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b, strict=True))


def hits(actual, target):
    return tuple(dist2(p, q) <= RADIUS2 for p, q in zip(actual, target, strict=True))


@cache
def project(pos, right, perspective):
    x, z = pos
    a, b = right
    u, v = a * x + b * z, -b * x + a * z
    if perspective:
        depth = 40 + F(3, 5) * v
        return 480 + 800 * u / depth, 320 - 640 * v / depth
    return 480 + 20 * u, 320 - 20 * v


def screen_error(case, actual, target, perspective):
    return sum(
        dist2(project(p, case.right, perspective), project(q, case.right, perspective))
        for p, q in zip(actual, target, strict=True)
    )


def sign(x):
    return (x > 0) - (x < 0)


def horizontal(case, role, destination, perspective):
    before = project(ORIGINS[role], case.right, perspective)
    after = project(destination, case.right, perspective)
    return sign((after[0] - before[0]) * case.sticks[role])


def collect():
    tally = {name: Counter() for name in METHODS}
    headings = Counter()
    errors = {pair: Counter() for pair in (("Half", "First"), ("Half", "Last"), ("First", "Last"))}
    for case in trials():
        trail = goals(case)
        screen = goals(case, "screen")
        projected = {}
        for name, stats in tally.items():
            actual = drive(case, name)
            got = hits(actual, trail)
            now = hits(actual, screen)
            stats["mixed" if case.mixed else "control", sum(got)] += 1
            stats["view" if case.mixed else "view-control", sum(now)] += 1
            if not case.mixed:
                continue
            single = tuple(drive(case, name, (role,))[0] for role in BOTH)
            alone = all(hits(single, trail))
            stats["solo"] += alone
            stats["lost"] += alone and not all(got)
            stats["view-solo"] += all(hits(single, screen))
            stats["held"] += not got[case.after.index(False)]
            stats["fresh"] += not got[case.after.index(True)]
            stats["world2"] += sum(dist2(p, q) for p, q in zip(actual, trail, strict=True))
            projected[name] = tuple(screen_error(case, actual, trail, d) for d in (False, True))
            if name == "Own":
                for role in BOTH:
                    a, b = [horizontal(case, role, actual[role], p) for p in (False, True)]
                    headings[case.after[role], a, b] += 1
        if case.mixed:
            for (a, b), counts in errors.items():
                counts[
                    tuple(sign(x - y) for x, y in zip(projected[a], projected[b], strict=True))
                ] += 1
    return tally, headings, errors


def shared_possible(length2, radius2, separation2):
    """Can any common vector of fixed length reach both disks? Inputs are squared."""
    if length2 <= 0 or radius2 < 0 or not 0 <= separation2 <= 4 * length2:
        raise ValueError("Expected a positive step and two equal-length displacements")
    return radius2 >= 2 * length2 or length2 * separation2 <= radius2 * (4 * length2 - radius2)


def gate_check(step, radius, separation):
    """Report with exact comparisons. The minimum radius is rounded only for display."""
    step, radius, separation = map(F, (step, radius, separation))
    if step <= 0 or radius < 0 or not 0 <= separation <= 2 * step:
        raise ValueError(
            "Use a positive step, a nonnegative radius and a gap between zero and twice the step"
        )
    possible = shared_possible(step**2, radius**2, separation**2)
    with localcontext() as ctx:
        ctx.prec = 32

        def decimal(q):
            return Decimal(q.numerator) / Decimal(q.denominator)

        cosine = decimal(1 - (separation / (2 * step)) ** 2).sqrt()
        minimum = decimal(separation) / (2 * (1 + cosine)).sqrt()
    return "\n".join(
        (
            f"The two disks {'overlap or touch' if separation <= 2 * radius else 'are separate'} after aligning starts.",
            f"Keeping one original heading reaches {2 if separation <= radius else 1} of 2.",
            f"Splitting the angle reaches {2 if possible else 0} of 2.",
            f"A common full-length step {'can' if possible else 'cannot'} reach both.",
            f"Minimum radius for a common step is about {minimum:.7g} in your units.",
        )
    )


def summary_table(tally):
    lines = [
        "| Which heading controls movement? | Pairs reaching both gates out of 112 | Individual arrivals out of 224 |",
        "| --- | ---: | ---: |",
    ]
    for method, title in (
        ("First", "Oldest active command"),
        ("Half", "Halfway between both commands"),
        ("Own", "Each command keeps its own"),
    ):
        pair = tally[method]["mixed", 2]
        individual = 2 * pair + tally[method]["mixed", 1]
        lines.append(f"| {title} | {pair} | {individual} |")
    return "\n".join(lines)


def horizontal_table(headings):
    lines = [
        "| Horizontal motion relative to the stick | Held commands | Fresh commands |",
        "| --- | ---: | ---: |",
    ]
    for title, pattern in (
        ("Agrees in both views", (1, 1)),
        ("Opposes in both views", (-1, -1)),
        ("Agrees on chart, opposes in perspective", (1, -1)),
        ("Opposes on chart, agrees in perspective", (-1, 1)),
        ("Stationary horizontally in either", None),
    ):

        def count(new, pattern=pattern):
            return sum(
                n
                for (age, a, b), n in headings.items()
                if age == new and ((a, b) == pattern if pattern else a * b == 0)
            )

        lines.append(f"| {title} | {count(False)} | {count(True)} |")
    return "\n".join(lines)


def paired_table(tally):
    lines = [
        "| Policy | Both solos | Both gates | One gate | Neither | Held misses | Fresh misses | Mean squared error |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name, t in tally.items():
        n = sum(t["mixed", k] for k in range(3))
        cells = [
            name,
            t["solo"],
            *(t["mixed", k] for k in (2, 1, 0)),
            t["held"],
            t["fresh"],
            f"{float(t['world2'] / (2 * n)):.2f}",
        ]
        lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)


def alternate_table(tally):
    lines = [
        "| Policy | Trail controls | Screen controls | Both screen solos | Both screen gates | One screen gate | Neither |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name, t in tally.items():
        cells = [
            name,
            t["control", 2],
            t["view-control", 2],
            t["view-solo"],
            *(t["view", k] for k in (2, 1, 0)),
        ]
        lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)


def comparison_table(errors):
    lines = [
        "| A compared with B | Lower in both | Tied in both | Tie to lower | Tie to higher | Strict reversal |",
        "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for (a, b), t in errors.items():
        cells = [f"{a} vs {b}", t[-1, -1], t[0, 0], t[0, -1], t[0, 1], t[-1, 1] + t[1, -1]]
        lines.append("| " + " | ".join(map(str, cells)) + " |")
    return "\n".join(lines)
