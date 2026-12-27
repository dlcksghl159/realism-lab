"""Sample the background under solid sRGB labels in frozen game captures.

Supply a JSON manifest with a background-only frame, either an L coverage
mask or black and white text mattes, and foreground label boxes. See --help.
Output is a diagnostic. It does not test the legibility of a typeface.
"""

import argparse
import json
from pathlib import Path
import re
import sys


def deps():
    try:
        import numpy as np
        from PIL import Image
    except ImportError as exc:
        raise ValueError("Use an environment with NumPy and Pillow") from exc
    return np, Image


def channel(value):
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def luminance(rgb):
    return sum(channel(v) * w for v, w in zip(rgb, (0.2126, 0.7152, 0.0722)))


def ratios(bg, ink, opacity):
    np, _ = deps()

    def brightness(values):
        linear = np.where(
            values <= 0.04045, values / 12.92, ((values + 0.055) / 1.055) ** 2.4
        )
        return np.sum(linear * np.array([0.2126, 0.7152, 0.0722]), axis=-1) + 0.05

    a = brightness(bg)
    b = (
        luminance(ink) + 0.05
        if opacity == 1
        else brightness(bg * (1 - opacity) + ink * opacity)
    )
    return np.maximum(a, b) / np.minimum(a, b)


def underlay(bg, ink, target, white):
    # For an opaque solid ink, the limiting background luminance is monotone
    # as a uniform black or white sRGB scrim approaches its endpoint.
    light = luminance(ink) + 0.05
    limit = light * target if white else light / target
    if (white and limit > 1.05) or (not white and limit < 0.05):
        return None
    lo, hi = 0, 1
    for _ in range(14):
        mid = (lo + hi) * 0.5
        mix = bg * (1 - mid) + float(white) * mid
        np, _ = deps()
        y = (
            np.where(mix <= 0.04045, mix / 12.92, ((mix + 0.055) / 1.055) ** 2.4)
            * [0.2126, 0.7152, 0.0722]
        ).sum(axis=1) + 0.05
        if y.min() >= limit if white else y.max() <= limit:
            hi = mid
        else:
            lo = mid
    return hi


def load(folder, src, mask=False):
    np, Image = deps()
    if not isinstance(src, str) or not src:
        raise ValueError("Expected a local image path")
    path = Path(src)
    if (
        path.is_absolute()
        or path.drive
        or ".." in path.parts
        or not (folder / path).resolve().is_relative_to(folder)
    ):
        raise ValueError("Use image paths under the manifest folder")
    with Image.open(folder / path) as im:
        if im.mode not in (("L",) if mask else ("RGB", "RGBA")):
            raise ValueError("Use 8-bit L masks and 8-bit sRGB images")
        if im.mode == "RGBA" and im.getextrema()[3][0] != 255:
            raise ValueError("Flatten the capture on its actual background")
        return np.asarray(im.convert("L" if mask else "RGB"), dtype="f") / 255


def evaluate(folder, frame, cutoff, suggest=False):
    np, _ = deps()
    bg = load(folder, frame["background"])
    h, w = bg.shape[:2]
    if "mask" in frame:
        if "white" in frame or "black" in frame:
            raise ValueError("Use one coverage source")
        mask = load(folder, frame["mask"], True)
    else:
        white = load(folder, frame["white"])
        black = load(folder, frame["black"])
        if white.shape != bg.shape or black.shape != bg.shape:
            raise ValueError("Mismatched frames")
        delta = white - black
        if delta.min() < -1.1 / 255:
            raise ValueError("Reversed mattes or a moving frame")
        mask = delta.mean(axis=2)
    if mask.shape != (h, w):
        raise ValueError("Mismatched mask")
    result = {}
    labels = frame["labels"]
    if not isinstance(labels, list) or not labels:
        raise ValueError("Supply labels")
    for label in labels:
        key = label["name"]
        if not isinstance(key, str) or not key or key in result:
            raise ValueError("Each label needs a distinct name")
        x, y, b, d = label["rect"]
        if (
            not all(type(v) is int for v in (x, y, b, d))
            or min(x, y) < 0
            or min(b, d) <= 0
            or x + b > w
            or y + d > h
        ):
            raise ValueError(f"Invalid rectangle for {key}")
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", label["ink"]):
            raise ValueError("Use #RRGGBB ink")
        ink = np.array(list(bytes.fromhex(label["ink"][1:])), dtype="d") / 255
        target = float(label.get("target", 4.5))
        alpha = float(label.get("opacity", 1))
        if not 1 <= target <= 21 or not 0 < alpha <= 1:
            raise ValueError("Invalid contrast target or opacity")
        row, col = np.nonzero(mask[y : y + d, x : x + b] >= cutoff)
        if not len(row):
            raise ValueError(f"Empty mask for {key}")
        pixels = bg[y + row, x + col].astype("d")
        r = ratios(pixels, ink, alpha)
        worst = int(r.argmin())
        item = dict(
            minimum=float(r[worst]),
            p01=float(np.quantile(r, 0.01)),
            median=float(np.median(r)),
            target=target,
            pixels=len(r),
            below=int(np.count_nonzero(r < target)),
            point=[int(x + col[worst]), int(y + row[worst])],
        )
        if suggest and item["below"] and alpha == 1:
            item["scrim"] = {
                name: underlay(pixels, ink, target, white)
                for name, white in [("black", False), ("white", True)]
            }
        result[key] = item
    return result


def analyze(file, cutoff=0.25, suggest=False):
    if not 0 < cutoff <= 1:
        raise ValueError("Mask cutoff must be in (0,1]")
    file = Path(file).resolve()
    frames = json.loads(file.read_text(encoding="utf8"))["frames"]
    if not isinstance(frames, list) or not frames:
        raise ValueError("Supply frames")
    output = {}
    for frame in frames:
        key = frame["name"]
        if not isinstance(key, str) or not key or key in output:
            raise ValueError("Each frame needs a distinct name")
        output[key] = evaluate(file.parent, frame, cutoff, suggest)
    rows = [row for labels in output.values() for row in labels.values()]
    return dict(
        cutoff=cutoff,
        measurements=len(rows),
        flagged=sum(s["below"] > 0 for s in rows),
        frames=output,
    )


def main(argv=None):
    p = argparse.ArgumentParser(
        description=__doc__,
        epilog="Use exact, unscaled screen captures and [x, y, width, height] rectangles in image pixels from the top left. Supply opaque #RRGGBB ink, optional opacity and a contrast target for each label.",
    )
    p.add_argument("file", type=Path)
    p.add_argument(
        "--cutoff", default=0.25, type=float, help="Coverage threshold, default 0.25"
    )
    p.add_argument(
        "--scrim",
        action="store_true",
        help="Suggest black or white plate opacity for opaque ink",
    )
    p.add_argument(
        "--strict",
        action="store_true",
        help="Exit with status 1 if any sampled pixel falls short",
    )
    args = p.parse_args(argv)
    try:
        result = analyze(args.file, args.cutoff, args.scrim)
    except (ValueError, KeyError, TypeError, OSError) as exc:
        p.error(str(exc))
    print(json.dumps(result, indent=2, allow_nan=False))
    return int(bool(args.strict and result["flagged"]))


if __name__ == "__main__":
    sys.exit(main())
