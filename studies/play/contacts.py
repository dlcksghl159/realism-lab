"""Place fill receivers on curved supports and trace local visibility over both atlases."""

import argparse, json
from scipy.ndimage import distance_transform_edt
import numpy as np
from geometry import Mesh, CACHE, read, streams, unit
from cavity import disk

SHAPES = {
    "Side plate": 256,
    "Saucer": 168,
    "Crema surface": 144,
    "Crema surface.001": 144,
    "Lid": 76,
    "Lid.001": 88,
    "Lid.002": 96,
    "Lid.003": 80,
}


def drape():
    base = read("planes.json")
    top = base["height"]
    left = 0
    groups = {}
    for r, v, tri in streams("source"):
        name = r["object"]
        if name in SHAPES:
            assert name not in groups
            groups[name] = (v, tri)
    records = []
    all_samples = []
    offset = 0
    for name, size in SHAPES.items():
        v, tri = groups[name]
        support = Mesh(v, tri.astype("i"), np.zeros(len(tri), "i"), [{}])
        lower, upper = v[:, :3].min(0), v[:, :3].max(0)
        x, z = lower[0], lower[2]
        w, h = (upper - lower)[[0, 2]]
        j, i = np.mgrid[0:size, 0:size]
        p = np.stack(
            (
                x + w * (i + 0.5) / size,
                np.full(i.shape, upper[1] + 0.012),
                z + h * (j + 0.5) / size,
            ),
            axis=-1,
        )
        p = p.reshape(-1, 3)
        hit = support.collider().cast(p, np.broadcast_to([0.0, -1.0, 0.0], p.shape))
        live = hit["primID"] >= 0
        values = support.attr(hit)
        nearest = distance_transform_edt(
            ~live.reshape((size, size)), return_distances=False, return_indices=True
        )
        cells = np.zeros((size * size, 6))
        cells[live] = values[:, :6]
        cells[live, 3:] = unit(cells[live, 3:])
        cells = cells.reshape(size, size, 6)[tuple(nearest)].reshape(-1, 6)
        assert (np.linalg.norm(cells[:, 3:], axis=1) > 0.99).all()
        patch = dict(
            name=name,
            o=[float(x), float(lower[1]), float(z)],
            a=[float(w), 0.0, 0.0],
            b=[0.0, 0.0, float(h)],
            n=[0.0, 1.0, 0.0],
            w=size,
            h=size,
            x=left + 4,
            y=top + 4,
            offset=offset,
            draped=True,
        )
        records.append(patch)
        left += size + 8
        offset += size * size
        all_samples.append(cells)
    assert left <= base["width"]
    base["height"] += max(SHAPES.values()) + 8
    base["rects"].extend(records)
    (CACHE / "contacts.json").write_bytes(
        json.dumps(base, allow_nan=False, indent=1).encode()
    )
    np.save(CACHE / "contacts.npy", np.vstack(all_samples))
    print("DRAPED", offset, base["width"], base["height"])


def shade(collider, points, samples=48):
    # Short-range accessibility. Keep sun and the full diffuse bounce separate.
    step = 6144
    a, b, c = disk(samples)
    rows = []
    for offset in range(0, len(points), step):
        block = np.asarray(points[offset : offset + step], dtype="f")
        n = unit(block[:, 3:])
        ref = np.zeros_like(n)
        ref[:, 0] = 1.0
        ref[np.abs(n[:, 0]) > 0.73] = [0.0, 1.0, 0.0]
        u = unit(np.cross(ref, n))
        v = np.cross(n, u)
        directions = (
            u[:, None, :] * a[:, None]
            + v[:, None, :] * b[:, None]
            + n[:, None, :] * c[:, None]
        )
        origins = np.repeat(block[:, :3] + n * 0.000058, samples, axis=0)
        r = collider.cast(origins, directions.reshape(-1, 3), "distance").reshape(
            -1, samples
        )
        x = np.clip(r / 0.047, 0, 1)
        rows.append((x * x * (3 - 2 * x)).mean(1))
        if offset % (step * 32) == 0:
            print("SAMPLES", offset, flush=True)
    out = np.concatenate(rows)
    assert np.isfinite(out).all() and np.all((out >= 0) & (out <= 1.0001))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--only", choices=["drape", "shade"])
    args = ap.parse_args()
    if args.only != "shade":
        drape()
    if args.only != "drape":
        scene = Mesh.load(skip=("lens", "needle", "switch", "bubbles")).collider()
        for key in ("contacts", "planes"):
            pts = np.load(CACHE / (key + ".npy"), allow_pickle=False)
            result = shade(scene, pts)
            print("REACH", key, len(result), np.quantile(result, [0.05, 0.5, 0.95]))
            np.save(CACHE / (key + "-vis.npy"), result)


if __name__ == "__main__":
    main()
