"""Matched display check on the predeclared foam crop, lossless RGB strips."""

import argparse
import json
from statistics import fmean
from data import CACHE, ROOT, SNAPSHOT
from gauge import save_strip, unpack
from cache_test import RECTANGLES

NAMES = ("trace", "bilinear", "limited", "bfecc", "inverse")
DEST = ROOT / "docs" / "media" / "light" / "crema" / "crop.png"
X, Y, X1, Y1 = [v * 2 for v in RECTANGLES["foam"]]
W, H = X1 - X, Y1 - Y


def pack():
    import numpy as np
    from PIL import Image

    pictures = []
    for m in NAMES:
        with Image.open(CACHE / "crema" / (m + ".png")) as f:
            assert f.size == (1536, 864) and f.mode == "RGB"
            save_strip(np.asarray(f), DEST.parent / (m + ".png"))
            pictures.append(np.array(f.crop((X, Y, X1, Y1))))
    save_strip(np.concatenate(pictures, axis=0), DEST)


def read():
    rgb = unpack(DEST, W, H * len(NAMES))
    length = 3 * W * H
    ref = rgb[:length]

    def stats(i):
        delta = [abs(a - b) for a, b in zip(ref, rgb[length * i : length * (i + 1)])]
        assert any(delta)
        return dict(
            mae=round(fmean(delta), 7),
            rmse=round(fmean(d * d for d in delta) ** 0.5, 7),
            peak=max(delta),
            p95=sorted(delta)[(95 * len(delta) - 1) // 100],
        )

    return dict(
        size=[W, H], rect=[X, Y, X1, Y1], errors={m: stats(i) for i, m in enumerate(NAMES) if i}
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true")
    a = p.parse_args()
    if a.pack:
        pack()
    out = read()
    path = SNAPSHOT / "crema-image.json"
    if a.pack:
        path.write_bytes((json.dumps(out, indent=2) + "\n").encode())
    assert out == json.loads(path.read_bytes())
    print(out)
