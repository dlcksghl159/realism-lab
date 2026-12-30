"""Quantization after the join. No threshold is applied to a color mixture."""

from fractions import Fraction
from math import floor

from join import Join, Rule

QUARTERS = range(-320, 321)
PHASES = (0, 1)  # units of half a pixel


def spans(join: Join, center: float, width=1.0):
    """Covered screen intervals for an infinite stripe in a horizontal sweep.

    Compute the continuous preimage before raster sampling. This fixture avoids
    degenerate flat intervals. Endpoints alone have zero measure.
    """
    if join.normal != (1.0, 0.0) or join.rule.kind == "fade":
        raise ValueError("need a horizontal scan through one geometric map")
    low, high = center - width / 2, center + width / 2
    d = join.d
    if join.rule.kind == "A":
        return [(low + d, high + d)]
    if join.rule.kind == "B":
        return [(low - d, high - d)]
    if join.rule.kind == "cut":
        left, right = (low + d, min(0.0, high + d)), (max(0.0, low - d), high - d)
        return [(a, b) for a, b in (left, right) if a < b]
    endpoints = sorted((*join.roots(low), *join.roots(high)))
    return [
        (a, b) for a, b in zip(endpoints, endpoints[1:]) if low <= join.axis((a + b) / 2) < high
    ]


def area(intervals):
    return sum(b - a for a, b in intervals)


def pixel_area(intervals, center):
    return sum(max(0, min(b, center + 0.5) - max(a, center - 0.5)) for a, b in intervals)


def read_exact(rule: Rule, d: Fraction, x: Fraction):
    """Independent exact arithmetic at output pixel centers, no root finder."""
    if rule.kind == "A" or (rule.kind == "cut" and x < 0):
        return x - d
    if rule.kind in ("B", "cut"):
        return x + d
    if not rule.ramp:
        raise ValueError("a color blend needs separate endpoint weights")
    # Write the signed cubic as an ordinary smoothstep in [0,1].
    h = Fraction(rule.half)
    t = min(1, max(0, (x + h) / (2 * h)))
    if rule.kind == "eased":
        edge = min(t, 1 - t)
        if 6 * edge < 1:
            t = Fraction(18, 5) * edge**2
            t = t if x < 0 else 1 - t
        else:
            t = (12 * t - 1) / 10
    if rule.kind == "cubic":
        t = (3 - 2 * t) * t**2
    return x + d * (2 * t - 1)


def sampled(rule, d, phase):
    """For each chart stripe, which output samples fall inside it?"""
    return sample_grid(rule, d, Fraction(phase, 2), QUARTERS, Fraction(1))


def sample_grid(rule, d, phase, quarters, width):
    """A regular horizontal grid with arbitrary rational phase and stripe width."""
    hits = {q: [] for q in quarters}
    limit = 2 + int(max(abs(quarters[0]), abs(quarters[-1])) / 4 + abs(d) + width + abs(phase))
    for i in range(-limit, limit + 1):
        chart = read_exact(rule, d, i + phase)
        # q/4 - width/2 <= chart < q/4 + width/2. Include lower edges only.
        first = floor(4 * chart - 2 * width) + 1
        last = floor(4 * chart + 2 * width)
        for q in range(first, last + 1):
            if q in hits:
                hits[q].append(i)
    return hits


def runs(indices):
    return int(bool(indices)) + sum(b > a + 1 for a, b in zip(indices, indices[1:]))
