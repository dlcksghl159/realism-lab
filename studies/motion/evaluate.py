"""Run the predeclared motion comparisons on local, verified renders."""

import argparse
import csv
from pathlib import Path
import sys

import cv2
import numpy as np

from layout import ROOT, CASES, FRAMES, WARM, STARTS, TILES, phases, SOURCES, RUN, H, W
from inputs import load_frame
from resolve import reduce_source, update

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from temporal import fields, sums


def save(path, rgb):
    data = np.clip(np.rint(rgb), 0, 255).astype(np.uint8)
    if data.ndim == 3:
        data = cv2.cvtColor(data, cv2.COLOR_RGB2BGR)
    if not cv2.imwrite(str(path), data, [cv2.IMWRITE_PNG_COMPRESSION, 1]):
        raise IOError(f"Cannot save {path.name}")


def tile(directory, i, ref, colors):
    images = {"reference": ref, **colors}
    grid = np.concatenate(
        [
            np.concatenate([images[name] for name in TILES[j : j + 3]], axis=1)
            for j in range(0, 9, 3)
        ],
        axis=0,
    )
    if grid.shape != (H * 3, W * 3, 3):
        raise ValueError("Atlas mismatch")
    save(directory / "tiles" / f"{i:03}.png", grid)


def score_frame(i, start, ref, colors, previous, transition, guard):
    masks = {"frame": None, "transition": transition, "guard": guard}
    for name, color in colors.items():
        err, x, y = fields(ref, color, previous.get(name))
        previous[name] = err
        if i >= WARM:
            for region, mask in masks.items():
                pixels, spatial, temporal = sums(x, y, mask)
                yield (i, start, name, region, pixels, round(spatial, 6), round(temporal, 6))


def write_table(path, headers, rows):
    with path.open("w", encoding="utf8", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(headers)
        writer.writerows(rows)


def evaluate(folder, case, target, render_media=True):
    directory = target / case
    directory.mkdir(exist_ok=True, parents=True)
    if render_media:
        (directory / "tiles").mkdir(exist_ok=True)
    histories = {s: None for s in STARTS}
    residual = {s: {} for s in STARTS}
    counts = None
    records = []
    manifest = []
    frame = None
    for i in range(FRAMES):
        if frame is None or case != "still":
            frame = load_frame(folder, case, i)
            manifest.append(frame.audit)
        ref, now, guard = reduce_source(frame)
        transition = np.abs(now - counts) >= 3 if counts is not None else np.zeros_like(guard)
        counts = now
        for start in STARTS:
            history = update(case, frame, phases(i, start), histories[start])
            histories[start] = history
            if i >= WARM - 1:
                records.extend(
                    score_frame(i, start, ref, history.colors, residual[start], transition, guard)
                )
            if render_media and start == 0 and i >= WARM:
                tile(directory, i, ref, history.colors)
                if case == "both":
                    save(directory / f"turnover-{i:03}.png", transition.astype(np.uint8) * 255)
        if i % 9 == 8:
            print(case, i + 1, "frames", len(records), "rows", flush=True)
    write_table(directory / "checks.csv", list(manifest[0]), [list(r.values()) for r in manifest])
    write_table(
        directory / "errors.csv",
        ("frame", "phase", "method", "region", "pixels", "l1", "delta_l1"),
        records,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cases", nargs="+", choices=CASES, default=CASES)
    parser.add_argument("--frames", type=Path, default=SOURCES)
    parser.add_argument("--out", type=Path, default=RUN)
    parser.add_argument("--no-media", action="store_true")
    args = parser.parse_args()
    cv2.setNumThreads(1)
    for name in args.cases:
        evaluate(args.frames, name, args.out, not args.no_media)
