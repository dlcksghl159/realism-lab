#!/usr/bin/env python3
"""Choose reference lighting states from registered gray and chrome probe crops. Local only."""

import argparse
import json
import math
from pathlib import Path


def descriptor(rgb):
    """Nonnegative scene-linear RGB, square with diameter occupying the crop."""
    import numpy as np

    a = np.asarray(rgb, dtype=np.float64)
    if (
        a.ndim != 3
        or a.shape[2] != 3
        or a.shape[0] != a.shape[1]
        or not 16 <= a.shape[0] <= 4096
        or a.shape[0] % 16
    ):
        raise ValueError("Need a square RGB probe of 16 to 4096 pixels per side, divisible by 16")
    if not np.isfinite(a).all():
        raise ValueError("Nonfinite probe samples")
    stride = a.shape[0] // 16
    grid = np.maximum(a, 0).reshape(16, stride, 16, stride, 3).mean(axis=(1, 3))
    u = (np.arange(16) + 0.5) / 8.0 - 1
    keep = u[:, None] ** 2 + u[None, :] ** 2 <= 0.9**2
    v = grid[keep].ravel()
    total = float(v.sum())
    if not 0.0 < total < math.inf:
        raise ValueError("Empty or invalid light probe")
    return np.sqrt(v / total)


def distances(sample, states):
    """Map each state to the two squared Euclidean distances, one per unit descriptor."""
    return {
        k: tuple(float((a - b) @ (a - b)) for a, b in zip(sample, pair))
        for k, pair in states.items()
    }


def choose(values, method="blend"):
    """Use the average squared distance across the two crops. Return indices and linear weights."""
    if method not in ("nearest", "blend", "mean", "uniform", "gray", "chrome") or not values:
        raise ValueError("Invalid method or empty reference set")
    scored = []
    for key, (a, b) in values.items():
        if not (0 <= a <= 2.0000001 and 0 <= b <= 2.0000001):
            raise ValueError("Invalid squared feature distance")
        d = a if method == "gray" else b if method == "chrome" else (a + b) * 0.5
        scored.append((d, key))
    scored.sort()
    if method != "mean":
        scored = scored[: 1 if method == "nearest" else 4]
    raw = [
        1.0 if method in ("nearest", "mean", "uniform") else 1.0 / max(d, 1.0e-8) for d, _ in scored
    ]
    weight = math.fsum(raw)
    return [(key, w / weight) for (_, key), w in zip(scored, raw)]


def load_crop(path):
    """Accept linear float RGB .npy or an 8-bit RGB inspection PNG, assumed sRGB."""
    import numpy as np

    if not path.is_file() or path.stat().st_size > 256 * 1024**2:
        raise ValueError("Missing or oversized crop")
    if path.suffix.lower() == ".npy":
        a = np.load(path, mmap_mode="r", allow_pickle=False)
        if (
            not isinstance(a, np.ndarray)
            or a.dtype.kind != "f"
            or a.ndim != 3
            or a.shape[0] > 4096
            or a.size > 4096 * 4096 * 3
        ):
            raise ValueError("Use a local numeric float RGB array")
    elif path.suffix.lower() == ".png":
        from PIL import Image

        with path.open("rb") as f:
            header = f.read(26)
        if (
            header[:8] != b"\x89PNG\r\n\x1a\n"
            or header[12:16] != b"IHDR"
            or header[24:] != bytes((8, 2))
        ):
            raise ValueError("Expected 8-bit RGB PNG")
        with Image.open(path) as im:
            if (
                im.format != "PNG"
                or im.mode != "RGB"
                or max(im.size) > 4096
                or "transparency" in im.info
                or getattr(im, "n_frames", 1) != 1
            ):
                raise ValueError("Expected a non-alpha RGB PNG crop")
            v = np.asarray(im, dtype=np.float64) / 255
        a = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    else:
        raise ValueError("Use scene-linear float RGB .npy or an 8-bit sRGB .png crop")
    return descriptor(a)


def rank(folder, method):
    root = folder.resolve(strict=True)
    groups = sorted(p for p in root.iterdir() if p.is_dir() and not p.name.startswith("."))
    if not 2 <= len(groups) <= 257 or "target" not in {p.name for p in groups}:
        raise ValueError("Create a target folder and 1 to 256 reference folders")
    formats = set()

    def read(p, name):
        choices = [p / (name + ext) for ext in (".npy", ".png") if (p / (name + ext)).is_file()]
        if len(choices) != 1 or not choices[0].resolve().is_relative_to(root):
            raise ValueError("Provide exactly one local gray and chrome crop per folder")
        path = choices[0]
        formats.add(path.suffix)
        return load_crop(path)

    states = {p.name: tuple(read(p, n) for n in ("gray", "chrome")) for p in groups}
    if len(formats) != 1:
        raise ValueError("Use one encoding for the entire set")
    target = states.pop("target")
    scores = distances(target, states)

    def report(k, w):
        gray, chrome = scores[k]
        return dict(
            state=k,
            weight=w,
            gray_distance=math.sqrt(gray),
            chrome_distance=math.sqrt(chrome),
            paired_distance=math.sqrt(0.5 * (gray + chrome)),
        )

    return dict(
        method=method,
        references=len(states),
        format=formats.pop(),
        weights=[report(k, w) for k, w in choose(scores, method)],
        scope="Probe similarity only. Compare on a separate receiver before blending light states.",
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "folder",
        type=Path,
        help="A target directory and sibling states, each with gray and chrome .npy or .png",
    )
    p.add_argument(
        "--method",
        choices=("nearest", "blend", "mean", "uniform", "gray", "chrome"),
        default="blend",
    )
    a = p.parse_args()
    try:
        print(json.dumps(rank(a.folder, a.method), allow_nan=False, indent=2))
    except (ValueError, OSError, ImportError, TypeError, EOFError) as exc:
        p.error(str(exc))
