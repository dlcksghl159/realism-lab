"""Group development residuals by approximate first-hit material. No IDs from test views."""

from geometry import CACHE, Mesh
from angles import VIEWS, OUT
from measure import load
import numpy as np


def inspect(index, folders, limit):
    view = VIEWS[index - 1]
    ref = load(OUT / "dev" / "cycles" / (view["id"] + "-113.png")).reshape(-1, 3)
    mesh = Mesh.load()
    ids = mesh.collider().primary(view["eye"], view["aim"], view["mm"], 1280, 720)[0]
    labels = sorted({r["material"].split(".")[0] for r in mesh.info}) + ["miss"]
    keys = np.array(
        [labels.index(x["material"].split(".")[0]) for x in mesh.info]
        + [len(labels) - 1]
    )[ids]
    counts = np.bincount(keys, minlength=len(labels))
    means = []
    for folder in folders:
        delta = load(CACHE / folder / f"{index}.png").reshape(-1, 3) - ref
        means.append(
            np.stack(
                [
                    np.bincount(keys, f, minlength=len(labels)) / np.maximum(1, counts)
                    for f in [np.abs(delta).mean(1), delta.mean(1)]
                ],
                axis=1,
            )
        )
    print(
        "Estimated first-hit groups. Columns are count and MAE/signed pairs.", folders
    )
    for k in np.argsort(-counts * means[-1][:, 0])[:limit]:
        print(
            f"{labels[k]:23} {counts[k]:6}",
            *(f"{row[k, 0]:5.1f} {row[k, 1]:+5.1f}" for row in means),
        )


if __name__ == "__main__":
    import argparse

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("folders", nargs="+")
    p.add_argument("--view", type=int, default=1, choices=range(1, 6))
    p.add_argument("--limit", type=int, default=18)
    a = p.parse_args()
    inspect(a.view, a.folders, a.limit)
