"""The follow-up defined in followup.md. Reuse the original camera, inputs and masks."""

import argparse
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np

from layout import ROOT, SOURCES, RUN, CASES, STARTS, FRAMES, WARM, H, W, BETA, phases, TILES
from inputs import load_frame
from resolve import History, coords, blend, reduce_source, X, Y
from evaluate import score_frame, write_table
from analyze import table

RULES = {
    "weight": (1.0, False),
    "joint": (1.0, True),
    "joint_half": (0.5, True),
    "joint_double": (2.0, True),
}


@dataclass
class Adaptive(History):
    speed: np.ndarray


def speeds(rx, ry, previous):
    # A maximum of the two fields, not a recursively dilated speed.
    speed = cv2.magnitude(rx - X, ry - Y)
    nearby = cv2.dilate(speed, None, borderType=cv2.BORDER_REPLICATE)
    prior = cv2.remap(previous, rx, ry, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
    return nearby, np.maximum(nearby, prior)


def candidate(rgb, history, warp, low, high, s, k, joint):
    rx, ry, valid, difference = warp
    old = cv2.remap(history, rx, ry, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    bounded = np.clip(old, low, high)
    np.copyto(bounded, rgb, where=(difference > 0.005)[:, :, None])
    if joint:
        fade = np.minimum(1, 2 * s / k)[:, :, None]
        usable = old * (1 - fade) + bounded * fade
    else:
        usable = bounded
    weight = (BETA / (1 + s / k))[:, :, None]
    result = weight * usable + (1 - weight) * rgb
    if joint:
        # Match the baseline's arithmetic at zero speed.
        np.copyto(
            result, cv2.addWeighted(rgb, 1.0 - BETA, old, BETA, 0), where=(s == 0)[:, :, None]
        )
    np.copyto(result, rgb, where=(~valid)[:, :, None])
    return result


def step(image, phase, old):
    i, j = phase
    rgb = image.rgb[i::3, j::3].astype(np.float32)
    z = image.depth[i::3, j::3].copy()
    if old is None:
        result = dict.fromkeys(("object_both", *RULES), rgb)
        current = np.zeros((H, W), np.float32)
    else:
        low = cv2.erode(rgb, None, borderType=cv2.BORDER_REPLICATE)
        high = cv2.dilate(rgb, None, borderType=cv2.BORDER_REPLICATE)
        warp = coords(image, old, phase)["object"]
        current, s = speeds(warp[0], warp[1], old.speed)
        result = {
            "object_both": blend(rgb, old.colors["object_both"], warp, low, high, 0.005, True)
        }
        for label, (k, joint) in RULES.items():
            result[label] = candidate(rgb, old.colors[label], warp, low, high, s, k, joint)
    return Adaptive(result, image.view, image.rotor, image.proj, z, phase, current)


def add_tile(source, out, i, color):
    data = cv2.imread(str(source / "tiles" / f"{i:03}.png"), cv2.IMREAD_COLOR)
    if data is None or data.shape != (H * 3, W * 3, 3):
        raise ValueError("Run evaluate.py with media enabled first")
    r, c = divmod(TILES.index("object_rgb"), 3)
    data[r * H : (r + 1) * H, c * W : (c + 1) * W] = (
        np.rint(color[:, :, ::-1]).clip(0, 255).astype("uint8")
    )
    if not cv2.imwrite(str(out / f"{i:03}.png"), data, [cv2.IMWRITE_PNG_COMPRESSION, 1]):
        raise OSError("Could not write atlas")


def run(case, captures, results, atlas):
    baseline = table(results, case)
    if atlas:
        dest = atlas / case / "tiles"
        dest.mkdir(exist_ok=True, parents=True)
    previous = dict.fromkeys(STARTS)
    errors = {s: {} for s in STARTS}
    rows = []
    counts = None
    raw = None
    for i in range(FRAMES):
        if raw is None or case != "still":
            raw = load_frame(captures, case, i)
        ref, now, guard = reduce_source(raw)
        transition = np.abs(now - counts) >= 3 if counts is not None else np.zeros_like(guard)
        counts = now
        for start in STARTS:
            state = step(raw, phases(i, start), previous[start])
            previous[start] = state
            if i >= WARM - 1:
                for row in score_frame(
                    i, start, ref, state.colors, errors[start], transition, guard
                ):
                    key = row[:4]
                    if row[2] == "object_both":
                        if row[4:] != baseline[key]:
                            raise ValueError(f"Baseline changed at {key}")
                    else:
                        if (
                            case == "still"
                            and row[2].startswith("joint")
                            and row[4:] != baseline[i, start, "fixed", row[3]]
                        ):
                            raise ValueError("Static fallback mismatch")
                        rows.append(row)
            if start == 0 and i >= WARM and atlas:
                add_tile(results / case, dest, i, state.colors["joint"])
        if i % 18 == 17:
            print(case, i + 1, "frames checked", len(rows), "new rows", flush=True)
    write_table(
        results / case / "weights.csv",
        ("frame", "phase", "method", "region", "pixels", "l1", "delta_l1"),
        rows,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--frames", type=Path, default=SOURCES)
    p.add_argument("--out", type=Path, default=RUN)
    p.add_argument("--cases", choices=CASES, nargs="+", default=CASES)
    p.add_argument("--no-media", action="store_true")
    args = p.parse_args()
    cv2.setNumThreads(1)
    for case in args.cases:
        run(
            case,
            args.frames,
            args.out,
            None if args.no_media else ROOT / ".local" / "motion" / "atlas",
        )
