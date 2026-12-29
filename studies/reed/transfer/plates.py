"""Read display RGB measurements at nested resolutions. No masks from differences."""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from PIL import Image

from carry import dump


def region(tris):
    zone = np.zeros((1080, 1920), dtype=bool)
    for pts in tris:
        start = np.maximum(0, np.floor(pts.min(0)).astype(int))
        end = np.minimum([1920, 1080], np.ceil(pts.max(0)).astype(int))
        y, x = np.mgrid[start[1] : end[1], start[0] : end[0]]
        if not x.size:
            continue
        a, b, c = pts
        (bx, by), (cx, cy) = b - a, c - a
        det = bx * cy - cx * by
        if abs(det) < 1e-10:
            continue
        u = ((x + 0.5 - a[0]) * cy - (y + 0.5 - a[1]) * cx) / det
        v = (bx * (y + 0.5 - a[1]) - by * (x + 0.5 - a[0])) / det
        keep = (u >= 0) & (v >= 0) & (u + v <= 1)
        zone[y[keep], x[keep]] = True
    return zone


def evaluate(folder):
    views = np.load(folder / "locations.npz")
    rows = []
    for shot, coords in views.items():
        print(shot, flush=True)
        raw = region(coords)

        def read(name):
            a = np.asarray(Image.open(folder / f"{shot}-{name}.png"))
            assert a.shape == (1080, 1920, 3)
            return a.astype(float)

        frames = {k: read(k) for k in ("fixed", "down", "tile", "repeat", "match")}
        for factor in [1, 2, 4, 8]:
            h, w = 1080 // factor, 1920 // factor

            def bins(x):
                return x.reshape(h, factor, w, factor, -1).mean((1, 3))

            patch = bins(raw)[:, :, 0] > 0
            images = {k: bins(v) for k, v in frames.items()}
            for a, b in [
                ("fixed", "repeat"),
                ("fixed", "down"),
                ("fixed", "tile"),
                ("down", "tile"),
                ("down", "match"),
                ("fixed", "match"),
            ]:
                err = np.abs(images[a] - images[b]).mean(2)

                def metrics(select):
                    diff = err[select]
                    return [
                        diff.size,
                        diff.mean(),
                        np.percentile(diff, 95),
                        diff.max(),
                        int((diff > 8).sum()),
                    ]

                record = dict(shot=shot, width=w, first=a, second=b)
                for prefix, support in [("all", np.s_[:]), ("strip", patch)]:
                    for tag, val in zip(
                        ["pixels", "mean", "p95", "peak", "over8"], metrics(support)
                    ):
                        record[prefix + "_" + tag] = val
                rows.append(record)
    return rows


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("out", type=Path)
    args = p.parse_args()
    dump(evaluate(args.folder), args.out)
