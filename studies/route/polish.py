"""Test and apply local graph smoothing. Never mix disconnected faces or probes."""

import argparse
import json

import numpy as np
from scipy.sparse import coo_matrix
from transit import geometry, WORK


def stencil(v, tri, surface, mode):
    count = len(v)
    a, b = tri.ravel(), tri[:, [1, 2, 0]].ravel()
    delta = np.linalg.norm(v[a, :3] - v[b, :3], axis=1)
    alignment = np.maximum(0, (v[a, 3:6] * v[b, 3:6]).sum(axis=1))
    weights = np.exp(-np.square(delta / 0.236)) * alignment**36
    if mode == "gated":
        ao = np.abs(surface[a, 3] - surface[b, 3])
        weights *= np.exp(-np.square(ao / 0.117))
        # Suppress leaks at luminance discontinuities and unlit contacts.
        ratio = np.log(0.069 + surface[:count, :3].mean(axis=1))
        weights *= np.exp(-np.square((ratio[a] - ratio[b]) / 0.59))
    else:
        assert mode == "smooth"
    weights[delta > 0.45] = 0
    m = coo_matrix((weights, (a, b)), (count, count)).tocsr()
    m = (m + m.T).tocsr()
    m.setdiag(1.52)
    m.eliminate_zeros()
    s = m.sum(axis=1).A
    return m.multiply(1 / s).tocsr()


def upgrade(v, tri, data, mode, iterations):
    m = stencil(v, tri, data, mode)
    g = data.copy()
    for i in range(iterations + 1):
        if i:
            g[: len(v), :3] = m @ g[: len(v), :3]
        yield g


def groups(meta, reference):
    k = np.empty(meta["vertices"], np.int16)
    for r in meta["records"]:
        k[r["offset"] : r["offset"] + r["n"]] = (
            0 if r["mutable"] else 1 if r["tex"] == "slab" else 2
        )
    return dict(
        floor=k == 1,
        other=k == 2,
        contacts=(k > 0) & (reference[: len(k), 3] < 0.7),
        all=k > 0,
    )


def measure(meta, v, tri):
    reference = np.fromfile(WORK / "gi512.bin", "f").reshape(-1, 4)
    labels = groups(meta, reference)
    rows = {}
    assert len(reference) == len(v) + 32 * 5 * 68 * 6
    for n in (32, 128):
        src = np.fromfile(WORK / f"gi{n}.bin", "f").reshape(-1, 4)
        for mode in ("smooth", "gated"):
            for i, out in enumerate(upgrade(v, tri, src, mode, 12)):
                if i not in (0, 1, 3, 6, 12) or (i == 0 and mode == "gated"):
                    continue
                key = f"{n}/{mode if i else 'raw'}/{i}"
                error = np.abs(out[: len(v), :3] - reference[: len(v), :3]).mean(axis=1)
                rows[key] = {}
                for label, take in labels.items():
                    x = error[take].astype("d")
                    rows[key][label] = dict(
                        n=len(x), mae=x.mean(), p95=np.quantile(x, 0.95), high=x.max()
                    )
                print(
                    key, *(round(item["mae"] * 1000, 3) for item in rows[key].values())
                )
    (WORK / "filter.json").write_text(json.dumps(rows, indent=1), encoding="utf8")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--measure", action="store_true")
    p.add_argument("--input", default="gi.bin")
    p.add_argument("--mode", choices=["smooth", "gated"], default="gated")
    p.add_argument("--passes", type=int, default=3)
    args = p.parse_args()
    meta, v, tri = geometry()
    if args.measure:
        measure(meta, v, tri)
        return
    path = WORK / args.input
    data = np.fromfile(path, "f").reshape(-1, 4)
    if path.with_suffix(".json").exists():
        meta = json.loads(path.with_suffix(".json").read_bytes())
        assert meta["count"] == len(v)
        meta["filter"] = dict(mode=args.mode, passes=args.passes)
        (WORK / "gi.json").write_text(json.dumps(meta, indent=2), encoding="utf8")
    for out in upgrade(v, tri, data, args.mode, args.passes):
        pass
    out.tofile(WORK / "gi.bin")


if __name__ == "__main__":
    main()
