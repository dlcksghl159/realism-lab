"""Four-post scanner fixture. Every input is synthetic."""

from collections import Counter
from dataclasses import dataclass, field
from fractions import Fraction
from itertools import combinations, permutations, product
from math import floor

POSTS = "ABCD"
MODES = (1, -1)
POLICIES = ("Rank", "Mask", "Map", "Switch")
POSES = (0, *range(248, 265), 512)
COATINGS = tuple(product((-1, 0, 1), repeat=4))
WORLD = ((-2, 0, 4), (Fraction(-1, 2), 2, 8), (Fraction(1, 4), -1, 4), (4, 0, 8))
EXAMPLE = (1, 0, -1, 1)


def sprites(k):
    return tuple(
        (x - Fraction(speed * k, 256), y)
        for x, y, speed in ((192, 180, 64), (304, 116, 32), (336, 244, 64), (448, 180, 32))
    )


def project(k):
    eye = Fraction(k, 256)
    return tuple((320 + 256 * (x - eye) / z, 180 - Fraction(256 * y, z)) for x, y, z in WORLD)


def columns(k):
    return {name: floor(x) for name, (x, _) in zip(POSTS, project(k))}


def rank(policy, lens, scores, cols, inspected=False, posts=POSTS):
    """lens is +1 for stripes and -1 for dots. scores is keyed by the visible letter."""
    if policy not in POLICIES:
        raise ValueError(policy)
    if policy == "Map" or (policy == "Switch" and not inspected):
        return "".join(sorted(posts, key=lambda p: (cols[p], p)))
    ranked = sorted(posts, key=lambda p: (-lens * scores[p], cols[p], p))
    if policy == "Mask" and not inspected:
        # The display lost the score, but its incoming list is already in score order.
        ranked.sort(key=cols.__getitem__)
    return "".join(ranked)


def advance(order, here):
    return order[(order.index(here) + 1) % len(order)]


def route(order, here):
    path = here
    for _ in order:
        here = advance(order, here)
        path += here
    return path


def mismatch(a, b):
    """One-based press of first difference, or 0 if the entire loop agreed."""
    return next((step for step, (x, y) in enumerate(zip(a, b)) if x != y), 0)


def visits(order):
    return [route(order, start) for start in POSTS]


def compare(a, b):
    """Two frozen loops, one character per public ID. First item is the default."""
    if (
        not a.isascii()
        or not a.isalnum()
        or len(a) < 2
        or len(set(a)) != len(a)
        or sorted(a) != sorted(b)
    ):
        raise ValueError("Supply two orders of the same distinct letters or digits, at least two")
    out = [f"Defaults  {a[0]} / {b[0]}", "Start  Left  Right  First different press"]
    for start in sorted(a):
        x, y = route(a, start), route(b, start)
        out.append(f"{start}      {x}  {y}  {mismatch(x, y) or '-'}")
    return "\n".join(out)


def frequencies(paths):
    return [Counter(step) for step in zip(*paths)]


@dataclass
class Tally:
    views: int = 0
    set_changes: int = 0
    count_changes: int = 0
    default_changes: int = 0
    ring_changes: int = 0
    first_difference: Counter = field(default_factory=Counter)
    weak_default: int = 0


def measure():
    """A view pairs both lenses at one pose with one coating assignment."""
    totals = {policy: Tally() for policy in POLICIES}
    for k in POSES:
        cols = columns(k)
        for coating in COATINGS:
            scores = dict(zip(POSTS, coating))
            for policy, tally in totals.items():
                a, b = (rank(policy, lens, scores, cols) for lens in MODES)
                paths_a, paths_b = visits(a), visits(b)
                tally.views += 1
                tally.set_changes += set(a) != set(b)
                tally.count_changes += frequencies(paths_a) != frequencies(paths_b)
                tally.default_changes += a[0] != b[0]
                tally.ring_changes += paths_a != paths_b
                tally.first_difference.update(mismatch(x, y) for x, y in zip(paths_a, paths_b))
                for lens in MODES:
                    post = rank(policy, lens, scores, cols, inspected=True)[0]
                    tally.weak_default += lens * scores[post] < max(lens * v for v in coating)
    return totals


def shared_best(coating):
    """All posts that attain the maximum for each lens."""
    best = set(POSTS)
    for lens in MODES:
        values = [lens * v for v in coating]
        best &= {p for p, v in zip(POSTS, values) if v == max(values)}
    return best


def gesture(orders, start, mode):
    """One pass over a fixed roster. Return the visited IDs and skipped live edges."""
    if mode not in {"Live", "Pin", "Skip"}:
        raise ValueError(mode)
    path = start
    misses = 0
    for current in orders:
        source = orders[0] if mode == "Pin" else current
        chosen = advance(source, path[-1])
        if mode == "Skip":
            for _ in current:
                if chosen not in path:
                    break
                chosen = advance(current, chosen)
            else:
                raise ValueError("Start a new pass after visiting every post")
        misses += chosen != advance(current, path[-1])
        path += chosen
    return path, misses


def moving():
    """Three presses at distinct poses in either direction, with no membership changes."""
    orders = {k: rank("Map", 1, {}, columns(k)) for k in POSES}
    result = {name: Counter() for name in ("Live", "Pin", "Skip")}
    for triple in combinations(POSES, 3):
        for steps in (triple, triple[::-1]):
            lists = [orders[k] for k in steps]
            for start in POSTS:
                for mode in result:
                    path, misses = gesture(lists, start, mode)
                    result[mode][len(set(path)) == len(POSTS), misses] += 1
    return result


def moving_posts():
    """Challenge both coverage policies with freely rearranged circular orders."""
    rings = [POSTS[0] + "".join(tail) for tail in permutations(POSTS[1:])]
    for second, third in product(rings, repeat=2):
        orders = (POSTS, second, third)
        paths = [gesture(orders, "A", mode) for mode in ("Pin", "Skip")]
        # For the benchmark only, choose the route with advance knowledge of all three orders.
        edges = [set(zip(s, s[1:] + s[0])) for s in orders]
        best = min(
            sum((a, b) not in step for a, b, step in zip(path, path[1:], edges)) for path in rings
        )
        yield orders, *paths, best
