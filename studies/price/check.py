"""Read-only check of the camera, search, generated tables, diagrams and held cases."""

import argparse
from collections import Counter
from fractions import Fraction
from itertools import combinations, product
from pathlib import Path
from xml.etree import ElementTree

import ask
import figure
import results
from hook import BADGES, DOTS, HOOKS, RING, capture, cell, legal, pixels, raster
from plans import Survey, best, breaks, common

HERE = Path(__file__).resolve().parent


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def check_file(name, content):
    source = (HERE / name).read_text(encoding="utf8")
    require(content == source, f"Mismatch in {name}")
    if name.endswith(".svg"):
        ElementTree.fromstring(content)
    else:
        print(name, len(content.splitlines()) - 1, "rows match")


def distance_check():
    """Exact point projection onto a segment, independent of the integer rasterizer."""
    dimensions = [(d, capture(d)) for d in (3, 5)]
    for h, view in product(range(12), range(3)):
        x, y, z = HOOKS[view]
        u = Fraction(view, 2)
        delta = [(1 - u) * a + u * b for a, b in zip(RING[h], RING[(h + 1) % 12])]
        a = 64 * (Fraction(x + delta[0], z + 16) - Fraction(x, z))
        b = 64 * (Fraction(y + delta[1], z + 16) - Fraction(y, z))
        for k, (i, j) in enumerate(product(range(-6, 5), range(-7, 8))):
            f = min(1, max(0, (a * j + b * i) / (a * a + b * b)))
            four_d2 = 4 * ((j - f * a) ** 2 + (i - f * b) ** 2)
            for diameter, cases in dimensions:
                for n, edge in enumerate((None, -7, 7)):
                    value = four_d2 <= diameter**2 or (edge == j and i >= 1)
                    actual = (cases[3 * h + n].frames[view] >> k) & 1
                    require(value == actual, (diameter, h, view, n, j, i))


def overlay_check(cases):
    """Stamp each badge onto copies of all three images and count distinct losses."""
    for c in cases:
        counts = []
        for r in BADGES:
            changed = set()
            for frame in c.frames:
                old = raster(frame)
                new = bytearray(old)
                for y in range(r.y, r.y + 3):
                    left = 15 * y + r.x
                    new[left : left + 5] = b"\x02" * 5
                changed.update(i for i, (a, b) in enumerate(zip(old, new)) if a == 1 and b == 2)
            counts.append(len(changed))
        require(tuple(counts) == c.overlaps and counts[0] > 0, c.id)


def direct(survey, group, goal, seen):
    """Compare readings by their leaves, without conflicts or per-pixel candidate indices."""
    leaves = {}
    for i in pixels(group):
        mask = survey.frames[i]
        value = mask & seen
        if goal == "name":
            if leaves.setdefault(value, mask) != mask:
                return False
        elif goal == "lead":
            options = set(legal(mask))
            leaves[value] = leaves.get(value, options) & options
            if not leaves[value]:
                return False
        else:
            # An all-ones completion can only leave a witnessed empty slot clear.
            pessimistic = legal(value | ~seen)
            optimistic = legal(value)
            if not set(pessimistic) & set(optimistic):
                return False
    return True


def followup_check(survey, plans):
    """On each selected first crop, check every follow-up by a separate decision rule."""
    for goal in ("lead", "witness", "name"):
        root = best(plans[goal, "adaptive"])[0].root
        first = survey.masks[root]
        for group, options in survey.options(root, goal):
            now = direct(survey, group, goal, first)
            require(now == (options == -1), (goal, group))
            if now:
                continue
            for j, second in enumerate(survey.masks):
                accepted = direct(survey, group, goal, first | second)
                require(accepted == bool((options >> j) & 1), (goal, group, j))


