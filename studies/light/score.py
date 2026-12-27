"""Leave one lighting condition out of a fixed view. Selection never sees target scene pixels."""

import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
from collections import defaultdict
import csv
import sys

import numpy as np
from data import DIRECTIONS, DIRECT, ROOMS, OUT, ROOT, NAMES, library
from extract import write, BLOCKS

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from light_match import choose


def matrix(path):
    per_view = defaultdict(dict)
    with path.open(encoding="utf8", newline="") as stream:
        for row in csv.DictReader(stream):
            a, b = int(row["i"]), int(row["j"])
            d = float(row["gray_sq"]), float(row["chrome_sq"])
            per_view[row["view"]][a, b] = per_view[row["view"]][b, a] = d
    return per_view


def candidate(frames, weights):
    result = np.zeros_like(frames[0])
    for k, w in weights:
        result += frames[k] * w
    return result


def target_state(view, frames, query, distances):
    allowed = library(query)
    features = {i: distances[query, i] for i in allowed}
    methods = {kind: choose(features, kind) for kind in NAMES}
    # Target pixels may enter the metric and an explicitly unattainable oracle only.
    R = float(np.mean(frames[allowed]))
    if not 0.0 < R < np.inf:
        raise ValueError("Empty fold")
    target = frames[query]
    brightest = np.argsort(-np.mean(target, axis=-1).ravel(), kind="stable")[:240]
    reference = np.log2(1.0 + target / (0.05 * R))

    def residual(test):
        return np.abs(reference - np.log2(1.0 + test / (0.05 * R)))

    def scores(test):
        r = residual(test)
        return dict(
            log=float(r.mean()),
            linear=float(np.mean(np.abs(test - target)) / R),
            bright=float(r.reshape(-1, 3)[brightest].mean()),
        )

    meta = dict(
        view=view, target=query, split="direct" if query in DIRECT else "bounce", mean_train=R
    )
    singles = []
    for k in allowed:
        singles.append(
            dict(view=view, target=query, other=k, log=float(residual(frames[k]).mean()))
        )
    best = min(singles, key=lambda x: (x["log"], x["other"]))
    meta.update(oracle=best["other"], oracle_log=best["log"])
    rows = []
    for method, weights in methods.items():
        stats = scores(candidate(frames, weights))
        rows.append(
            dict(
                view=view,
                target=query,
                method=method,
                picks=" ".join(str(i) for i, w in weights),
                weights=" ".join(format(w, ".15g") for i, w in weights),
                **stats,
            )
        )
    if (
        abs(
            rows[0]["log"]
            - next(s["log"] for s in singles if s["other"] == methods["nearest"][0][0])
        )
        > 1e-12
    ):
        raise ValueError("Nearest prediction mismatch")
    return meta, rows, singles


def run():
    probes = matrix(OUT / "probe_pairs.csv")
    cases = []
    scores = []
    oracle = []
    for view in ROOMS:
        frames = np.load(BLOCKS / (view + ".npy"), allow_pickle=False)
        if frames.shape != (25, 96, 250, 3) or frames.dtype != np.float64:
            raise ValueError("Invalid frames")
        for target in DIRECTIONS:
            meta, rows, singles = target_state(view, frames, target, probes[view])
            cases.append(meta)
            scores.extend(rows)
            oracle.extend(singles)
    write("cases.csv", cases)
    write("scores.csv", scores)
    write("singles.csv", oracle)
    print(
        len(cases), "targets,", len(scores), "predictions,", len(oracle), "single-state distances"
    )


if __name__ == "__main__":
    run()
