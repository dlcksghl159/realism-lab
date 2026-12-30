"""Exact layer coverage, subset loss and ordering checks for the same game cabinet."""

from collections import Counter
from fractions import Fraction
from functools import lru_cache
from itertools import combinations, permutations, product
from math import comb, factorial
from typing import NamedTuple

from screen import need, render_table


class Part(NamedTuple):
    name: str
    owner: str
    answer: str
    # Bounds in tenths of a world unit.
    left: int
    right: int
    bottom: int
    top: int


PASS, BLOCK, BLANK, WAIT = "pass", "block", "blank", "wait"
ACTIONS = {"release", "take"}
PLATES = {
    1: Part("glint", "frame", PASS, -26, 26, -18, 18),
    2: Part("filigree", "frame", PASS, -18, 12, -12, 14),
    3: Part("etching", "pane", PASS, -11, 16, -9, 11),
    4: Part("stripe", "pane", PASS, -7, 8, -6, 6),
    5: Part("button", "button", "release", 3, 9, -4, 4),
    6: Part("band", "frame", BLOCK, -13, 13, -8, 8),
    8: Part("shelf", "shelf", "take", -31, 31, -16, 16),
}
LIMITS = range(1, len(PLATES) + 1)
VIEWS = ("board", "perspective")
WIDTH, HEIGHT = 16, 8  # Relative addresses run from -WIDTH to +WIDTH, endpoints included.


def hits(view, c, u, v):
    """Inverse projection in units of 1/160. Depth doubles as input order."""
    found = []
    for depth, plate in PLATES.items():
        step = 40 if view == "board" else 5 * depth
        x = c * 160 + step * u
        y = step * v
        if 16 * plate.left < x < 16 * plate.right and 16 * plate.bottom < y < 16 * plate.top:
            found.append(depth)
    return tuple(found)


def projection(view, c):
    """Independently project the four edges to the display address plane."""
    for d, plate in PLATES.items():
        scale = 4 if view == "board" else Fraction(32, d)
        edges = tuple(
            scale * (Fraction(start, 10) - shift)
            for start, shift in (
                (plate.left, c),
                (plate.right, c),
                (plate.bottom, 0),
                (plate.top, 0),
            )
        )
        need(all(edge.denominator > 1 for edge in edges), "Unspecified boundary")
        yield d, edges


def reference(pieces):
    # Explicit rules independent of the stream implementation.
    if 5 in pieces:
        return "release"
    if 6 in pieces:
        return BLOCK
    if 8 in pieces:
        return "take"
    return BLANK


def collect():
    grids = {view: Counter() for view in VIEWS}
    for c in (-1, 0, 1):
        bounds = {view: list(projection(view, c)) for view in VIEWS}
        for u, v in product(range(-WIDTH, WIDTH + 1), range(-HEIGHT, HEIGHT + 1)):
            back = []
            for view in VIEWS:
                full = hits(view, c, u, v)
                forward = tuple(
                    d
                    for d, (left, right, bottom, top) in bounds[view]
                    if left < u < right and bottom < v < top
                )
                need(full == forward, "Projection mismatch")
                grids[view][full] += 1
                back.append(8 in full)
            need(back[0] == back[1], "Unequal footprint on the shelf")
    return grids


def first(pieces):
    for d in sorted(pieces):
        if PLATES[d].answer != PASS:
            return PLATES[d].answer
    return BLANK


def per_owner(full, split):
    kept = {}
    for d in reversed(full):
        owner = "lock" if split and d == 6 else PLATES[d].owner
        kept[owner] = min(d, kept.get(owner, d))
    return first(kept.values())


@lru_cache(maxsize=None)
def delivery(full):
    """Enumerate distinct orders once per intersection list, checking every prefix."""
    n = len(full)
    truth = reference(full)
    need(first(full) == truth and per_owner(full, True) == truth, "Bad complete reference")
    counts = [Counter() for _ in range(n + 1)]
    for sequence in permutations(full):
        best = None
        counts[0][BLANK] += 1
        for size, d in enumerate(sequence, 1):
            # Store one decisive record. Ignoring a part cannot stop the stream.
            if PLATES[d].answer != PASS and (best is None or d < best):
                best = d
            outcome = PLATES[best].answer if best is not None else BLANK
            counts[size][outcome] += 1
        need((PLATES[best].answer if best is not None else BLANK) == truth, "Lost a hit")
    results = []
    for k, row in enumerate(counts):
        subsets = Counter(first(group) for group in combinations(full, k))
        need(sum(subsets.values()) == comb(n, k), "Subset count mismatch")
        scale = factorial(k) * factorial(n - k)
        need(row == Counter({a: num * scale for a, num in subsets.items()}), "Order mismatch")
        probs = {a: Fraction(num, factorial(n)) for a, num in row.items()}
        need(sum(probs.values()) == 1, "Missing probability")
        if truth == BLOCK:
            need(8 in full and 5 not in full, "A blocked ray must have one rear command")
            expected = Fraction(k * (n - k), n * (n - 1))
            need(probs.get("take", 0) == expected, "Lost the analytic counterexample")
        results.append(probs)
    return results


