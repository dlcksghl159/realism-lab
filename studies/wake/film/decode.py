"""Inspect decoded Wake frames against local artwork. Requires FFmpeg, NumPy and Pillow."""

import argparse
import csv
import hashlib
import json
from fractions import Fraction
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parent
FRAMES = 1920
WIDTH, HEIGHT = 1920, 1080
CUTS = [0, 240, 600, 960, 1320, 1680]
PLACES = ("water", "cloth", "camera", "marker")
HOLDS = {i + k: name for i, name in zip(CUTS[1:], PLACES) for k in (270, 315, 359)}
SAMPLES = [
    0,
    1,
    33,
    41,
    70,
    88,
    112,
    136,
    152,
    192,
    225,
    239,
    240,
    306,
    410,
    509,
    510,
    555,
    599,
    600,
    678,
    742,
    869,
    870,
    915,
    959,
    960,
    1003,
    1106,
    1229,
    1230,
    1275,
    1319,
    1320,
    1410,
    1490,
    1589,
    1590,
    1635,
    1679,
    1680,
    1767,
    1824,
    1881,
    1919,
]
COLUMNS = "locale frame scene feature side width height mean p95 p99 max channelMax shiftX shiftY"
INFO = "locale files bytes sha256 codec width height frames rate keys samples lastPts timebase"


def require(condition, subject):
    if not condition:
        raise ValueError(subject)


EXTRA = [1324, 1331, 1359, 1373, 1416, 1421, 1441, 1453, 1477, 1515, 1531, 1563, 1576]


def stream(movie, selected):
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_streams",
        "-show_entries",
        "frame=pts,key_frame",
        "-of",
        "json",
        str(movie),
    ]
    src = json.loads(subprocess.check_output(cmd))
    require(len(src["streams"]) == 1, "Expected a silent film")
    track = src["streams"][0]
    require(track["codec_name"] == "h264" and track["pix_fmt"] == "yuv420p", track)
    require((track["width"], track["height"]) == (WIDTH, HEIGHT), track)
    require(track.get("color_space") == "bt709", "Check color metadata")
    require(Fraction(track["r_frame_rate"]) == 60, "Frame rate")
    times = src["frames"]
    require(len(times) == FRAMES, "Number of frames")
    tb = Fraction(track["time_base"])
    require(
        all(row["pts"] * tb == Fraction(i, 60) for i, row in enumerate(times)),
        "Cadence",
    )
    keys = [i for i, v in enumerate(times) if v["key_frame"]]
    require(set(CUTS).issubset(keys), "Missing key frames")
    require(Fraction(track["duration"]) == 32, "Duration")
    with movie.open("rb") as src:
        prefix = src.read(128)
        require(
            0 < prefix.find(b"moov") and b"mdat" not in prefix, "Progressive download"
        )
    raw = movie.read_bytes()
    return [
        1,
        len(raw),
        hashlib.sha256(raw).hexdigest(),
        "h264",
        WIDTH,
        HEIGHT,
        FRAMES,
        60,
        len(keys),
        len(selected),
        times[-1]["pts"],
        str(tb),
    ]


def decode(movie, selected):
    select = "+".join(f"eq(n\\,{i})" for i in selected)
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-nostdin",
        "-xerror",
        "-i",
        str(movie),
        "-vf",
        "select=" + select + ",scale=in_color_matrix=bt709:in_range=tv:out_range=pc",
        "-fps_mode",
        "passthrough",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ]
    size = WIDTH * HEIGHT * 3
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as p:
        try:
            for frame in selected:
                raw = p.stdout.read(size)
                require(len(raw) == size, f"Incomplete decode at {frame}")
                yield (
                    frame,
                    np.frombuffer(raw, dtype=np.uint8).reshape(HEIGHT, WIDTH, 3),
                )
            require(p.stdout.read(1) == b"" and p.wait() == 0, "Unexpected end of film")
        finally:
            if p.poll() is None:
                p.kill()


def crops(frame, boxes):
    yield "full", "-", (0, 0, WIDTH, HEIGHT)
    if frame not in HOLDS:
        return
    for side in "AB":
        row = boxes[HOLDS[frame], side]
        x, y, u, v, a, b = [int(row[n]) for n in ("x", "y", "u", "v", "tagX", "tagY")]
        yield (
            "guide",
            side,
            (min(x, u) - 36, min(y, v) - 36, max(x, u) + 36, max(y, v) + 36),
        )
        yield "callout", side, (a - 156, b - 43, a + 156, b + 43)
        right = WIDTH // 2 * (1 + int(side == "B"))
        yield "readout", side, (right - 302, 945, right - 36, 1060)


