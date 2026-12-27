#!/usr/bin/env python3
"""Predict cutout loss in power-of-two masks. Requires NumPy and Pillow. Does not write textures."""

import argparse
import json
from pathlib import Path


def libraries():
    try:
        import numpy as np
        from PIL import Image
    except ImportError as err:
        raise ValueError(
            "This optional tool requires Pillow and numpy in the active environment"
        ) from err
    return np, Image


def mask(path, channel):
    np, Image = libraries()
    with Image.open(path) as photo:
        w, h = photo.size
        if w * h > 16777216 or min(w, h) < 16 or w & (w - 1) or h & (h - 1):
            raise ValueError("use a power-of-two input, 16 px minimum per side, 16 MP limit")
        if channel == "alpha":
            if "A" not in photo.getbands():
                raise ValueError(
                    "No explicit alpha band. Select --channel gray or red for a separate mask."
                )
            raw = np.asarray(photo.getchannel("A"))
            scale = 255.0
        elif channel == "gray":
            if photo.mode == "L":
                raw = np.asarray(photo)
                scale = 255.0
            elif photo.format == "PNG" and photo.mode in ("I", "I;16", "I;16B", "I;16L"):
                raw = np.asarray(photo)
                scale = 65535.0
            else:
                raise ValueError("expected an 8-bit grayscale image or 16-bit grayscale PNG")
        else:
            if "R" not in photo.getbands():
                raise ValueError("no red channel")
            raw = np.asarray(photo.getchannel("R"))
            scale = 255.0
        return raw.astype(np.float32) / scale


def reduce2(image):
    h, w = image.shape
    return image.reshape(h // 2, 2, w // 2, 2).mean(axis=(1, 3))


def choose_cut(alpha, target, cut):
    """Closest achievable area without admitting empty texels. Ties prefer the original."""
    np, _ = libraries()
    values, counts = np.unique(alpha[alpha > 0], return_counts=True)
    if len(values) == 0:
        return cut
    options = np.append(values, [cut, 1.0])
    occupancy = (
        np.r_[np.cumsum(counts[::-1])[::-1], np.sum(alpha >= cut), np.sum(alpha >= 1.0)]
        / alpha.size
    )
    return float(options[np.lexsort((abs(options - cut), abs(occupancy - target)))[0]])


def measure(a, cut=0.5, levels=6):
    np, _ = libraries()
    if not (0 < cut <= 1) or not 1 <= levels <= 12:
        raise ValueError("cut must be in (0,1], levels in [1,12]")
    binary = (a >= cut).astype(np.float32)
    ref = float(binary.mean())
    rows = []
    for level in range(1, levels + 1):
        if min(a.shape) < 8:
            break
        a = reduce2(a)
        binary = reduce2(binary)
        h, w = a.shape
        y, x = np.ogrid[:h, :w]
        # Fit the top-left and bottom-right quadrants. Test on the other two.
        fit = (y < h // 2) == (x < w // 2)
        trial = choose_cut(a[fit], float(binary[fit].mean()), cut)
        full = choose_cut(a, ref, cut)

        def score(qualified, truth, threshold):
            visible = (qualified >= threshold).astype(np.float32)
            return dict(
                cutoff=threshold,
                coverage=float(visible.mean()),
                area_error_pp=100 * abs(float(visible.mean()) - float(truth.mean())),
                local_mae=float(abs(visible - truth).mean()),
            )

        rows.append(
            dict(
                level=level,
                width=w,
                height=h,
                default=score(a, binary, cut),
                area_fit=score(a, binary, full),
                withheld_default=score(a[~fit], binary[~fit], cut),
                withheld_fit=score(a[~fit], binary[~fit], trial),
            )
        )
    return dict(
        rule="alpha >= cutoff, linear box means, no bilinear or trilinear sampling",
        base_cutoff=cut,
        base_coverage=ref,
        levels=rows,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("file", type=Path)
    p.add_argument("--channel", choices=["alpha", "red", "gray"], default="alpha")
    p.add_argument("--cutoff", type=float, default=0.5)
    p.add_argument("--levels", type=int, default=6)
    args = p.parse_args()
    try:
        data = measure(mask(args.file, args.channel), args.cutoff, args.levels)
        print(json.dumps(data, indent=2, allow_nan=False))
    except (ValueError, OSError) as exc:
        p.exit(2, f"alpha_mips: {exc}\n")


if __name__ == "__main__":
    main()