def evaluate(full, policy, limit):
    if policy == "owner":
        return {per_owner(full, False): 1}
    if policy == "split":
        return {per_owner(full, True): 1}
    if policy == "nearest":
        return {first(sorted(full)[:limit]): 1}
    if policy == "hold" and len(full) >= limit:
        return {WAIT: 1}
    need(policy in ("prefix", "hold", "stream"), policy)
    return delivery(full)[min(limit, len(full))]


def score(grid, policy, limit):
    """Weight each address once. A crowded address gets no extra votes."""
    totals = Counter()
    for full, count in grid.items():
        goal = reference(full)
        outcomes = evaluate(full, policy, limit)
        totals["requests"] += count
        if goal in ACTIONS:
            totals["actions"] += count
        if goal == BLOCK:
            totals["blocks"] += count
            if any(a in ACTIONS for a in outcomes):
                totals["possible"] += count
        for actual, p in outcomes.items():
            weight = count * p
            if actual == goal:
                totals["right"] += weight
            elif goal in ACTIONS:
                totals["wrong" if actual in ACTIONS else "missed"] += weight
                if actual == WAIT:
                    totals["held"] += weight
                    if len(full) == limit:
                        totals["exactly_full"] += weight
            elif goal == BLOCK:
                totals["leaks" if actual in ACTIONS else "lost_block"] += weight
            else:
                need(goal == BLANK and actual == WAIT, "Action on an empty address")
                totals["held_blank"] += weight
    partitions = ["right", "wrong", "missed", "leaks", "lost_block", "held_blank"]
    need(sum(totals[k] for k in partitions) == totals["requests"] == 1683, "Scoring error")
    if policy in ("stream", "split") or (policy in ("prefix", "nearest") and limit == 7):
        need(totals["right"] == totals["requests"], "Complete comparison mismatch")
    if policy in ("hold", "nearest"):
        need(not totals["possible"], "Ordered or withheld response leaked")
    return totals


def cabinet():
    # The same prefix permits two different complete answers.
    present = (1, 2, 8, 6, 3, 4)
    absent = (1, 2, 8, 3, 4)
    need(present[:3] == absent[:3] and first(present[:3]) == "take", "Changed witness")
    need(first(present) == BLOCK and first(absent) == "take", "Witness must need the omitted hit")
    rows = [
        [
            "view",
            "policy",
            "capacity",
            "addresses",
            "blocks",
            "actions",
            "blank",
            "can_leak",
            "leak_pct_blocks",
            "missed_pct_actions",
            "wrong_pct_actions",
            "right_pct_all",
            "withheld_actions",
            "exactly_full_actions_withheld",
        ]
    ]
    for view, grid in collect().items():
        pieces = hits(view, 0, 0, 0)
        need(pieces == (1, 2, 3, 4, 6, 8), "Center drifted")
        need(delivery(pieces)[3]["take"] == Fraction(3, 10), "Center leak")
        for policy in ("prefix", "nearest", "hold", "owner", "split", "stream"):
            variable = policy in ("prefix", "nearest", "hold")
            for limit in LIMITS if variable else [len(PLATES)]:
                totals = score(grid, policy, limit)
                n, b, a = (totals[k] for k in ("requests", "blocks", "actions"))

                def percent(key, denominator):
                    return f"{100 * float(totals[key]) / denominator:.4f}"

                rows.append(
                    [
                        view,
                        policy,
                        limit if variable else "-",
                        n,
                        b,
                        a,
                        n - b - a,
                        totals["possible"],
                        percent("leaks", b),
                        percent("missed", a),
                        percent("wrong", a),
                        percent("right", n),
                        totals["held"],
                        totals["exactly_full"],
                    ]
                )
    return render_table(rows)
