"""A separate, fixed-landing game clock. This part uses no ratings."""

from decimal import Decimal as D, ROUND_HALF_UP
from fractions import Fraction as Q
from prepare import tab


def nearest(n):
    return int(n.to_integral_value(rounding=ROUND_HALF_UP))


def row(k, total, split, direction):
    base = int(total*split)
    assert base == total*split
    slow, fast = (D(".84"), D("1.19")) if k == "label" else (D("-.175").exp(), D(".175").exp())
    up, down = (fast, slow) if direction == "U" else (slow, fast)
    rise = base/up
    fall = (total-base)/down
    free = nearest(rise)+nearest(fall)
    locked = nearest(total*rise/(rise+fall))
    assert 0 < locked < total
    return (k, total, str(split), direction, base, rise, fall, nearest(rise), nearest(fall),
            free-total, locked, total-locked, D(base)/locked, D(total-base)/(total-locked))


def clocks():
    records = []
    counts = []
    for split in (Q(1, 2), Q(1, 3), Q(2, 3)):
        step = 2 if split == Q(1, 2) else 6
        for k in ("label", "exp"):
            for direction in "UD":
                group = [row(k, length, split, direction) for length in range(12, 121, step)]
                records.extend(group)
                error = [r[9] for r in group]
                counts.append((str(split), k, direction, len(group), sum(x < 0 for x in error),
                               error.count(0), sum(x > 0 for x in error), min(error), max(error)))
    return {"ticks.tsv": tab([["input", "total", "split", "dir", "base_up", "new_up",
                              "new_down", "rounded_up", "rounded_down", "error",
                              "lock_up", "lock_down", "effective_up", "effective_down"], *records]),
            "timing.tsv": tab([["split", "input", "dir", "n", "early", "on_time", "late",
                                "min", "max"], *counts])}
