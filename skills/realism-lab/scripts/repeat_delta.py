"""Does a signed A to B image change repeat? Use two independent, matched pairs.
Requires Pillow and NumPy. Compares opaque 8-bit RGB code values, with no color
conversion or registration. Match camera, lighting and time before using it.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def image(path):
    with Path(path).open("rb") as fp:
        header = fp.read(25)
    if header.startswith(b"\x89PNG\r\n\x1a\n") and header[24:25] != b"\x08":
        raise ValueError("PNG captures must use 8 bits per channel")
    with Image.open(path) as src:
        if src.mode != "RGB" or "transparency" in src.info:
            raise ValueError(
                "Use opaque 8-bit RGB captures in the same display encoding"
            )
        return np.asarray(src, dtype=np.uint8)


def paired_delta(a, b):
    if a.dtype != np.uint8 or b.dtype != np.uint8:
        raise TypeError("Expected 8-bit captures")
    if a.ndim != 3 or a.shape[-1] != 3 or a.shape != b.shape:
        raise ValueError("A pair needs the same width, height and three channels")
    return b.astype(np.int16) - a


def repeat_score(first, second, mask=None, threshold=8):
    """Pass signed int16 differences, each B minus A. Each pixel counts at most once."""
    if first.ndim != 3 or first.shape != second.shape or first.shape[2] != 3:
        raise ValueError("Need two RGB differences of the same dimensions")
    if type(threshold) is not int or not 0 <= threshold < 256:
        raise ValueError("Threshold must be an integer between 0 and 255")
    if first.dtype != np.int16 or second.dtype != np.int16:
        raise TypeError("Use paired_delta, not unsigned differences")
    if mask is not None:
        if mask.dtype != np.bool_ or mask.shape != first.shape[:2]:
            raise ValueError("Expected a boolean mask of the capture size")
        first, second = first[mask], second[mask]
    if not first.size:
        raise ValueError("No selected pixels")
    if max(first.max(), second.max()) > 255 or min(first.min(), second.min()) < -255:
        raise ValueError("Differences outside the range of RGB8")
    x, y = first.astype(np.int32), second.astype(np.int32)
    active = (np.abs(x) > threshold) & (np.abs(y) > threshold)
    product = x * y
    xx = int((x * x).sum(dtype=np.int64))
    yy = int((y * y).sum(dtype=np.int64))
    xy = int(product.sum(dtype=np.int64))
    same = np.any(active & (product > 0), axis=-1)
    opposite = np.any(active & (product < 0), axis=-1)
    return {
        "pixels": int(same.size),
        "threshold": threshold,
        "repeat": int(same.sum()),
        "reversal": int(opposite.sum()),
        "abs_sum": [int(np.abs(d).sum(dtype=np.int64)) for d in (x, y)],
        "square_sum": [xx, yy],
        "product_sum": xy,
        "mean_product": xy / x.size,
        "agreement": 2 * xy / (xx + yy) if xx + yy else None,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("a1", "b1", "a2", "b2"):
        parser.add_argument(name, type=Path)
    parser.add_argument(
        "--mask", type=Path, help="Binary or grayscale image, nonzero selects"
    )
    parser.add_argument("--threshold", type=int, default=8)
    args = parser.parse_args()
    mask = None
    try:
        if args.mask:
            with Image.open(args.mask) as src:
                if src.mode not in ("1", "L"):
                    raise ValueError("Mask must be binary or grayscale")
                mask = np.asarray(src) != 0
        a = paired_delta(image(args.a1), image(args.b1))
        b = paired_delta(image(args.a2), image(args.b2))
        result = repeat_score(a, b, mask, args.threshold)
    except (ValueError, OSError) as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
