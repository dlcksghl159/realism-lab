"""Compare aligned type or icon masks against a larger raster. Requires Pillow."""

import argparse
import json
from pathlib import Path


def coverage(path, mode):
    try:
        from PIL import Image
    except ImportError as exc:
        raise ValueError("Use an environment with Pillow") from exc
    with Image.open(path) as im:
        if im.format != "PNG" or getattr(im, "is_animated", False):
            raise ValueError(f"{path} must be a still PNG")
        if im.mode not in ("L", "LA", "RGB", "RGBA"):
            raise ValueError(f"{path} must have grayscale or RGB samples")
        if mode == "alpha":
            if "A" not in im.getbands():
                raise ValueError(f"{path} has no alpha channel")
            data = im.getchannel("A").tobytes()
        else:
            if im.convert("RGBA").getchannel("A").getextrema() != (255, 255):
                raise ValueError(
                    f"{path} has transparency. Select --ink alpha or flatten"
                )
            if "R" in im.getbands():
                r, g, b = (v.tobytes() for v in im.convert("RGB").split())
                if r != g or r != b:
                    raise ValueError(f"Expected a grayscale mask, got colour in {path}")
                data = r
            else:
                data = im.getchannel("L").tobytes()
            if mode == "black":
                data = bytes(255 - x for x in data)
        return im.size, data


def measure(size, mask, ref_size, reference):
    """Score code-value coverage. Area reduce by exact integer sums."""
    w, h = size
    rw, rh = ref_size
    n = rw // w
    if n < 1 or n * w != rw or n * h != rh:
        raise ValueError(
            "Reference must be an equal or larger integer multiple on both axes"
        )
    if not sum(reference):
        raise ValueError("The reference contains no ink")
    if not sum(mask):
        raise ValueError("The candidate contains no ink")
    unit = n * n
    loss = soft = target_soft = 0
    for i, q in enumerate(mask):
        y, x = divmod(i, w)
        start = (y * rw + x) * n
        p = sum(sum(reference[j : j + n]) for j in range(start, start + n * rw, rw))
        loss += abs(q * unit - p)
        if 255 <= 10 * q <= 9 * 255:
            soft += q
        if 255 * unit <= 10 * p <= 9 * 255 * unit:
            target_soft += p
    return {
        "pixels": [w, h],
        "reference_scale": n,
        "absolute_error_per_reference_ink": loss / sum(reference),
        "ink_ratio": sum(mask) * unit / sum(reference),
        "partial_ink": soft / sum(mask),
        "reference_partial_ink": target_soft / sum(reference),
    }


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("reference", type=Path)
    p.add_argument("candidates", type=Path, nargs="+")
    p.add_argument("--ink", choices=("white", "black", "alpha"), default="white")
    args = p.parse_args()
    try:
        ref = coverage(args.reference, args.ink)
        results = []
        shape = None
        for path in args.candidates:
            size, data = coverage(path, args.ink)
            if shape and size != shape:
                raise ValueError("Keep all candidate dimensions the same")
            shape = size
            results.append({"file": str(path), **measure(size, data, *ref)})
        print(json.dumps(results, indent=2))
    except (OSError, ValueError) as exc:
        p.error(str(exc))
