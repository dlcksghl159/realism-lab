"""Read-only offline checks and a comparison tool for two frozen target orders."""

import argparse
from collections import Counter
from fractions import Fraction as F
from hashlib import sha256
from itertools import permutations, product
from math import comb, prod
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import cycle
import editions
from editions import HERE, require
import figure
import survey


def saved(name):
    return (HERE / name).read_text("utf8")


def subset_counts(group):
    """Check the closed form by adding one item at a time."""
    limit = sum(bool(i.tags) for i in group)
    stages = [Counter() for _ in range(limit + 1)]
    stages[0][0, 0] = 1
    for item in group:
        for size in range(limit, 0, -1):
            for (r, a), n in stages[size - 1].items():
                stages[size][r + (item.test == "R"), a + (item.test == "A")] += n
    return stages[-1]


def check_sources(location, catalog, groups):
    rules_file = "../horizon/signals.tsv"
    expected = "24b83d7151c10ff39540759f3c854baa3c42d95f3f4f67a2e8c9e51a7ee3460b"
    require(sha256(saved(rules_file).encode()).hexdigest() == expected, "Different topic rules")
    sys.path.insert(0, str(HERE.parent / "horizon"))
    from screen import rules, signals

    patterns = rules()
    require(len(patterns) == 30, "Missing screen patterns")
    outside = {
        "B12": 5,
        "B13": 6,
        "B14": 8,
        "B14p": 1,
        "P23": 20,
        "P24f": 31,
        "P24m": 10,
        "P24j": 6,
    }
    for key, edition in catalog.items():
        omitted = editions.verify_source(
            location / f"{key}.json", edition, groups[key], patterns, signals
        )
        require(omitted == outside[key], f"Nonblank omitted lines in {key}")


def check_reading(source_dir):
    digests = {
        "items.tsv": "d6b1c7f7e8236ea460650f75d68da8feb05d746b1fdeb330b8fc01f1b95096e1",
        "calendar.tsv": "112ec5a8d0af84de16523efb69f1c33cbbd48d69ceb6ceccec138012bb34f981",
    }
    for name, digest in digests.items():
        require(sha256(saved(name).encode()).hexdigest() == digest, f"Changed {name}")
    catalog = editions.editions()
    groups = editions.items(catalog)
    if source_dir is not None:
        check_sources(source_dir, catalog, groups)
    require(survey.report(catalog, groups) == saved("counts.md"), "Different reading report")
    graphic = saved("patches.svg")
    ET.fromstring(graphic)
    require(figure.packing(catalog, groups) == graphic, "Different grouping diagram")

    for key, group in groups.items():
        require(subset_counts(group) == survey.lists_by_size(group), f"Subset counts {key}")
    for year, raw, linked in (
        (2024, (164, 26, 20), (157, 26, 20)),
        (2023, (103, 18, 22), (76, 17, 16)),
    ):
        yearly = survey.editions_in(year, catalog, groups)
        items = [i for g in yearly.values() for i in g]
        counts = Counter(i.test for i in items)
        require((len(items), counts["R"], counts["A"]) == raw, f"Raw counts {year}")
        parts = [part for g in yearly.values() for part in survey.reference_groups(g)]
        units = Counter(t for part in parts for t in {i.test for i in part})
        require((len(parts), units["R"], units["A"]) == linked, f"Grouped counts {year}")
        require(Counter(i for part in parts for i in part) == Counter(items), "Dropped item")

        choices = [rate for _, _, rate in survey.pairs(yearly)]
        equal = survey.margin(yearly, lambda i: True, survey.equal_weights(yearly))[0]
        require(equal == sum(choices) / len(choices), "Release-pair weights")
        expected = prod(comb(len(g), sum(bool(i.tags) for i in g)) for g in yearly.values())
        mean = sum(
            F(sum(bool(i.tags) for i in g) * sum(i.test in "RA" for i in g), len(g))
            for g in yearly.values()
        )
        total, _, result, _, left, tie, right = survey.matched(yearly)
        require(total == expected and mean == result and left + tie + right == 1, "List budget")

    return catalog, groups


def check_geometry():
    same_column = set()
    for k in cycle.POSES:
        require(cycle.sprites(k) == cycle.project(k), f"Unmatched views at {k}")
        cols = cycle.columns(k)
        if cols["B"] == cols["C"]:
            same_column.add(k)
        require(all(0 <= x < 640 and 0 <= y < 360 for x, y in cycle.project(k)), "Off screen")
        for coating in cycle.COATINGS:
            key = dict(zip(cycle.POSTS, coating))
            orders = (
                list(permutations(cycle.POSTS)) if coating == cycle.EXAMPLE else [cycle.POSTS[::-1]]
            )
            for lens in cycle.MODES:
                for observed in (False, True):
                    for mode in cycle.POLICIES:
                        expected = cycle.rank(mode, lens, key, cols, observed)
                        for order in orders:
                            got = cycle.rank(mode, lens, key, cols, observed, order)
                            require(got == expected, "Tie changed with storage order")
        # The sealed path is allowed to work without access to the response table.
        public = "ABCD" if k <= 260 else "ACBD"
        require(cycle.rank("Switch", None, {}, cols) == public, "Unexpected public order")
    require(same_column == set(range(253, 261)), "Column crossings")


