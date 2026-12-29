#!/usr/bin/env python3
"""Select target-local points from a visible surface pass. Requires NumPy."""

import argparse
import json
from pathlib import Path
import numpy as np


def samples(mask, local, side=3):
    """Take one visible pixel near the centre of each equal-population group.

    mask is H x W and contains booleans or 0 and 1. local is an H x W x 3
    position buffer in the target's coordinate frame, sampled at pixel centres.
    Row zero can be top or bottom. Use a consistent convention in the bank.
    """
    if type(side) is not int or not 1 <= side <= 64:
        raise ValueError("Expected integer grid side between 1 and 64")
    mask, local = np.asarray(mask), np.asarray(local)
    if mask.ndim != 2 or local.shape != (*mask.shape, 3):
        raise ValueError("Expected HxW mask and HxWx3 positions")
    if mask.dtype.kind not in "buif" or not np.all((mask == 0) | (mask == 1)):
        raise ValueError("Use 0/1 or a boolean mask")
    y, x = np.nonzero(mask)
    if len(y) < side * side:
        raise ValueError("Too few target pixels for this grid")
    if local.dtype.kind not in "uif" or not np.isfinite(local[y, x]).all():
        raise ValueError("Need finite local positions on every marked pixel")
    h, w = mask.shape
    result = []
    # Row-major indices give stable tie breaks for repeated Y and X coordinates.
    for band in np.array_split(np.arange(len(y)), side):
        by_x = band[np.argsort(x[band], kind="stable")]
        for cell in np.array_split(by_x, side):
            u, v = x[cell], y[cell]
            distance = ((u - u.mean()) / w) ** 2 + ((v - v.mean()) / h) ** 2
            k = cell[distance.argmin()]
            row, col = int(y[k]), int(x[k])
            result.append(
                dict(pixel=[col, row], point=local[row, col].tolist(), pixels=len(cell))
            )
    return result


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "capture", type=Path, help="Local NumPy archive with mask and local arrays"
    )
    cli.add_argument(
        "--side", type=int, default=3, help="Number of groups on each axis"
    )
    args = cli.parse_args()
    with np.load(args.capture, allow_pickle=False) as data:
        result = samples(data["mask"], data["local"], args.side)
    print(json.dumps(result, allow_nan=False, indent=2))


if __name__ == "__main__":
    main()
