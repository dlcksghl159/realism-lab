"""Bound imported point-set drift within each rigid part, including animated scale."""

from pathlib import Path
import json
import sys

import numpy as np
from scipy.spatial import cKDTree


def directed(a, b):
    return float(cKDTree(b).query(a, k=1)[0].max())


def compare(folder, row):
    file, names = row["file"], row["parts"]
    matrices = np.fromfile(folder / (file + ".poses"), "<f4").reshape(-1, len(names), 4, 4)
    assert len(matrices) == len(row["times"])
    # On each part bound displacement due to position storage by the largest
    # singular value of its 3 x 3 transform at any of the sampled times.
    scale = np.linalg.svd(matrices[:, :, :3, :3].astype(float), compute_uv=False)[:, :, 0].max(0)
    output = {}
    for i, name in enumerate(names):
        path = folder / f"{file}.{name}.points"
        base = folder / f"{file}.{name}.reference"
        local = np.fromfile(base, "<f8").reshape(-1, 3)
        measured = np.fromfile(path, "<f4").reshape(-1, 3).astype(float) * 1000
        peak = max(directed(local, measured), directed(measured, local))
        output[name] = {
            "before": len(local),
            "after": len(measured),
            "local": peak,
            "scaled": peak * scale[i],
        }
    return output


def main():
    folder = Path(sys.argv[1])
    rows = json.loads((folder / "requests.json").read_bytes())
    data = {row["file"]: compare(folder, row) for row in rows}
    (folder / "geometry.json").write_text(json.dumps(data), encoding="utf8")


if __name__ == "__main__":
    main()
