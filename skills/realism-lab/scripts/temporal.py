#!/usr/bin/env python3
"""Compare two aligned displayed RGB sequences. Never infer a realism score."""

import argparse
import json
import math
from pathlib import Path
import re

from controls import IMAGE_KEYS, verify


def numbered(folder):
    """One contiguous numeric suffix series per directory. Ignore unrelated non-PNG files."""
    files = {}
    names = set()
    for f in folder.iterdir():
        if f.suffix.lower() != ".png":
            continue
        match = re.fullmatch(r"(.*?)([0-9]+)", f.stem)
        if not match or not f.is_file():
            raise ValueError("Expected PNG files with a trailing frame number")
        names.add(match[1])
        key = int(match[2])
        if key in files:
            raise ValueError(f"Duplicate frame {key}")
        files[key] = f
    if len(names) != 1 or not files or max(files) - min(files) + 1 != len(files):
        raise ValueError("Expected one nonempty, contiguous PNG sequence per directory")
    return files


def image(path, size=None, mask=False):
    import numpy as np
    from PIL import Image

    with path.open("rb") as stream:
        header = stream.read(26)
        # Reject 16-bit images before Pillow has an opportunity to reduce them to 8-bit.
        if (
            len(header) != 26
            or header[:8] != b"\x89PNG\r\n\x1a\n"
            or header[12:16] != b"IHDR"
            or header[24:26] != bytes((8, 0 if mask else 2))
        ):
            raise ValueError(f"Need an 8-bit {'grayscale' if mask else 'RGB'} PNG at {path.name}")
        stream.seek(0)
        with Image.open(stream) as im:
            if (
                getattr(im, "n_frames", 1) != 1
                or im.getexif().get(274, 1) != 1
                or any(k in im.info for k in ("icc_profile", "transparency"))
            ):
                raise ValueError("Use untagged opaque PNG files without rotation or animation")
            if size and im.size != size:
                raise ValueError(f"Frame dimensions differ at {path.name}")
            return np.array(im)


def fields(reference, estimate, previous):
    """Per-pixel RGB L1 sums. The temporal term is the change in the signed residual."""
    import numpy as np

    if reference.shape != estimate.shape or reference.ndim != 3 or reference.shape[-1] != 3:
        raise ValueError("Expected two matching RGB arrays")
    error = estimate.astype(np.float32, copy=False) - reference.astype(np.float32, copy=False)
    if previous is None:
        return error, None, None
    if previous.shape != error.shape:
        raise ValueError("Previous residual size differs")
    spatial = np.abs(error).sum(axis=2)
    temporal = np.abs(error - previous).sum(axis=2)
    return error, spatial, temporal


def sums(spatial, temporal, mask=None):
    import numpy as np

    if mask is None:
        n = spatial.size
        x, y = spatial, temporal
    else:
        if mask.dtype != np.bool_ or mask.shape != spatial.shape:
            raise ValueError("Expected a boolean mask at the current frame size")
        n = int(np.count_nonzero(mask))
        x, y = spatial[mask], temporal[mask]
    return n, float(x.sum(dtype=np.float64)), float(y.sum(dtype=np.float64))


def report(rows):
    pixels = sum(n for _, n, _, _ in rows)
    if not pixels:
        raise ValueError("No scored pixels. Check warm-up and mask coverage")
    return dict(
        pixels=pixels,
        mae=math.fsum(x for _, _, x, _ in rows) / (3 * pixels),
        change_mae=math.fsum(y for _, _, _, y in rows) / (3 * pixels),
    )


def compare(reference, estimate, mask=None, warmup=1, meta=None, vary=(), per_frame=False):
    if any(key.split(".")[0] == "rate" for key in vary):
        raise ValueError("Match frame times before comparing sequences. Rate cannot vary")
    a, b = numbered(reference), numbered(estimate)
    masks = numbered(mask) if mask and mask.is_dir() else None
    if a.keys() != b.keys() or masks is not None and masks.keys() != a.keys():
        raise ValueError("Frame IDs differ")
    if not 1 <= warmup < len(a):
        raise ValueError("Warm-up must include at least one frame and leave a pair to score")
    size = None
    previous = None
    fixed = None
    rows = []
    for i, key in enumerate(sorted(a)):
        ref = image(a[key], size)
        if size is None:
            size = (ref.shape[1], ref.shape[0])
            verified = verify(meta, IMAGE_KEYS + ("rate", "view", "seed"), vary, size)
            if mask and masks is None:
                fixed = image(mask, size, True) >= 128
        sample = image(b[key], size)
        roi = image(masks[key], size, True) >= 128 if masks is not None else fixed
        previous, x, y = fields(ref, sample, previous)
        if i >= warmup:
            rows.append((key, *sums(x, y, roi)))
    result = dict(
        units="8-bit display code values",
        width=size[0],
        height=size[1],
        frames=len(a),
        controls="recorded fields match except declared changes" if verified else "unverified",
        varied=list(vary),
        first_scored=rows[0][0],
        last_scored=rows[-1][0],
        masked=mask is not None,
        empty_frames=sum(not n for _, n, _, _ in rows),
        **report(rows),
    )
    if per_frame:
        result["by_frame"] = [
            dict(
                frame=k,
                pixels=n,
                mae=x / (3 * n) if n else None,
                change_mae=y / (3 * n) if n else None,
            )
            for k, n, x, y in rows
        ]
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("reference", type=Path)
    cli.add_argument("estimate", type=Path)
    cli.add_argument(
        "--mask", type=Path, help="one 8-bit grayscale PNG or a matched folder, values >=128"
    )
    cli.add_argument(
        "--warmup", type=int, default=1, help="initial frames excluded from scoring, at least 1"
    )
    cli.add_argument("--meta", nargs=2, type=Path, metavar=("REFERENCE_JSON", "ESTIMATE_JSON"))
    cli.add_argument("--vary", action="append", default=[])
    cli.add_argument("--per-frame", action="store_true")
    try:
        print(json.dumps(compare(**vars(cli.parse_args())), allow_nan=False, indent=2))
    except (ValueError, ImportError, OSError) as exc:
        cli.error(str(exc))
