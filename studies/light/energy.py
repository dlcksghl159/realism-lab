"""Check linear energy under the film sunlight. Standard-library replay."""

import argparse
from itertools import combinations
import json
import math
import os
from statistics import fmean, median

from data import CACHE, SNAPSHOT
from sun import JOBS as PARENT, FRAMES, MODES as SIX, SEEDS, cells, verify, fixed

MODES = (*SIX, "split")
REFS = (20411, 46027)
JOBS = [(m, s) for s in SEEDS for m in MODES] + [("reference", s) for s in REFS]
FIELDS = ("mae", "bias", "a", "b", "product")


def means(frame, m, s, blocks, alternate):
    import numpy as np

    path = CACHE / "energy" / str(frame) / f"{m}-{s}.exr"
    if alternate:
        os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
        import cv2

        a = cv2.imdecode(np.frombuffer(path.read_bytes(), dtype="u1"), cv2.IMREAD_UNCHANGED)
        assert a is not None
        a = a[:, :, ::-1]
    else:
        import OpenEXR

        with OpenEXR.File(str(path)) as exr:
            a = exr.channels()["RGB"].pixels.copy()
    assert a.shape == (180, 320, 3) and a.dtype == np.float32 and np.isfinite(a).all()
    im = a.reshape(-1, 3).astype("f8")
    if alternate:
        matrix = a.astype("f8").reshape(45, 4, 80, 4, 3).mean(axis=(3, 1))
        pooled = [matrix[(g[0] // 960) // 4, (g[0] % 960) // 12] for g in blocks]
        values = np.array(pooled).reshape(-1)
    else:
        selected = im[np.array(blocks) // 3]
        values = selected.mean(axis=1).reshape(-1)
    return [round(float(p), 10) for p in values]


def metadata(frame, parents, normals):
    parent = parents[str(frame)]
    files = normals[str(frame)]
    control = verify(parent, frame)
    blocks = [g for g in cells(control)[2] if len(g) == 16]
    assert len(blocks) > 300

    def item(m, s):
        if m == "split":
            original = next(r for r in files if r["seed"] == s and r["mode"] == "mnee")
        elif m == "reference":
            original = dict(parent[-2], seed=s, samples=32768)
        else:
            original = parent[PARENT.index((m, s))]
        return dict(original, mode=m, exr=True)

    records = [item(m, s) for m, s in JOBS]
    return blocks, records


def check_inputs(frame, pack, live, parents, normals):
    blocks, records = metadata(frame, parents, normals)
    dest = SNAPSHOT / f"energy-{frame}.json"
    if pack:
        samples = []
        for (m, s), expected in zip(JOBS, records):
            meta = json.loads((CACHE / "energy" / str(frame) / f"{m}-{s}.json").read_bytes())
            assert meta == expected
            samples.append(dict(record=meta, values=means(frame, m, s, blocks, False)))
        body = dict(blocks=[g[0] // 3 for g in blocks], samples=samples)
        dest.write_bytes((json.dumps(body, allow_nan=False, separators=(",", ":")) + "\n").encode())
    data = json.loads(dest.read_bytes())
    assert len(data["samples"]) == len(records) and data["blocks"] == [g[0] // 3 for g in blocks]
    fields = []
    for (m, s), row, rec in zip(JOBS, data["samples"], records):
        assert row["record"] == rec
        values = row["values"]
        assert len(values) == 3 * len(blocks) and all(math.isfinite(v) for v in values)
        if live:
            raw = means(frame, m, s, blocks, True)
            assert max(abs(x - y) for x, y in zip(raw, values)) <= 2e-10
        fields.append(values)
    return fields


def score(values, a, b, scale):
    assert len(values) == len(a) == len(b) and scale > 0
    diff = [x - 0.5 * (y + z) for x, y, z in zip(values, a, b)]
    return dict(
        mae=fmean(map(abs, diff)) / scale,
        bias=fmean(diff) / scale,
        a=fmean(abs(x - y) for x, y in zip(values, a)) / scale,
        b=fmean(abs(x - y) for x, y in zip(values, b)) / scale,
        product=fmean((x - y) * (x - z) for x, y, z in zip(values, a, b)) / (scale * scale),
    )


def entry(fields):
    a, b = fields[-2:]
    r = 0.5 * (fmean(a) + fmean(b))
    trials = {str(s): {} for s in SEEDS}
    for (m, s), data in zip(JOBS, fields):
        if s in SEEDS:
            trials[str(s)][m] = score(data, a, b, r)
    avg = {m: {k: fmean(t[m][k] for t in trials.values()) for k in FIELDS} for m in MODES}
    return dict(
        scale=r,
        blocks=len(a) // 3,
        noise=fmean(abs(x - y) for x, y in zip(a, b)) / r,
        trials=trials,
        means=avg,
    )


def paired(rows, x, y):
    def gains(k):
        return [r["means"][y][k] - r["means"][x][k] for r in rows.values()]

    comparisons = {k: median(gains(k)) for k in FIELDS}
    primary = gains("mae")

    def ahead(sign):
        return (
            min(v * sign for v in primary) > 0
            and comparisons["mae"] * sign >= 0.03
            and min(comparisons[k] * sign for k in ("a", "b")) > 0
        )

    return dict(
        delta=primary, medians=comparisons, winner=x if ahead(1) else y if ahead(-1) else None
    )


def study(pack=False, live=False):
    parents = json.loads((SNAPSHOT / "sun-inputs.json").read_bytes())
    normals = json.loads((SNAPSHOT / "smooth-inputs.json").read_bytes())
    rows = {str(f): entry(check_inputs(f, pack, live, parents, normals)) for f in FRAMES}
    medians = {
        m: {k: median(r["means"][m][k] for r in rows.values()) for k in FIELDS} for m in MODES
    }
    order = {k: sorted(MODES, key=lambda m: medians[m][k]) for k in ("mae", "product")}
    pairs = {x + "-" + y: paired(rows, x, y) for x, y in combinations(MODES, 2)}
    return fixed(dict(frames=rows, median=medians, order=order, pairs=pairs))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    results = study(a.pack, a.live_cache)
    dest = SNAPSHOT / "energy.json"
    if a.pack:
        dest.write_bytes((json.dumps(results, indent=2, allow_nan=False) + "\n").encode())
    assert results == json.loads(dest.read_bytes())
    print(results["order"])
    print("Absolute error", {m: v["mae"] for m, v in results["median"].items()})
    print("Separable pairs", sum(bool(row["winner"]) for row in results["pairs"].values()), "of 21")
