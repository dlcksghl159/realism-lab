#!/usr/bin/env python3
"""Estimate cutout area, local error and motion from a mask or atlas tile. Needs NumPy and Pillow."""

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


def mask(path, channel, tile=None):
    np, Image = libraries()
    with Image.open(path) as photo:
        w, h = photo.size
        fmt = photo.format
        if w * h > 16777216:
            raise ValueError("use an input up to 16 MP")
        if tile is not None:
            col, row, columns, rows = tile
            if not (0 <= col < columns and 0 <= row < rows and w % columns == 0 and h % rows == 0):
                raise ValueError("use a zero-based tile within an evenly divided grid")
            w, h = w // columns, h // rows
            photo = photo.crop((col * w, row * h, (col + 1) * w, (row + 1) * h))
        if min(w, h) < 16 or w % 2 or h % 2:
            raise ValueError("use even dimensions of at least 16 px per side after cropping")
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
            elif fmt == "PNG" and photo.mode in ("I", "I;16", "I;16B", "I;16L"):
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
        np.r_[np.cumsum(counts[::-1])[::-1], np.sum(alpha >= cut), np.sum(alpha >= 1.0)] / alpha.size
    )
    return float(options[np.lexsort((abs(options - cut), abs(occupancy - target)))[0]])


def phases(a, finer_binary, thresholds):
    """Interior error on a translating card at exactly one pixel per mip texel."""
    np, _ = libraries()
    h, w = a.shape
    center = a[1:-1, 1:-1]
    center_area = reduce2(finer_binary[2:-2, 2:-2])
    baseline = {k: (center >= c).astype(np.float32) - center_area for k, c in thresholds.items()}
    result = {k: dict(area_error_pp=0.0, local_mae=0.0, change_mae=0.0) for k in thresholds}
    for dy in [-1, 0, 1]:
        for dx in [-1, 0, 1]:
            if dx == dy == 0:
                continue
            # Offsets are half an output pixel. Bilinear alpha and exact
            # reference coverage use different data at different resolutions.
            y = slice(1 + dy, h - 1 + dy)
            x = slice(1 + dx, w - 1 + dx)
            alpha = (center + a[y, 1:-1] + a[1:-1, x] + a[y, x]) * 0.25
            truth = reduce2(finer_binary[2 + dy : -2 + dy, 2 + dx : -2 + dx])
            for k, c in thresholds.items():
                error = (alpha >= c).astype(np.float32) - truth
                row = result[k]
                row["area_error_pp"] += 100 * abs(float(error.mean())) / 8
                row["local_mae"] += float(abs(error).mean()) / 8
                row["change_mae"] += float(abs(error - baseline[k]).mean()) / 8
    return result


def measure(a, cut=0.5, levels=6, *, motion=False, candidate=None):
    np, _ = libraries()
    if not (0 < cut <= 1) or not 1 <= levels <= 12:
        raise ValueError("cut must be in (0,1], levels in [1,12]")
    if candidate is not None and not 0 < candidate <= 1:
        raise ValueError("candidate must be in (0,1]")
    if a.ndim != 2 or min(a.shape) < 8 or any(k % 2 for k in a.shape):
        raise ValueError("expected an even 2D mask with room for at least one reduction")
    if motion and a.size > 4194304:
        raise ValueError("use at most 4 MP for the optional motion test")
    binary = (a >= cut).astype(np.float32)
    ref = float(binary.mean())
    rows = []
    for level in range(1, levels + 1):
        if min(a.shape) < 8 or any(k % 2 for k in a.shape):
            break
        finer = binary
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
        if candidate is not None:
            rows[-1]["candidate"] = score(a, binary, candidate)
        if motion:
            limits = {"default": cut, "area_fit": full}
            if candidate is not None:
                limits["candidate"] = candidate
            rows[-1]["half_pixel"] = phases(a, finer, limits)
    return dict(
        rule=(
            "alpha >= cutoff, box mips and eight half-pixel bilinear translations, no trilinear"
            if motion
            else "alpha >= cutoff, linear box means, no bilinear or trilinear sampling"
        ),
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
    p.add_argument(
        "--tile",
        type=int,
        nargs=4,
        metavar=("X", "Y", "COLUMNS", "ROWS"),
        help="Measure a single zero-based cell in an even atlas grid",
    )
    p.add_argument("--motion", action="store_true", help="Compare eight bilinear translation phases")
    p.add_argument("--candidate", type=float, help="Extra cutoff on the reduced images only")
    args = p.parse_args()
    try:
        data = measure(
            mask(args.file, args.channel, args.tile),
            args.cutoff,
            args.levels,
            motion=args.motion,
            candidate=args.candidate,
        )
        print(json.dumps(data, indent=2, allow_nan=False))
    except (ValueError, OSError) as exc:
        p.exit(2, f"alpha_mips: {exc}\n")


if __name__ == "__main__":
    main()
