#!/usr/bin/env python3
"""Choose one geometry tier per group under a shared triangle budget."""

import argparse
from fractions import Fraction
import json
import math
from pathlib import Path
import sys


def count(v, name):
    if type(v) is not int or not 0 <= v < 2**53:
        raise ValueError(f"{name} must be an integer between 0 and 2^53 - 1")
    return v


def label(s):
    if not isinstance(s, str) or not s.strip():
        raise ValueError("Each group and tier needs a nonempty name")
    return s


def tiers(rows):
    """Pareto frontier including points above or inside edges of the convex hull."""
    if not isinstance(rows, list) or not rows:
        raise ValueError("Provide at least one tier per group")
    names = set()
    options = []
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError("Each tier must be an object")
        key = label(row.get("key"))
        if key in names:
            raise ValueError("Duplicate tier " + key)
        names.add(key)
        n = count(row.get("triangles"), "triangles")
        v = row.get("loss")
        if type(v) not in (int, float) or not 0 <= v <= 1e100 or not math.isfinite(v):
            raise ValueError("Expected a finite nonnegative loss no larger than 1e100")
        options.append((n, Fraction(v), key))
    front = []
    for t in sorted(options):
        if not front or t[1] < front[-1][1]:
            front.append(t)
    return front


def envelope(front):
    """Return the lower hull, with strictly decreasing loss saved per triangle."""
    hull = []
    for c in front:
        while len(hull) >= 2:
            a, b = hull[-2:]
            if (a[1] - b[1]) * (c[0] - b[0]) > (b[1] - c[1]) * (b[0] - a[0]):
                break
            hull.pop()
        hull.append(c)
    return hull


def greedy(options, spare):
    hulls = {name: envelope(front) for name, front in options.items()}
    current = {k: h[0] for k, h in hulls.items()}
    upgrades = []
    for name, h in hulls.items():
        for a, b in zip(h, h[1:]):
            rate = (a[1] - b[1]) / (b[0] - a[0])
            upgrades.append((-rate, name, a, b))
    price = None
    for neg, name, a, b in sorted(upgrades):
        if current[name] != a:
            continue
        size = b[0] - a[0]
        if size > spare:
            if price is None:
                # A fraction of this first skipped edge fills the relaxed budget.
                price = -neg
            continue
        current[name] = b
        spare -= size
    return list(current.values()), price or Fraction(0)


def discrete(options, price, base, slack, spare, max_steps):
    """Exact multiple-choice knapsack. Bound memory and work by refusing large searches."""
    # For any feasible solution, sum of penalties plus price times unspent
    # triangles equals its loss minus the relaxed bound. Both terms are >= 0.
    fixed = {}
    variable = []
    for k, front in options.items():
        candidates = []
        for t in front:
            penalty = t[1] + price * t[0] - base[k]
            if penalty <= slack:
                candidates.append((t[0] - front[0][0], penalty, t))
        if len(candidates) == 1:
            cost, penalty, fixed[k] = candidates[0]
            spare -= cost
            slack -= penalty
        else:
            variable.append((k, candidates))

    # Scale all penalties to integers without rounding. Numeric inputs were
    # read as integers or binary floats, so this shared denominator stays small.
    scale = math.lcm(price.denominator, slack.denominator)
    for _, group in variable:
        for _, p, _ in group:
            scale = math.lcm(scale, p.denominator)
    price, slack = int(price * scale), int(slack * scale)
    # First try the groups nearest a tie. At each step a free completion
    # in reduced costs supplies a new upper bound if it fits.
    variable.sort(key=lambda item: sorted(p for _, p, _ in item[1])[1])
    suffix = sum(next(c for c, p, _ in group if p == 0) for _, group in variable)
    capacity = sum(group[-1][0] for _, group in variable)
    states = {0: (0, None)}
    steps = 0
    for k, candidates in variable:
        suffix -= next(c for c, p, _ in candidates if p == 0)
        capacity -= candidates[-1][0]
        eligible = [
            (c, int(p * scale), t) for c, p, t in candidates if p * scale <= slack
        ]
        steps += len(states) * len(eligible)
        if steps > max_steps:
            raise ValueError(
                "Exact search limit reached. Use the default method or raise --max-steps"
            )
        pool = {}
        for used, (p, node) in states.items():
            for extra, penalty, t in eligible:
                cost = used + extra
                left = spare - cost
                if left < 0:
                    break
                total = p + penalty
                if total + price * max(0, left - capacity) > slack:
                    continue
                if cost not in pool or total < pool[cost][0]:
                    pool[cost] = total, (k, t, node)
                    if left >= suffix:
                        slack = min(slack, total + price * (left - suffix))
        # Discard every state with at least as much original loss as a cheaper state.
        states = {}
        best = None
        for cost in sorted(pool):
            if pool[cost][0] > slack:
                continue
            test = pool[cost][0] - price * cost
            if best is None or test < best:
                states[cost] = pool[cost]
                best = test
    # Costs were visited in ascending order, losses strictly decrease.
    node = states[max(states)][1]
    while node is not None:
        k, t, node = node
        fixed[k] = t
    return [fixed[k] for k in options]


def choose(data, *, exact=False, max_steps=1_000_000):
    """Optimize additive user-supplied loss. Always recheck the assembled scene."""
    if not isinstance(data, dict):
        raise ValueError("Expected an object with budget and groups")
    budget = count(data.get("budget"), "budget")
    groups = data.get("groups")
    if not isinstance(groups, list) or not groups:
        raise ValueError("Provide a nonempty list of groups")
    options = {}
    for group in groups:
        if not isinstance(group, dict):
            raise ValueError("Each group must be an object")
        name = label(group.get("name"))
        if name in options:
            raise ValueError("Duplicate group " + name)
        options[name] = tiers(group.get("tiers"))
    minimum = sum(front[0][0] for front in options.values())
    if minimum > budget:
        raise ValueError(f"Budget {budget} below minimum {minimum}")
    spare = budget - minimum
    picks, price = greedy(options, spare)
    base = {k: min(t[1] + price * t[0] for t in front) for k, front in options.items()}
    lower = sum(base.values()) - price * budget
    initial = sum(t[1] for t in picks)
    if exact:
        picks = discrete(
            options, price, base, initial - lower, spare, count(max_steps, "max_steps")
        )
    spent = sum(t[0] for t in picks)
    loss = sum(t[1] for t in picks)
    assert lower <= loss <= initial and minimum <= spent <= budget
    return dict(
        method="exact" if exact else "hull",
        budget=budget,
        minimum=minimum,
        spent=spent,
        unused=budget - spent,
        loss=float(loss),
        fractional_lower_bound=float(lower),
        additive_gap=float(loss - lower),
        optimal=bool(exact or lower == loss),
        choices=[
            dict(name=name, key=key, triangles=n, loss=float(v))
            for name, (n, v, key) in zip(options, picks)
        ],
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("input", help="JSON file or - for stdin")
    p.add_argument(
        "--exact",
        action="store_true",
        help="Solve the discrete problem, retaining non-hull tiers",
    )
    p.add_argument(
        "--max-steps",
        type=int,
        default=1_000_000,
        help="Limit examined state and tier pairs for --exact",
    )
    a = p.parse_args()
    try:
        data = (
            json.load(sys.stdin)
            if a.input == "-"
            else json.loads(Path(a.input).read_bytes())
        )
        result = choose(data, exact=a.exact, max_steps=a.max_steps)
        print(json.dumps(result, indent=2, allow_nan=False))
    except (ValueError, OSError, OverflowError) as err:
        p.error(str(err))


if __name__ == "__main__":
    main()
