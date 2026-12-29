"""Measure the effect of the coordinate frame on a morph budget.

Inputs are fixed-topology snapshots written by poses.mjs. Distances in mm.
The test rows have no influence on basis construction.
"""

from argparse import ArgumentParser
from pathlib import Path
import csv
import json
import numpy as np


def read(folder, name):
    meta = json.loads((folder / "poses.json").read_text())
    count = meta["count"]
    v = meta[name]["count"]
    data = np.memmap(
        folder / (name + ".bin"), mode="r", dtype="<f4", shape=(count, 2, v, 3)
    )
    return meta, data


def unit(a):
    m = np.linalg.norm(a, axis=-1, keepdims=True)
    return a / np.maximum(m, 1e-12)


def align(x, ref):
    # Proper rotation taking a centered row vector into the reference frame.
    a = x - x.mean(axis=1, keepdims=True)
    b = ref - ref.mean(axis=0, keepdims=True)
    left, _, right = np.linalg.svd(a.transpose(0, 2, 1) @ b)
    left[:, :, 2] *= np.sign(np.linalg.det(left @ right))[:, None]
    return left @ right


def carry(p, theta, side, method):
    count = len(p)
    if method == "parent":
        return np.zeros((count, 1, 3)), np.broadcast_to(np.eye(3), (count, 3, 3))
    if method == "shoulder":
        d = unit(np.array([0.94775, 0.319, 0]))
        z = np.array([0, 0, side])
        cosine = (np.cos(theta) - 1)[:, None, None]
        sine = np.sin(theta)[:, None, None]
        q = (
            np.eye(3)
            + cosine * (np.outer(d, d) + np.outer(z, z))
            + sine * (np.outer(d, z) - np.outer(z, d))
        )
        return np.broadcast_to([4.7, 0.68, -2 * side], (count, 1, 3)), q
    if method == "fit":
        return p.mean(axis=1, keepdims=True), align(p, p[0])
    raise ValueError(method)


def local(data, angles, side, method, scale):
    assert scale > 0
    p = data[:, 0].astype(float)
    c, q = carry(p, angles, side, method)
    np.testing.assert_allclose(np.linalg.det(q), 1, atol=1e-10)
    a = (p - c) @ q
    b = (data[:, 1] * scale) @ q
    return np.stack([a, b], axis=1).reshape(len(p), -1), c, q


def fit(frames, target, method):
    row = frames.mean(axis=0) if method == "pca" else frames[0].copy()
    work = frames - row
    if method == "pca":
        # Samples are cheaper than coordinates in this experiment.
        if len(work) > work.shape[1]:
            _, _, axes = np.linalg.svd(work, full_matrices=False)
            return row, axes[:target]
        vals, vecs = np.linalg.eigh(work @ work.T)
        ids = np.flatnonzero(vals > max(vals[-1] * 1e-12, 1e-18))[::-1][:target]
        v = (vecs[:, ids].T @ work) / np.sqrt(vals[ids, None])
        return row, v
    assert method == "greedy"
    axes = []
    for _ in range(target):
        n = np.einsum("ij,ij->i", work, work)
        k = n.argmax()
        if n[k] < 1e-15:
            break
        axis = work[k] / np.sqrt(n[k])
        axes.append(axis)
        work -= (work @ axis)[:, None] * axis
    return row, np.array(axes)


def summarize(diff, cos):
    dist = np.linalg.norm(diff, axis=-1)
    angle = np.rad2deg(np.arccos(np.clip(cos, -1, 1)))
    return {
        "rms": np.sqrt((dist * dist).mean()),
        "p99": np.quantile(dist, 0.99),
        "worst": dist.max(),
        "normal95": np.quantile(angle, 0.95),
        "normalMax": angle.max(),
        "flipped": int((cos < 0).sum()),
    }


def compare(original, other):
    # The same exact rigid transform on both sides preserves these errors.
    a = original.reshape(len(original), 2, -1, 3)
    b = other.reshape(a.shape)
    cosine = np.sum(unit(a[:, 1]) * unit(b[:, 1]), axis=-1)
    return summarize(a[:, 0] - b[:, 0], cosine)


def probe(folder, key, scale=2):
    meta, data = read(folder, key)
    assert len(data) == 625
    assert np.allclose(np.diff(meta["times"]), 1 / 240)
    assert np.allclose(data[0], data[-1])
    side = 1 if key == "left" else -1
    theta = np.asarray(meta["angles"])[:, 0 if side == 1 else 1]
    rows = []
    for frame in ["parent", "shoulder", "fit"]:
        local_rows, _, _ = local(data, theta, side, frame, scale)
        train = local_rows[::2]
        query = local_rows[1::2]
        for kind in ["greedy", "pca"]:
            base, axes = fit(train, 16, kind)
            weight = (local_rows - base) @ axes.T
            for n in [1, 2, 4, 6, 8, 12, 16]:
                fit_rows = weight[:, :n] @ axes[:n] + base
                for label, ref, value in [
                    ("keys", train, fit_rows[::2]),
                    ("mid", query, fit_rows[1::2]),
                    ("linear", query, (fit_rows[2::2] + fit_rows[:-1:2]) * 0.5),
                ]:
                    rows.append(
                        dict(
                            wing=key,
                            carrier=frame,
                            method=kind,
                            scale=scale,
                            targets=n,
                            test=label,
                            **compare(ref, value),
                        )
                    )
    return rows


def dump(rows, filename):
    if not filename:
        return
    with filename.open("w", newline="", encoding="utf8") as f:
        writer = csv.DictWriter(f, fieldnames=rows[0], lineterminator="\n")
        writer.writeheader()
        for row in rows:
            writer.writerow(
                {k: round(v, 7) if isinstance(v, float) else v for k, v in row.items()}
            )


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path)
    cli.add_argument("--csv", type=Path)
    arg = cli.parse_args()
    rows = []
    for key in ["left", "right"]:
        rows.extend(probe(arg.folder, key))
    dump(rows, arg.csv)
    for r in rows:
        if r["wing"] == "left" and r["test"] == "mid" and r["targets"] in (4, 8, 16):
            print(
                r["carrier"],
                r["method"],
                r["targets"],
                *(
                    round(r[k], 4)
                    for k in ["rms", "worst", "normal95", "normalMax", "flipped"]
                ),
            )