def pair_check(survey, plans):
    edges = cell(-7, 1) | cell(7, 1)
    leaf = [c for c in survey.cases if not c.mask & edges]
    require(len(leaf) == 8 and {"00N", "04N", "07N"} <= {c.id for c in leaf}, "Probe examples")
    options = [legal(c.mask) for c in leaf]
    require(
        all(common(pair) for pair in combinations(options, 2)) and not common(options), "Triple"
    )
    survey.conflicts["pairs"] = [p for p in survey.conflicts["lead"] if p[0].bit_count() == 2]
    pairs = [p for p in survey.policies("pairs") if p.kind == "adaptive"]

    def winners(rows):
        return [(p.root, p.cost(), p.ties) for p in best(rows)]

    require(winners(pairs) == winners(plans["lead", "adaptive"]), "Pair-only first choice")


def table_check(cases):
    fees, rows = ask.table(results.menu(cases).splitlines())
    plans = ask.search(fees, rows, 8)
    require([(r[0], r[1], r[2]) for r in plans] == [(12, 18, "dot")], plans)
    require(ask.search(fees, rows, 8, 17)[0][:3] == (17, 17, "row"), "Cap reversal")
    require(not ask.search(fees, rows, 8, 16), "Infeasible cap")
    require({r[2] for r in ask.search(fees, rows, 23)} == {"dot", "row"}, "Setup tie")
    require(ask.search(fees, rows[:3], 8)[0][2] == "port", "Case subset")
    require(ask.search(fees, rows[:1], 8)[0][0] == 0, "Already decided")
    rows[0].readings["port"] = "?"
    recovered = ask.search(fees, rows, 8)[0]
    require(
        recovered[:3] == (Fraction(44, 3), 26, "dot") and recovered[3][0][2] == ("row",),
        "Missing follow-up",
    )
    fees, rows = ask.table(results.menu(cases).splitlines())
    rows[0].readings["dot"] = "?"
    require(ask.search(fees, rows, 8)[0][:3] == (17, 17, "row"), "Missing first reading")
    fees, rows = ask.table(results.menu(cases).splitlines())
    for row in rows[:3]:
        row.readings["dot"] = "0"
    require(ask.search(fees, rows, 8)[0][2] == "row", "Misleading control")


def inspect(routes, cases, key, diameter):
    found = next((c for c in cases if c.id == key), None)
    if found is None:
        raise ValueError("Use a case ID from cases.tsv")
    print(f"{found.id} at {diameter} px. Clear placements {legal(found.mask)}")
    for goal, choices in routes.items():
        tree = choices[0]
        trace = []
        answer, _, _, price = tree.read(raster(found.mask), trace=trace)
        print(goal, " then ".join(trace), "->", answer, f"({price} bytes)")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--case", help="Inspect a calibration case and its wider cable")
    args = cli.parse_args()
    distance_check()
    cases = capture()
    overlay_check(cases + capture(5))
    survey = Survey(cases)
    require(len(survey.tests) == 7920 and len(set(survey.frames)) == 35, "Archive size")
    require(
        Counter(g.bit_count() for g, _ in survey.conflicts["lead"]) == {2: 164, 3: 252},
        "Conflict counts",
    )
    require(sum((1 << i) & c.mask != 0 for c in cases for i in DOTS) == 340, "Dot duplicates")
    require(sum(legal(c.frames[1]) != legal(c.mask) for c in cases) == 12, "Middle-frame actions")
    plans = results.solve(survey)
    for rows in plans.values():
        segments = results.lower_envelope(rows)
        points = {Fraction(0)} | {s for lo, hi, _ in segments for s in (lo, hi) if s is not None}
        require(points == set(breaks(rows)), "Setup changes")
    routes = results.choices(survey, plans)
    for name, data in results.initial(survey, plans, routes):
        check_file(name, data)
    pair_check(survey, plans)
    followup_check(survey, plans)
    table_check(cases)
    check_file("pressure.tsv", results.pressure(cases, routes))
    check_file("three.svg", figure.three(cases))
    check_file("wider.svg", figure.wider(cases))
    print("36 cases, 7920 first rectangles, all selected follow-ups and both diagrams match")
    if args.case:
        for d in (3, 5):
            inspect(routes, capture(d), args.case, d)


if __name__ == "__main__":
    main()
