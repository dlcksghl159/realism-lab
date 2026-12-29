"""Read a fixed region including its surroundings. Block averages use display RGB."""

from pathlib import Path
import sys
import csv
import numpy as np
from PIL import Image

CROPS = [
    ("toes", "05", 720, 360, 1080, 744),
    ("bill", "04", 240, 384, 824, 632),
    ("toes", "00", 920, 744, 1176, 880),
    ("bill", "00", 520, 168, 848, 320),
]


def compare(folder):
    for part, cam, x, y, u, v in CROPS:
        raw = {}
        for kind in ["full", "tone", "plain", "repeat"]:
            with Image.open(folder / f"{kind}-{cam}.png") as im:
                assert im.size == (1920, 1080) and im.mode == "RGB"
                raw[kind] = np.array(im.crop((x, y, u, v)), dtype=float)
        for factor in [1, 2, 4, 8]:
            for a, b in [
                ("full", "repeat"),
                ("full", "plain"),
                ("tone", "plain"),
                ("full", "tone"),
            ]:
                diff = raw[a] - raw[b]
                pooled = diff.reshape(
                    (v - y) // factor, factor, (u - x) // factor, factor, 3
                ).mean((1, 3))
                err = np.abs(pooled).mean(2)
                yield [
                    part,
                    cam,
                    1920 // factor,
                    a,
                    b,
                    err.size,
                    round(err.mean(), 5),
                    round(np.percentile(err, 95), 5),
                    round(err.max(), 5),
                    int((err > 8).sum()),
                ]


if __name__ == "__main__":
    source, output = map(Path, sys.argv[1:])
    with output.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(
            [
                "area",
                "camera",
                "width",
                "pass1",
                "pass2",
                "pixels",
                "mean",
                "p95",
                "peak",
                "above8",
            ]
        )
        w.writerows(compare(source))
