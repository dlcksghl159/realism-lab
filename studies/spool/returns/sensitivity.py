#!/usr/bin/env python3
"""Post hoc stress test of the half-pitch cutoff with a ±0.05-pitch band."""

from collections import Counter
from decimal import Decimal

from generate import GROUPS, SOURCES, pixel_radii_squared, require, run, scan


LIMIT = Decimal("0.5")
BAND = Decimal("0.05")


def bounds(path):
    radii = pixel_radii_squared(path)
    # A point cannot both cross and end inside. Only earlier samples can
    # provide the crossing when the final sample is allowed to move inward.
    prior, last = max(radii[:-1]), radii[-1]
    low, mid, high = (((LIMIT + d) * path[0] / 10) ** 2 for d in (-BAND, 0, BAND))
    certain = prior > high and last <= low
    observed = prior > mid and last <= mid
    possible = prior > low and last <= high
    require(certain <= observed <= possible, "Inconsistent sensitivity bounds")
    return certain, observed, possible


def sensitivity_tables():
    rows = [["collection", "group", "valid", "return_low", "returned", "return_high"]]
    counts = Counter()

    def measure(source, group, path):
        for i, value in enumerate(bounds(path)):
            counts[source, group, i] += value

    for source in SOURCES:
        _, quality = scan(source, measure)
        for group in GROUPS:
            rows.append([source, group, quality[group]["valid"],
                         *(counts[source, group, i] for i in range(3))])
        print(f"{source} verified for sensitivity.")
    return {"sensitivity.csv": rows}


if __name__ == "__main__":
    run(sensitivity_tables)
