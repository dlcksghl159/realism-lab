"""Cross-check the CSV with NumPy, independent of JS phase and mask arithmetic."""

from base64 import b64decode
import csv
import gzip
import json
from pathlib import Path
import sys

import numpy as np


def check(data, poses, tips, n):
    frames, hz, mode = (int(data["frames"]), int(data["hz"]), data["mode"])
    indices = np.arange((4 if mode == "extended" else 1) * hz + 1)
    if int(data["drops"]):
        indices = indices[
            (indices == 0) | (indices % 11 != 0) | (indices == indices[-1])
        ]
    assert frames == 16 * len(indices)
    t = indices / hz
    slow = mode in {"quarter", "extended"}

    def position(times):
        x = times / (4 if slow else 1)
        # Integral of a sinusoidal pulse. Use the half-angle identity.
        lobe = np.sin(4 * np.pi * np.clip(x - 0.25, 0, 0.25)) ** 2 / (2 * np.pi)
        return 16 * x + lobe * int(data["pulse"])

    def nearest(turns):
        shifted = np.arange(16)[:, None] / 16 + turns
        return np.floor(n * shifted + 0.5).astype(int) % n

    def equal(field, value):
        expected = float(data[field])
        assert abs(expected - value) <= 1e-5, (
            data["yaw_deg"],
            hz,
            mode,
            field,
            value,
            expected,
        )

    step = np.diff(position(t))
    delta = step - np.rint(step)
    ties = np.abs(np.abs(delta) - 0.5) < 1e-10
    repeat = np.abs(delta) < 1e-10
    equal("intervals", 16 * len(step))
    equal("tie", 16 * ties.sum())
    equal("repeat", 16 * repeat.sum())
    equal("reversed", 16 * ((delta < 0) & ~ties & ~repeat).sum())
    equal("same", 16 * ((delta > 0) & ~ties & ~repeat).sum())
    points = tips[nearest(position(t))]
    lengths = np.linalg.norm(np.diff(points, axis=1), axis=2)
    equal("tip_travel_px", lengths.sum())
    equal("tip_under_px", (lengths < 1).sum())

    if mode == "exposure":
        samples = [nearest(position(t - (j + 0.5) / 960)) for j in range(8)]
        image = sum(poses[s] for s in samples)
    else:
        image = 8 * poses[nearest(position(t))]
    equal("area_px", image.sum() / 8)
    equal("empty", np.count_nonzero(image.sum(axis=2) == 0))
    equal("solid_px", np.count_nonzero(image >= 7))

    # Intersection and union from the total and L1 distance.
    pair_sum = (image[:, 1:] + image[:, :-1]).sum(axis=2, dtype=np.int32)
    distance = np.abs(np.diff(image.astype(np.int8), axis=1)).sum(
        axis=2, dtype=np.int32
    )
    valid = pair_sum != 0
    scores = (pair_sum - distance)[valid] / (pair_sum + distance)[valid]
    equal("compared", scores.size)
    equal("iou_sum", scores.sum())
    for suffix in (85, 90, 95):
        equal(f"iou{suffix}", np.count_nonzero(scores >= suffix / 100))


def main():
    atlas = json.load(gzip.open(sys.argv[1]))
    path = (
        Path(sys.argv[2])
        if len(sys.argv) > 2
        else Path(__file__).with_name("cadence.csv")
    )
    with path.open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream))
    seen = set()
    for view in atlas["views"]:
        raw = b"".join(b64decode(m["packed"]) for m in view["masks"])
        poses = np.unpackbits(np.frombuffer(raw, np.uint8), bitorder="little").reshape(
            atlas["n"], -1
        )
        poses = poses[:, np.any(poses, axis=0)]
        tips = np.array([(m["x"], m["y"]) for m in view["masks"]])
        for row in rows:
            if view["yaw"] == int(row["yaw_deg"]):
                check(row, poses, tips, atlas["n"])
                seen.add(tuple(row.values())[:5])
    assert len(rows) == len(seen) == 336
    print(len(seen), "rows checked,", sum(int(row["frames"]) for row in rows), "views")


if __name__ == "__main__":
    main()
