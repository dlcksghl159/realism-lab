"""Replay the production-light transfer check from lossless strips and camera poses."""

import argparse
from collections import defaultdict
import json
import math
from statistics import fmean, median

from data import CACHE, ROOT, SNAPSHOT
from gauge import save_strip, unpack

FRAMES = (20, 49, 81)
MODES = ("thin", "bypass", "path", "open", "clear", "mnee")
SEEDS = (113, 449, 823)
REFS = (3821, 8341)
JOBS = tuple((m, s) for s in SEEDS for m in MODES) + tuple(("reference", s) for s in REFS)
DIR = ROOT / "docs" / "media" / "light" / "sun"
W, H = 320, 180
COLS, ROWS = 4, 5
METRICS = ("face", "rim", "bias", "block", "a", "b")


def build(frame):
    import numpy as np
    from PIL import Image

    records = []
    images = []
    for m, seed in JOBS:
        path = CACHE / "sun" / str(frame) / f"{m}-{seed}.png"
        rec = json.loads(path.with_suffix(".json").read_bytes())
        records.append(rec)
        with Image.open(path) as im:
            assert im.size == (W, H) and im.mode == "RGB"
            images.append(np.asarray(im))
    rgb = (
        np.asarray(images)
        .reshape(ROWS, COLS, H, W, 3)
        .transpose(0, 2, 1, 3, 4)
        .reshape(ROWS * H, COLS * W, 3)
    )
    save_strip(rgb, DIR / f"{frame}.png")
    return records


def verify(records, frame):
    assert len(records) == len(JOBS)
    for (m, seed), obj in zip(JOBS, records):
        assert obj["frame"] == frame and obj["mode"] == m and obj["seed"] == seed
        ref = m == "reference"
        assert obj["samples"] == (65536 if ref else 160)
        assert obj["denoise"] == obj["adaptive"] == (not ref)
        assert obj["blur"] == 0.364 and obj["sensor_mm"] == 36 and obj["lens_mm"] == 90
        for k in ("camera", "root", "eye", "target", "stop", "focus", "angle"):
            assert obj[k] == records[0][k]
        n = obj["flags"]["receivers"]
        assert n >= 78 if m == "mnee" else n == 0
        assert obj["flags"] == dict(
            solver=m == "mnee",
            caster=m == "mnee",
            receivers=n,
            shadow=m != "bypass",
            proxy=m == "thin",
            refract=m not in ("thin", "bypass"),
            clamp=0 if m in ("open", "clear", "reference") else 10,
            glossy=0 if m in ("clear", "reference") else 1,
        )
    return records[0]


