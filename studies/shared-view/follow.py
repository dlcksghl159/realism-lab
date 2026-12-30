"""Post-pilot test of the scan window, phase and horizontal sample spacing."""

from fractions import Fraction
from itertools import product
from math import fsum

from fixture import DISCRETE, Fixture
from raster import area, sample_grid, spans

FULL = range(-640, 641)
EIGHTHS = range(8)
STRIPES = (Fraction(1), Fraction(149, 100), Fraction(3, 2))


def trials(rule, width):
    f = Fixture(2)
    j = f.join(rule)
    lengths = tuple(area(spans(j, iq / 4, float(width))) for iq in FULL)
    single = []
    for i in EIGHTHS:
        hits = sample_grid(rule, f.delta, Fraction(i, 8), FULL, width)
        single.append(tuple(len(hits[iq]) for iq in FULL))
    # Shifting the phase by an integer cannot change the set of grid locations.
    # Use the same eight scans to evaluate offsets of +/- two eighths.
    paired = [
        tuple((a + b) / 2 for a, b in zip(single[(i - 2) % 8], single[(i + 2) % 8]))
        for i in EIGHTHS
    ]
    return lengths, single, paired


def summary(lengths, estimates):
    missed = [{iq for iq, x in zip(FULL, row) if x == 0} for row in estimates]
    counts = list(map(len, missed))
    peak = max(abs(a - b) for row in estimates for a, b in zip(lengths, row))
    return min(counts), max(counts), len(set.union(*missed)), len(set.intersection(*missed)), peak


def expanded_scan():
    fields = ("min", "max", "union", "always", "peak_error")
    yield (
        "rule",
        "width_px",
        "no_area",
        "sum_width",
        *(f"{prefix}_{field}" for prefix in ("one", "pair") for field in fields),
    )
    for rule, width in product(DISCRETE, STRIPES):
        lengths, single, paired = trials(rule, width)
        yield (
            rule.name,
            float(width),
            lengths.count(0),
            fsum(lengths),
            *summary(lengths, single),
            *summary(lengths, paired),
        )
