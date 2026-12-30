"""After looking at count.py totals, check the denominator and try a cheap tint.

We train three independent gains and offsets on even side poses in the running
sequence, seed 13 only. We test the other seed on odd poses and turned views.
"""
from pathlib import Path
import argparse
import numpy as np

from count import WIDTHS, groups, save, picture, masks, changes, reduce_tiles


def region(rgb, core):
    yield "body", rgb[:, core]
    here = core[1:-1, 1:-1]
    yield "detail", (4 * rgb[:, 1:-1, 1:-1] - rgb[:, :-2, 1:-1] - rgb[:, 2:, 1:-1]
                     - rgb[:, 1:-1, :-2] - rgb[:, 1:-1, 2:])[:, here]


def registered(rgba):
    # Each retained coarse pixel, all raw fragments in each of its eight
    # neighbours and every seed must be opaque before reduction.
    alpha = rgba[..., 3].min(0).reshape(48, 16, 48, 16).min((1, 3))
    base = np.zeros_like(alpha, dtype=bool)
    base[1:-1, 1:-1] = np.lib.stride_tricks.sliding_window_view(alpha, (3, 3)).min((2, 3)) >= 254
    return base


def build(model, target):
    target.mkdir(exist_ok=True, parents=True)
    sums = {n: np.zeros((4, 3), np.int64) for n in WIDTHS}
    totals = {n: 0 for n in WIDTHS}
    fits, fixed, checks = [], [], []
    for angle, clip, step in groups():
        if angle or clip != "run" or step % 2:
            continue
        raw = picture(model, clip, step, angle)
        for n in WIDTHS:
            _, quad = next(reduce_tiles(raw, n))
            core, _ = masks(quad)
            x, y = quad[0, core, :3], quad[1, core, :3]
            totals[n] += len(x)
            sums[n] += np.stack((x, y, x*x, x*y)).sum(axis=1, dtype=np.int64)
    curves = {}
    for n in WIDTHS:
        x, y, xx, xy = sums[n] / totals[n]
        a = (xy-x*y)/(xx-x*x)
        b = y-x*a
        curves[n] = a, b
        for j, channel in enumerate("RGB"):
            fits.append(dict(px=n, channel=channel, count=totals[n],
                             sumX=sums[n][0,j], sumY=sums[n][1,j],
                             sumXX=sums[n][2,j], sumXY=sums[n][3,j],
                             gain=f"{a[j]:.10f}", offset=f"{b[j]:.10f}"))
    for angle, clip, step in groups():
        name = f"{clip}{step:02d}-{angle}"
        raw = picture(model, clip, step, angle)
        base = registered(raw)
        for n in WIDTHS:
            _, quad = next(reduce_tiles(raw, n))
            core, _ = masks(quad)
            same = np.repeat(np.repeat(base, n//48, axis=0), n//48, axis=1)
            assert not (same & ~core).any()
            for area, pixels in region(quad[..., :3], same):
                fixed.append(dict(pose=name, px=n, area=area,
                                  **changes(pixels, 4 if area == "detail" else 1)))
            if angle or clip != "run" or step % 2:
                a, b = curves[n]
                x, y = quad[2, core, :3], quad[3, core, :3]
                predicted = np.rint(np.clip(a*x + b, 0, 255)).astype(np.int32)
                plain, tint = (x-y)**2, (predicted-y)**2
                error = lambda v: int(v.sum(dtype=np.int64))
                checks.append(dict(pose=name, px=n, pixels=len(x), plain=error(plain),
                                   tint=error(tint), worse=int((tint.sum(1)>plain.sum(1)).sum()),
                                   equal=int((tint.sum(1)==plain.sum(1)).sum())))
    save(target/"tint.tsv", fits)
    save(target/"held.tsv", checks)
    save(target/"fixed.tsv", fixed)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    build(args.model, args.out)