def cells(record):
    """Express camera rays in rigid machine space, then intersect the nominal face."""
    root, cam = record["root"], record["camera"]

    def dot(i, v):
        return sum(root[k][i] * v[k] for k in range(3))

    offset = [cam[k][3] - root[k][3] for k in range(3)]
    x, y, z = (dot(i, offset) for i in range(3))
    axes = [[dot(i, [cam[k][q] for k in range(3)]) for i in range(3)] for q in range(3)]
    u, v, w = axes
    step = record["sensor_mm"] / (record["lens_mm"] * W)
    face = []
    rim = []
    blocks = defaultdict(list)
    for j in range(H):
        b = (H * 0.5 - j - 0.5) * step
        for i in range(W):
            a = (i + 0.5 - W * 0.5) * step
            dx, dy, dz = (a * u[k] + b * v[k] - w[k] for k in range(3))
            t = (-0.1489 - y) / dy
            radius = math.hypot(x + t * dx, z + t * dz - 0.295)
            if radius <= 0.029:
                assert t > 0 and 0 < i < W - 1 and 0 < j < H - 1
                pixel = 3 * (j * W + i)
                face.extend((pixel, pixel + 1, pixel + 2))
                if radius > 0.024:
                    rim.extend((pixel, pixel + 1, pixel + 2))
                blocks[i // 4, j // 4].append(pixel)
    assert len(face) > 15000 and len(rim) > 3000
    return face, rim, list(blocks.values())


def images(frame):
    m = unpack(DIR / f"{frame}.png", W * COLS, H * ROWS)
    for k in range(len(JOBS)):
        row, col = divmod(k, COLS)
        start = (row * H * COLS + col) * W * 3
        step = COLS * W * 3
        yield b"".join(m[start + j * step : start + j * step + W * 3] for j in range(H))


def score(rgb, a, b, face, rim, blocks):
    reference = [0.5 * (x + y) for x, y in zip(a, b)]
    diff = [x - y for x, y in zip(rgb, reference)]
    return dict(
        face=fmean(abs(diff[k]) for k in face),
        rim=fmean(abs(diff[k]) for k in rim),
        bias=fmean(diff[k] for k in face),
        block=fmean(
            abs(sum(diff[k + c] for k in group) / len(group)) for group in blocks for c in (0, 1, 2)
        ),
        a=fmean(abs(rgb[k] - a[k]) for k in face),
        b=fmean(abs(rgb[k] - b[k]) for k in face),
    )


def score_frame(frame, records):
    face, rim, blocks = cells(verify(records, frame))
    frames = list(images(frame))
    a, b = frames[-2:]
    noise = fmean(abs(a[k] - b[k]) for k in face)
    trials = {str(s): {} for s in SEEDS}
    for (m, s), im in zip(JOBS, frames):
        if s in SEEDS:
            trials[str(s)][m] = score(im, a, b, face, rim, blocks)
    means = {m: {k: fmean(row[m][k] for row in trials.values()) for k in METRICS} for m in MODES}
    return dict(
        face=len(face) // 3,
        rim=len(rim) // 3,
        blocks=len(blocks),
        noise=noise,
        trials=trials,
        means=means,
    )


def compare(rows):
    def paired(m, ref):
        delta = {k: [r["means"][ref][k] - r["means"][m][k] for r in rows] for k in METRICS}
        margins = {k: median(x) for k, x in delta.items()}
        robust = (
            margins["face"] >= 1
            and min(delta["face"]) > 0
            and min(margins[k] for k in ("a", "b", "block")) > 0
        )
        return dict(
            gains=delta["face"],
            median=margins,
            robust=robust,
            small=[t for t, d, r in zip(FRAMES, delta["face"], rows) if abs(d) < r["noise"]],
        )

    medians = {m: {k: median(r["means"][m][k] for r in rows) for k in METRICS} for m in MODES}
    pairs = {m: {ref: paired(m, ref) for ref in ("thin", "path") if ref != m} for m in MODES}
    both = [m for m in MODES if len(pairs[m]) == 2 and all(p["robust"] for p in pairs[m].values())]
    choice = (
        min(both, key=lambda m: medians[m]["face"])
        if both
        else ("path" if pairs["path"]["thin"]["robust"] else "thin")
    )
    return dict(median=medians, noise=median(r["noise"] for r in rows), pairs=pairs, choice=choice)


def fixed(obj):
    if isinstance(obj, list):
        return [fixed(x) for x in obj]
    if isinstance(obj, dict):
        return {k: fixed(x) for k, x in obj.items()}
    return round(obj, 8) if type(obj) == float else obj


def study(pack=False):
    manifest = SNAPSHOT / "sun-inputs.json"
    if pack:
        records = {str(i): build(i) for i in FRAMES}
        manifest.write_bytes((json.dumps(records, indent=2, allow_nan=False) + "\n").encode())
    records = json.loads(manifest.read_bytes())
    rows = {str(k): score_frame(k, records[str(k)]) for k in FRAMES}
    return fixed(dict(summary=compare(list(rows.values())), frames=rows))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    results = study(a.pack)
    dest = SNAPSHOT / "sun.json"
    if a.pack:
        dest.write_bytes((json.dumps(results, indent=2, allow_nan=False) + "\n").encode())
    assert results == json.loads(dest.read_bytes())
    d = results["summary"]
    print("Selected", d["choice"], "reference disagreement", d["noise"])
    for m, v in d["median"].items():
        print(m, v)
