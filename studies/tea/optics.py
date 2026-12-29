"""Compare the frozen display codes. Generate compact, independently readable counts."""

from pathlib import Path
import json
import hashlib
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BASE = ROOT / ".local/tea/controls"
TARGET = HERE / "optics.json"


def polygon(coords):
    mask = Image.new("1", (960, 540))
    ImageDraw.Draw(mask).polygon([(int(x), int(y)) for x, y in coords], fill=1)
    return np.asarray(mask, dtype=bool)


def regions(proj):
    fruit = polygon(proj["fruit"])
    water = polygon(proj["water"])
    inside = polygon(proj["center"])
    y, x = np.ogrid[-3:4, -3:4]
    disk = x * x + y * y <= 9
    outer = binary_dilation(fruit, disk)
    ring = outer & ~binary_erosion(fruit, disk)
    return dict(
        band=ring, water=water & ~outer, center=inside, frame=np.ones_like(water)
    )


def read(view, key, seed, files):
    path = BASE / f"{view}-{key}-{seed}.png"
    files[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    with Image.open(path) as src:
        assert src.mode == "RGB" and src.size == (960, 540)
        return np.asarray(src, dtype=np.int16)


def compare(a, b, masks):
    err = np.abs(a - b)
    changed = np.max(err, axis=2) > 8
    return {
        name: [int(err[mask].sum()), int(changed[mask].sum())]
        for name, mask in masks.items()
    }


def snapshot():
    data = json.loads((BASE / "metadata.json").read_bytes())
    tables = {}
    files = {}
    assert data["seeds"] == [113, 991]
    projections = data.pop("views")
    for view, screen in projections.items():
        masks = regions(screen)
        controls = [read(view, "none", s, files) for s in data["seeds"]]
        pairs = {"noise": [compare(*controls, masks)]}
        for key in data["variants"][1:]:
            pairs[key] = [
                compare(a, read(view, key, s, files), masks)
                for a, s in zip(controls, data["seeds"])
            ]
        tables[view] = dict(
            counts={k: int(v.sum()) for k, v in masks.items()},
            pairs=pairs,
            paths={
                k: [[round(x, 2), round(y, 2)] for x, y in pts[::4]]
                for k, pts in screen.items()
            },
        )
    return dict(settings=data, tables=tables, files=files)


def table(data):
    for key, row in data["tables"].items():
        print(key, row["counts"])
        for test, samples in row["pairs"].items():
            print(
                "%7s" % test,
                *[
                    " ".join(
                        f"{s[k][0] / (n * 3):.2f}/{100 * s[k][1] / n:.2f}%"
                        for k, n in row["counts"].items()
                    )
                    for s in samples
                ],
                sep="  ",
            )


if __name__ == "__main__":
    if "--read" in sys.argv:
        table(json.loads(TARGET.read_bytes()))
    else:
        result = snapshot()
        table(result)
        if "--save" in sys.argv:
            TARGET.write_bytes((json.dumps(result, indent=2) + "\n").encode())
        elif "--check" in sys.argv:
            assert result == json.loads(TARGET.read_bytes())
