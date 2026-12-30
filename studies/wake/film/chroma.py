"""Round-trip the original frames, changing the underlay only. FFmpeg, NumPy, Pillow."""

import argparse
import csv
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image

from decode import ROOT, HEIGHT, WIDTH, compare, require

FRAMES = [510, 1410, 1490, 1548, 1589, 1635]
LAYERS = [0, 32, 48, 64, 80]
FF = ["ffmpeg", "-nostdin", "-loglevel", "error", "-threads", "4"]
DIM = ["-s:v", f"{WIDTH}x{HEIGHT}"]
IN = ["-f", "rawvideo", *DIM, "-pix_fmt", "rgb24", "-i", "pipe:0"]
BACK = [
    "-vf",
    "scale=in_color_matrix=bt709:in_range=tv:out_range=pc",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "-",
]


def frames(directory):
    images = []
    for f in FRAMES:
        with Image.open(directory / f"{f}-en.png") as im:
            images.append(np.asarray(im.convert("RGB")))
    return np.stack(images)


def trip(images, fmt, crf):
    vf = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=" + fmt]
    if crf is None:
        forward = ["-f", "rawvideo"]
        backward = ["-f", "rawvideo", *DIM, "-pix_fmt", fmt]
    else:
        forward = [
            "-c:v",
            "libx264",
            "-g",
            "1",
            "-crf",
            str(crf),
            "-threads",
            "6",
            "-preset",
            "slow",
            "-f",
            "h264",
        ]
        backward = ["-f", "h264"]
    enc = subprocess.check_output(
        [*FF, *IN, *vf, *forward, "-"], input=images.tobytes()
    )
    decoded = subprocess.check_output(
        [*FF, *backward, "-i", "pipe:0", *BACK], input=enc
    )
    return np.frombuffer(decoded, dtype=np.uint8).reshape(images.shape)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "source", type=Path, help="Parent of disk0, disk32, disk48, disk64 and disk80"
    )
    cli.add_argument("--write", action="store_true")
    cli.add_argument("--wash", action="store_true")
    cli.add_argument("--tone", action="store_true")
    args = cli.parse_args()
    plain = args.source / "disk0"
    original = frames(plain)
    points = (plain / "points.tsv").read_bytes()
    with (plain / "points.tsv").open(encoding="utf8") as fp:
        conf = {
            (int(r["frame"]), int(r["side"])): r
            for r in csv.DictReader(fp, delimiter="\t")
        }
    rows = [
        "disk frame side space crf edited artDelta mae p95 p99 peak worst dx dy".split()
    ]
    if args.wash or args.tone:
        rows[0][0] = "chroma"
    for k in [0, -50] if args.tone else [50, 25, 0, -50] if args.wash else LAYERS:
        folder = args.source / (
            f"tone{k}" if args.tone else f"wash{k}" if args.wash else f"disk{k}"
        )
        frameset = frames(folder)
        require(points == (folder / "points.tsv").read_bytes(), "Measurement moved")
        change = np.abs(frameset.astype(np.int16) - original)
        require(not change[0].any(), "Control changed")
        for pixel, crf in [
            ("444", None),
            ("420", None),
            ("420", 16),
            ("420", 19),
            ("420", 21),
        ]:
            found = trip(frameset, "yuv" + pixel + "p", crf)
            last = []
            for j, t in enumerate(FRAMES):
                for side in range(2):
                    s = conf[t, side]
                    x, y = int(s["x"]), int(s["y"])
                    u, v = (int(s["u"]), int(s["v"])) if t in (510, 1635) else (x, y)
                    rect = (
                        min(x, u) - 36,
                        min(y, v) - 36,
                        max(x, u) + 36,
                        max(y, v) + 36,
                    )
                    stats = compare(frameset[j], found[j], "guide", rect)
                    diff = change[j, :820, side * 960 : (side + 1) * 960]
                    edited = int((diff > 0).any(axis=2).sum())
                    rows.append(
                        [
                            k,
                            t,
                            "AB"[side],
                            pixel,
                            crf or "-",
                            edited,
                            int(diff.sum()),
                            *stats[2:],
                        ]
                    )
                    if t == 1635:
                        last.append(stats[-3])
            print(k, pixel, crf, *last, flush=True)
    path = (ROOT if args.write else args.source) / (
        "tone.tsv" if args.tone else "ink.tsv" if args.wash else "chroma.tsv"
    )
    with path.open("w", encoding="utf8", newline="") as fp:
        csv.writer(fp, delimiter="\t", lineterminator="\n").writerows(rows)


if __name__ == "__main__":
    main()