def check_loops():
    # Independent combinatorial predictions. See drill.md for the derivation.
    n = 19 * 3**4
    all_three = 19 * (3**4 - 3 * 2**4 + 3)
    different_pair = 8 * 3**3 * 2
    open_misses = 19 * 2 * (3**4 - (3**3 + 2**3 + 1))
    expected = {
        "Rank": (19 * (3**4 - 3), all_three, 0),
        "Mask": (0, different_pair, 0),
        "Map": (0, 0, open_misses),
        "Switch": (0, 0, 0),
    }
    impossible = sum(not cycle.shared_best(c) for c in cycle.COATINGS) * len(cycle.POSES)
    require(impossible == 19 * 78, "Common best default")
    totals = cycle.measure()
    require(set(totals) == set(expected), "Unexpected policy")
    for name, (change, rings, weak) in expected.items():
        got = totals[name]
        message = f"Unexpected result for {name}"
        require(got.views == n and got.set_changes == got.count_changes == 0, message)
        require(
            (got.default_changes, got.ring_changes, got.weak_default) == (change, rings, weak),
            message,
        )
        first = Counter({0: 4 * (n - rings), 1: 3 * rings, 2: rings})
        require(got.first_difference == first, message)
    require(cycle.compare("ABCD", "ACBD").endswith("D      DABCD  DACBD  2"), "Press two")
    require(cycle.compare("ABCD", "CDAB").count("  -") == 4, "Rotated cycle")
    return totals


def check_movement():
    # A mixed triple has one or two poses on either side of the crossing.
    half = comb(14, 2) * 5 + 14 * comb(5, 2)
    total = 2 * comb(19, 3) * 4
    live_loss = 2 * half * 3
    pin_loss = half * (3 + 4)
    out = cycle.moving()
    require(out["Live"] == Counter({(True, 0): total - live_loss, (False, 0): live_loss}), "Live")
    require(
        out["Pin"]
        == Counter({(True, 0): total - pin_loss, (True, 1): 5 * half, (True, 2): 2 * half}),
        "Pin",
    )
    require(out["Skip"] == Counter({(True, 0): total - live_loss, (True, 1): live_loss}), "Skip")
    # One crossing, even if reversed. Check each possible start and ordering of the poses.
    for orders in product(("ABCD", "ACBD"), repeat=3):
        for start in cycle.POSTS:
            pin, skip = (cycle.gesture(orders, start, m)[1] for m in ("Pin", "Skip"))
            require(skip <= pin, "One crossing")
    return out


def check_extra():
    cases = list(cycle.moving_posts())
    require(len(cases) == 36 and len({row[0] for row in cases}) == 36, "Rearranged posts")
    for _, (a, x), (b, y), best in cases:
        require(set(a) == set(b) == set(cycle.POSTS) and best <= min(x, y), "Coverage benchmark")
    pinned = [c for c in cases if c[1][1] < c[2][1]]
    skipped = [c for c in cases if c[1][1] > c[2][1]]
    optimum = [sum(c[i][1] == c[3] for c in cases) for i in (1, 2)]
    require((len(pinned), len(skipped), optimum) == (2, 10, [22, 30]), "Comparison of policies")
    require(pinned[0] == (("ABCD", "ADCB", "ABCD"), ("ABCD", 1), ("ABDC", 2), 1), "Pinning witness")


def details(loops, motion):
    print("\nWhile sealed, changed views out of 1,539 pairs")
    print("Policy  Set  Counts  Default  Cycle")
    for name, t in loops.items():
        print(
            f"{name:<7}{t.set_changes:>4}{t.count_changes:>8}{t.default_changes:>9}{t.ring_changes:>7}"
        )
    print("\nFirst difference out of 6,156 starts. Open misses are out of 3,078 defaults.")
    print("Policy    Press 1   Press 2   Later   No change   Open misses")
    for name, t in loops.items():
        d = t.first_difference
        print(f"{name:<8}{d[1]:>9}{d[2]:>10}{d[3] + d[4]:>8}{d[0]:>12}{t.weak_default:>14}")
    print("\nCamera motion, 7,752 traces and 23,256 presses per policy")
    print("Policy   Full coverage   Current neighbor   Both   Missed edges")
    for name, hist in motion.items():
        full = sum(n for (covers, _), n in hist.items() if covers)
        local = sum(n for (_, missed), n in hist.items() if not missed)
        departures = sum(missed * n for (_, missed), n in hist.items())
        print(f"{name:<8}{full:>14}{local:>19}{hist[True, 0]:>7}{departures:>15}")
    print("\nRearranged posts, 36 order pairs")
    cases = list(cycle.moving_posts())
    for name, i, j in (("Pin", 1, 2), ("Skip", 2, 1)):
        wins = sum(c[i][1] < c[j][1] for c in cases)
        best = sum(c[i][1] == c[3] for c in cases)
        print(f"{name:<6}{wins:2} strict wins   {best:2} minimum departures")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--bodies", type=Path, help="Also verify eight local GitHub release JSON files")
    p.add_argument("--compare", nargs=2, metavar=("LEFT", "RIGHT"), help="Compare two loop orders")
    p.add_argument("--details", action="store_true", help="Print all scanner results")
    p.add_argument("--swap", nargs="+", metavar="KEY.LINE", help="Try recorded alternatives")
    args = p.parse_args()
    comparison = cycle.compare(*args.compare) if args.compare else None
    catalog, groups = check_reading(args.bodies)
    trial = survey.swap_summary(catalog, groups, args.swap) if args.swap else None
    check_geometry()
    loops, motion = check_loops(), check_movement()
    check_extra()
    drawing = saved("posts.svg")
    ET.fromstring(drawing)
    require(figure.diagram() == drawing, "Different drawing")
    print("Verified 267 items, 1,539 paired views, 7,752 moving traces and two diagrams.")
    if args.bodies:
        print("Verified source bodies, line ranges, references and topic labels.")
    if args.details:
        details(loops, motion)
    if comparison:
        print(comparison)
    if trial:
        print(trial)


if __name__ == "__main__":
    try:
        main()
    except (KeyError, OSError, ValueError) as exc:
        raise SystemExit(str(exc)) from exc