def compare(reference, frame, name, bounds):
    x, y, u, v = bounds
    require(0 <= x < u <= WIDTH and 0 <= y < v <= HEIGHT, bounds)
    a = reference[y:v, x:u].astype(np.int16)
    require(a.std() > 5, f"No contrast at {bounds}")
    delta = np.abs(frame[y:v, x:u] - a)
    means = delta.mean(axis=(0, 1))
    hist = np.bincount(delta.ravel(), minlength=256).cumsum()
    quant = np.searchsorted(hist, delta.size * np.array([0.95, 0.99])).tolist()
    dx = dy = 0
    if name != "full":
        require(3 <= x and u + 3 <= WIDTH and 3 <= y and v + 3 <= HEIGHT, bounds)
        # The crop is fixed by projection. Check for a local edit or registration slip.
        _, _, dx, dy = min(
            (
                np.abs(frame[y + j : v + j, x + i : u + i] - a).sum(),
                abs(i) + abs(j),
                i,
                j,
            )
            for i in range(-3, 4)
            for j in range(-3, 4)
        )
    return [
        u - x,
        v - y,
        f"{means.mean():.4f}",
        *quant,
        int(delta.max()),
        f"{max(means):.4f}",
        dx,
        dy,
    ]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path, help="Directory made by record.mjs")
    cli.add_argument("--write", action="store_true")
    cli.add_argument(
        "--extra", action="store_true", help="Check the reserved moving markers too"
    )
    cli.add_argument(
        "--zones", action="store_true", help="Check the entire animated marker shot"
    )
    args = cli.parse_args()
    moving = (
        set(range(1320, 1590)) if args.zones else set(EXTRA) if args.extra else set()
    )
    selected = sorted(set(SAMPLES) | moving)
    if moving:
        with (args.source / "points.tsv").open(encoding="utf8") as f:
            coords = {
                (int(r["frame"]), int(r["side"])): (int(r["x"]), int(r["y"]))
                for r in csv.DictReader(f, delimiter="\t")
            }
    with (ROOT / "framing.tsv").open(encoding="utf-8") as f:
        boxes = {
            (r["test"], r["side"]): r
            for r in csv.DictReader(f, delimiter="\t")
            if r["configuration"] == "print"
        }
    lines, info = [], []
    require(set(HOLDS).issubset(SAMPLES), "Check the sample list")
    for lang in ["en", "ko"]:
        video = args.source / (lang + ".mp4")
        info.append([lang, *stream(video, selected)])
        print(*info[-1])
        checks = {}
        for i, image in decode(video, selected):
            original = args.source / f"{i}-{lang}.png"
            with Image.open(original) as img:
                ref = np.asarray(img.convert("RGB"))
            require(image.shape == ref.shape, ref.shape)
            shot = ("opening", *PLACES, "closing")[
                max(j for j, t in enumerate(CUTS) if t <= i)
            ]
            if i in HOLDS:
                require(shot == HOLDS[i], i)
                digest = hashlib.sha256(ref).hexdigest()
                require(checks.setdefault(shot, digest) == digest, "Hold changed")
            if i in moving:
                for idx, name in enumerate("AB"):
                    x, y = coords[i, idx]
                    rect = (x - 36, y - 36, x + 36, y + 36)
                    result = compare(ref, image, "moving", rect)
                    lines.append([lang, i, shot, "moving", name, *result])
            for name, side, rect in crops(i, boxes):
                result = compare(ref, image, name, rect)
                lines.append([lang, i, shot, name, side, *result])
    bad = [r for r in lines if float(r[-3]) > 6 or r[-2:] != [0, 0]]
    print(len(lines), "comparisons", len(bad), "flags")
    for feat in ["full", "guide", "callout", "readout"]:
        print(max((r for r in lines if r[3] == feat), key=lambda r: float(r[-3])))
    for row in bad[:5]:
        print("Flagged", row)
    for target, header, rows in (
        (
            "decode.tsv" if args.zones else "second.tsv" if args.extra else "pilot.tsv",
            COLUMNS,
            lines,
        ),
        (
            "files.tsv"
            if args.zones
            else "second-print.tsv"
            if args.extra
            else "first-print.tsv",
            INFO,
            info,
        ),
    ):
        out = ROOT / target if args.write else args.source / target
        with out.open("w", encoding="utf-8", newline="") as f:
            csv.writer(f, delimiter="\t", lineterminator="\n").writerows(
                [header.split(), *rows]
            )


if __name__ == "__main__":
    main()
