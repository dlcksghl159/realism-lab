"""Isolate arithmetic differences by re-reading the original decode and using a cosine identity."""

import argparse
import csv
import json
import os
import zipfile

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np

from data import RAW, OUT, SNAPSHOT, ROOMS, KINDS, DIRECTIONS, DIRECT, NAMES, verify


def read(z, path):
    import cv2

    data = np.frombuffer(z.read(path), np.uint8)
    a = cv2.imdecode(data, cv2.IMREAD_UNCHANGED).transpose(2, 0, 1)[::-1]
    assert np.isfinite(a).all()
    return a


def desc(a):
    # Compute block totals by channel. The common area cancels in normalization.
    x = np.arange(8, 256, 16) - 128
    valid = np.add.outer(x**2, x**2) <= (0.9 * 128) ** 2
    patch = a.reshape(3, 16, 16, 16, 16).sum(axis=(2, 4), dtype="float64")[:, valid].ravel()
    return np.sqrt(patch / patch.sum())


def library_weights(q, states, gray, chrome):
    both = 0.5 * (gray[q, states] + chrome[q, states])
    weights = np.zeros((6, len(states)), dtype="float64")
    ranks = np.argsort(both, kind="stable")
    weights[0, ranks[0]] = 1
    weights[2, :] = 1
    weights[3, ranks[:4]] = 1
    for index, distance in [(1, both), (4, gray[q, states]), (5, chrome[q, states])]:
        selected = np.argsort(distance, kind="stable")[:4]
        weights[index, selected] = 1 / np.maximum(distance[selected], 1e-8)
    return weights / weights.sum(axis=1)[:, None]


def audit(root):
    os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
    import cv2

    cv2.setNumThreads(1)

    def load(name):
        with (root / name).open(encoding="utf8", newline="") as f:
            return list(csv.DictReader(f))

    pairs = {(r["view"], int(r["i"]), int(r["j"])): r for r in load("probe_pairs.csv")}
    neg = {(r["view"], int(r["light"])): r for r in load("inputs.csv")}
    metrics = {(r["view"], int(r["target"]), r["method"]): r for r in load("scores.csv")}
    single = {
        (r["view"], int(r["target"]), int(r["other"])): float(r["log"]) for r in load("singles.csv")
    }
    h = {"pair_sq": 0.0, "weight": 0.0, "log": 0.0, "linear": 0.0, "bright": 0.0, "single": 0.0}
    counts = {"images": 0, "pairs": 0, "predictions": 0, "single": 0}

    def check(label, a, b, tol=1e-8):
        diff = float(abs(a - b))
        if not diff <= tol:
            raise ValueError((label, view, q, diff, a, b))
        h[label] = max(h[label], diff)

    with zipfile.ZipFile(RAW) as z:
        for view in ROOMS:
            pictures = []
            probes = [[], []]
            for q in DIRECTIONS:
                for j, kind in enumerate(KINDS):
                    path = (
                        f"{view}/probes/dir_{q}_{kind}256.exr" if j else f"{view}/dir_{q}_mip2.exr"
                    )
                    a = read(z, path)
                    counts["images"] += 1
                    assert int((a < 0).sum()) == int(neg[view, q][kind + "_negative"])
                    a[a < 0] = 0
                    if j:
                        probes[j - 1].append(desc(a))
                    else:
                        pictures.append(
                            a[:, :576]
                            .reshape(3, 96, 6, 250, 6)
                            .sum(axis=(2, 4), dtype="float64")
                            .reshape(3, -1)
                            / 36.0
                        )
            pictures = np.stack(pictures)
            gray, chrome = (np.maximum(0.0, 2.0 - 2.0 * (v @ v.T)) for v in map(np.stack, probes))
            for q in DIRECTIONS:
                for j in range(q):
                    counts["pairs"] += 1
                    check("pair_sq", gray[q, j], float(pairs[view, q, j]["gray_sq"]), 1e-11)
                    check("pair_sq", chrome[q, j], float(pairs[view, q, j]["chrome_sq"]), 1e-11)
                states = [k for k in range(25) if k != q and k not in DIRECT]
                mix = library_weights(q, states, gray, chrome)
                for weights, method in zip(mix, NAMES):
                    row = metrics[view, q, method]
                    stored = dict(
                        zip(map(int, row["picks"].split()), map(float, row["weights"].split()))
                    )
                    if set(stored) != {k for k, w in zip(states, weights) if w > 0}:
                        raise ValueError("Changed state")
                    for k, w in zip(states, weights):
                        check("weight", w, stored.get(k, 0))
                ref = pictures[q]
                keep = np.argsort(-ref.sum(axis=0), kind="stable")[:240]
                candidates = pictures[states]
                scale = candidates.mean(axis=(1, 2)).mean()
                base = scale * 0.05
                predictions = (mix @ candidates.reshape(len(states), -1)).reshape(6, 3, -1)
                err = np.abs(np.log((base + predictions) / (base + ref))) / np.log(2.0)
                for j, method in enumerate(NAMES):
                    counts["predictions"] += 1
                    row = metrics[view, q, method]
                    check("log", err[j].mean(), float(row["log"]))
                    check("bright", err[j][:, keep].mean(), float(row["bright"]))
                    check(
                        "linear", np.abs(predictions[j] - ref).mean() / scale, float(row["linear"])
                    )
                errors = np.abs(np.log((base + candidates) / (base + ref))).mean(
                    axis=(1, 2)
                ) / np.log(2.0)
                for k, value in zip(states, errors):
                    counts["single"] += 1
                    check("single", value, single[view, q, k])
            print(view, "passed", flush=True)
    assert counts == dict(images=2250, pairs=9000, predictions=4500, single=12960)
    return dict(reader=cv2.__version__, numpy=np.__version__, counts=counts, max_abs_difference=h)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    opts = p.parse_args()
    verify()
    result = audit(OUT if opts.live_cache else SNAPSHOT)
    print(result)
    if opts.live_cache:
        (OUT / "independent.json").write_bytes((json.dumps(result, indent=2) + "\n").encode())
