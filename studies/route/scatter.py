"""An independent NumPy reader and edge scatter for the Last Dispatch cache.

The build uses a sparse float32 matrix. This check uses float64 contributions
in both directions per face edge, without deduplication or SciPy.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from archive import HERE, LOCK, read


def mesh(data):
    meta = json.loads(data["geometry.json"])
    count = meta["vertices"]
    assert count == LOCK["vertices"] and meta["triangles"] == LOCK["triangles"]
    stream = data["geometry.bin"]
    cursor = 0
    parts, tris, ids = [], [], []
    for part in meta["records"]:
        n, m = part["n"], part["m"]
        v = np.frombuffer(stream, "<f4", n * meta["stride"], cursor)
        cursor += v.nbytes
        t = np.frombuffer(stream, "<u4", m * 3, cursor)
        cursor += t.nbytes
        assert t.max() < n
        parts.append(v.reshape(n, -1))
        tris.append(t.reshape(m, 3) + part["offset"])
        ids.append(
            np.full(
                n,
                0 if part["mutable"] else (1 if part["tex"] == "slab" else 2),
                np.int8,
            )
        )
    assert cursor == len(stream)
    v = np.concatenate(parts)
    t = np.concatenate(tris)
    assert len(v) == count and len(t) == meta["triangles"] and np.isfinite(v).all()
    return v.astype(float), t, np.concatenate(ids)


def cache(data, name, n, seed, direction=None):
    header = json.loads(data[name + ".json"])
    assert (header["count"], header["bounces"], header["seed"], header["samples"]) == (
        LOCK["vertices"],
        4,
        seed,
        n,
    )
    assert header["key"] == LOCK["sun"] and header["sky"] == LOCK["sky"]
    assert header["probes"][2] == [32, 5, 68]
    if direction is not None:
        np.testing.assert_allclose(
            header["sun"], np.array(direction) / np.linalg.norm(direction), atol=1e-6
        )
    values = np.frombuffer(data[name + ".bin"], "<f4").reshape(-1, 4)
    assert values.shape == (LOCK["vertices"] + 32 * 5 * 68 * 6, 4)
    assert np.isfinite(values).all() and values.min() >= 0 and values[:, 3].max() <= 1
    return values[: LOCK["vertices"]].astype(float)


def kernel(vertices, triangles):
    a = triangles.ravel()
    b = np.roll(triangles, -1, axis=1).ravel()
    distance2 = ((vertices[a, :3] - vertices[b, :3]) ** 2).sum(1)
    keep = (a != b) & (distance2 <= 0.45**2)
    a, b = a[keep], b[keep]
    normal = np.einsum("ij,ij->i", vertices[a, 3:6], vertices[b, 3:6])
    base = np.maximum(normal, 0) ** 36 * np.exp(-distance2[keep] / 0.236**2)
    return a, b, base


def variations(edges, data, floor):
    rgb = data[:, :3]
    a, b, base = edges
    yield "raw", rgb
    logy = np.log(0.069 + rgb.mean(axis=1))
    gate = np.exp(
        -(((data[a, 3] - data[b, 3]) / 0.117) ** 2) - ((logy[a] - logy[b]) / 0.59) ** 2
    )
    for mode, weights in [("smooth", base), ("gated", base * gate)]:
        k = len(rgb)
        denom = 1.52 + np.bincount(a, weights, k) + np.bincount(b, weights, k)
        src = rgb
        for i in range(1 if mode == "smooth" else 6):
            out = np.empty_like(src)
            for ch in range(3):
                col = src[:, ch]
                out[:, ch] = (
                    col * 1.52
                    + np.bincount(a, col[b] * weights, k)
                    + np.bincount(b, col[a] * weights, k)
                ) / denom
            src = out
            if i == 0:
                first = out
                yield mode, out
        if mode == "gated":
            yield "split", np.where(floor[:, None], src, first)


def compare(data):
    table = json.loads((HERE / "filter-results.json").read_bytes())
    vertices, faces, ids = mesh(data)
    graph = kernel(vertices, faces)
    floor = ids == 1
    cache(data, "standard", 128, 72661)
    for light, (direction, seed, reference) in LOCK["trials"].items():
        prefix = "trial-" + light + "-"
        candidate = cache(data, prefix + "128", 128, seed, direction)
        ref = cache(data, prefix + "512", 512, reference, direction)
        masks = dict(
            floor=floor,
            other=ids == 2,
            all=ids > 0,
            contacts=(ids > 0) & (ref[:, 3] < 0.7),
        )
        for mode, pred in variations(graph, candidate, floor):
            error = np.abs(pred - ref[:, :3]).mean(axis=1)
            if mode == "raw":
                baseline = error.copy()
            residuals = []
            for group, mask in masks.items():
                score = table["cases"][light][mode][group]
                values = error[mask]
                assert len(values) == score["n"]
                check = (np.mean(values), np.quantile(values, 0.95), values.max())
                delta = np.abs(
                    np.array(check)
                    - np.array([score[x] for x in ("mae", "p95", "high")])
                )
                residuals.append(delta)
                reg = score["regression"]
                i = reg["vertex"]
                assert mask[i] and np.array_equal(vertices[i, :3], reg["position"])
                assert abs(baseline[i] - reg["before"]) < 1e-11
                assert abs(error[i] - reg["after"]) < 1e-5
                assert (
                    np.max((error - baseline)[mask]) - (error[i] - baseline[i]) < 1e-5
                )
                # Treat comparisons within the rounding band as indeterminate.
                diff = values - baseline[mask]
                assert (diff > 1e-5).sum() <= score["worse"] <= (diff >= -1e-5).sum()
            worst = np.max(residuals, axis=0)
            print(
                light,
                mode,
                "max group |delta| mean / p95 / max",
                *(f"{x:.3g}" for x in worst),
            )
            assert np.all(worst < [1e-6, 1e-5, 1e-5])


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--file", type=Path, help="Read a verified ZIP instead of .local/route"
    )
    compare(read(p.parse_args().file))
