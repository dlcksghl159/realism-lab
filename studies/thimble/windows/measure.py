"""Generate the Thimble timing, grid, seed and travel tables from plates.zip."""

import argparse
from collections import Counter
import csv
from functools import lru_cache
import json
from pathlib import Path
from zipfile import ZipFile

import numpy as np

HERE = Path(__file__).resolve().parent
T = np.arange(24)
SEEDS = (13, 307)
CLOSE = (0, 4, 8, 12, 16, 20)
WIDE = (0, 8, 10, 12, 20, 22)
CHANGE = (0, 8, 11, 12, 20, 22)


def trials(control=False):
    cuts = [("close", CLOSE), ("wide", WIDE)]
    if control:
        cuts.append(("one_late", CHANGE))
    for name, cut in cuts:
        for holds in ("equal", "original"):
            if cut == CHANGE and holds == "equal":
                continue
            labels = (
                T // 4 if holds == "equal" else np.searchsorted(cut, T, "right") - 1
            )
            strip = np.array(cut)[labels]
            for m in (24, 4):
                key = dict(cut=name, holds=holds, ticks=m)
                yield key, strip[(T[:, None] + T[:m]) % 24]


def overlap(a, b):
    return sum((Counter(a) & Counter(b)).values())


def timing():
    for key, windows in trials(control=True):
        # Compare partitions of slot indices. This removes all actual drawing names.
        match = windows[:, :, None] == windows[:, None, :]
        f = [a.tobytes() for a in match]
        r = [a[::-1, ::-1].tobytes() for a in match]
        yield dict(
            **key,
            paired=overlap(f, r),
            same_entry=sum(a == b for a, b in zip(f, r)),
            still=int(match.all((1, 2)).sum()),
        )


def images(archive, n, q, seed, poses):
    raw = b"".join(archive.read(f"{n}-{q}-{seed}-{tick:02d}.rgba") for tick in T)
    im = np.frombuffer(raw, np.uint8).reshape(24, n, n, 4)
    alpha = im[..., 3:] >= 128
    soles = np.zeros_like(alpha, dtype=np.uint8)
    for k in T:
        for boot in ("near", "far"):
            x, _, z = poses[k][boot]
            c = int((426 + 6 * x) * n / 768 + q / 4)
            r = int((666 - 6 * z) * n / 768)
            soles[k, r, c, 0] += 1
    return dict(soles=soles, lower=alpha[:, 3 * n // 4 :], whole=alpha, rgb=im[..., :3])


def distances(a, b):
    # A changed color at any channel contributes one location.
    return np.any(a[:, None] != b[None], axis=-1).sum((2, 3))


def compare(w, d, e):
    # Reverse candidate j begins on the last tick of window j.
    f, r = w[:, None], w[None, :, ::-1]
    same = e[f, w[None]].sum(2)
    best = same.min(1)
    reverse = e[f, r].sum(2).min(1)
    own = d[f, r].sum(2).min(1)
    values = {}
    for name, v in (
        ("reverse13", own),
        ("copy", same.diagonal()),
        ("forward307", best),
        ("reverse307", reverse),
    ):
        values[name + "Min"] = int(v.min())
        values[name + "Median"] = float(np.median(v))
        values[name + "Max"] = int(v.max())
    return dict(
        **values,
        forwardCloser=int((best < reverse).sum()),
        tie=int((best == reverse).sum()),
        reverseCloser=int((best > reverse).sum()),
    )


def records(frames, w):
    return [tuple(frames[i] for i in line) for line in w]


def matches(header, cue, a, b):
    d, e = distances(a, a), distances(a, b)
    # Flip the two completed rasters, including their masks, around canvas center.
    ma, mb = a[:, :, ::-1], b[:, :, ::-1]
    assert np.array_equal(d, distances(ma, ma))
    assert np.array_equal(e, distances(ma, mb))
    for key, w in trials():
        counts = []
        for original, mirror in ((a, ma), (b, mb)):
            values = []
            for other in (original, mirror):
                f = records([x.tobytes() for x in other], w)
                values.append(overlap(f, [v[::-1] for v in f]))
            assert values[0] == values[1]
            counts.append(values[0])
        yield dict(
            **header,
            **key,
            cue=cue,
            paired13=counts[0],
            paired307=counts[1],
            **compare(w, d, e),
        )


def travel(size, cue, a):
    # Integer movement after sampling. Pad to keep both edges intact.
    for key, w in trials():
        m = key["ticks"]
        path = np.floor(T[:m] * 54 * size / (128 * 24) + 0.5).astype(int)
        extent = int(path[-1])
        background = (44, 58, 64) if cue == "rgb" else 0

        @lru_cache(None)
        def placed(tick, x):
            out = np.full((a.shape[1], size + extent, a.shape[3]), background, a.dtype)
            out[:, x : x + size] = a[tick]
            return out.tobytes()

        def take(strip, offsets):
            return [tuple(placed(k, x) for k, x in zip(row, offsets)) for row in strip]

        forward = take(w, path)
        reverse = take(w[:, ::-1], path)
        left_f = take(w, path[::-1])
        left_r = take(w[:, ::-1], path[::-1])
        yield dict(
            size=size,
            **key,
            cue=cue,
            tied=overlap(forward, left_r),
            same=overlap(forward, reverse),
            crossed=overlap(forward + left_f, reverse + left_r),
        )


def save(target, rows):
    rows = list(rows)
    with target.open("w", newline="", encoding="utf8") as out:
        writer = csv.DictWriter(out, list(rows[0]), delimiter="\t", lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"{target.name}   {len(rows)} rows")


def build(directory):
    poses = json.loads((HERE.parent / "studio" / "poses.json").read_bytes())
    poses = [p for p in poses if p["action"] == "run"]
    assert [p["step"] for p in poses] == list(T)
    report, motion = [], []
    with ZipFile(directory / "plates.zip") as archive:
        for size in (24, 48):
            for q in (0, 1):
                header = dict(size=size, rightQuarters=q)
                a, b = [images(archive, size, q, seed, poses) for seed in SEEDS]
                for cue in a:
                    report.extend(matches(header, cue, a[cue], b[cue]))
                    if not q:
                        motion.extend(travel(size, cue, a[cue]))
    save(directory / "matches.tsv", report)
    save(directory / "travel.tsv", motion)
    save(directory / "timing.tsv", timing())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=HERE)
    build(parser.parse_args().data)
