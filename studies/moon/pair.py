"""Cut two Blender renders to the same source frame and plot actual leg intersection samples."""

import argparse
import gzip
from io import BytesIO
import json
from pathlib import Path
import subprocess

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / ".local/moon"
MEDIA = ROOT / "docs/media/moon"
DARK = "#0e1112"
FAINT = "#adb7b7"
GOLD = "#ffc273"
ICE = "#7ce4d7"
INK = "#fdf8ec"


def typeface(name, size, weight):
    f = TTFont(ROOT / "docs/fonts" / f"{name}.woff2")
    if "fvar" in f:
        f = instantiateVariableFont(f, {"wght": weight})
    f.flavor = None
    stream = BytesIO()
    f.save(stream)
    return ImageFont.truetype(BytesIO(stream.getvalue()), size)


def hits():
    rows = json.loads(gzip.decompress((HERE / "imported.json.gz").read_bytes()))["runs"]
    return [
        [int(any(k.startswith("leg") for k in s["hits"])) for s in row["samples"]]
        for row in rows
        if row["level"] == 2 and row["clip"] in ("Sweep", "Open")
    ]


def sheet(index, record, fonts):
    title, label, number = fonts
    page = Image.new("RGB", (1920, 1080), DARK)
    draw = ImageDraw.Draw(page)
    for i, (name, header) in enumerate((("Sweep", "Swing"), ("Open", "Lift and swing"))):
        offset = i * 960
        frame = Image.open(WORK / f"{name}-pair-{index:04d}.png")
        assert frame.size == (960, 922)
        page.paste(frame, (offset, 0))
        marks = record[i]
        active = bool(marks[index * 4])
        # Coloured spans show the observed intersections. Text duplicates the state.
        start = offset + 48
        end = offset + 912
        base = 995
        draw.text((start, 51), header, fill=INK, font=title, anchor="lm")
        draw.text(
            (start, 948),
            "Leg intersects lid" if active else "Leg clear",
            fill=GOLD if active else ICE,
            font=label,
            anchor="lm",
        )
        draw.text((end, 948), f"{index:02d} / 60", fill=FAINT, font=number, anchor="rm")
        draw.rounded_rectangle((start, base, end, base + 10), radius=5, fill="#344042")
        for j, flag in enumerate(marks):
            if flag:
                left = start + round(max(0, j - 0.5) * (end - start) / 240)
                right = start + round(min(240, j + 0.5) * (end - start) / 240)
                draw.rectangle((left, base, right, base + 10), fill=GOLD)
        pos = start + round(index * (end - start) / 60)
        draw.rounded_rectangle((pos - 4, base - 10, pos + 4, base + 20), radius=3, fill=INK)
        draw.text(
            (start, 1047),
            f"{sum(marks)} of 241 samples with leg overlap",
            fill=FAINT,
            font=number,
            anchor="lm",
        )
    draw.rectangle((958, 0, 961, 1080), fill=DARK)
    return page


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--preview", type=int)
    options = args.parse_args()
    MEDIA.mkdir(exist_ok=True, parents=True)
    fonts = [
        typeface("instrument", 45, 660),
        typeface("instrument", 38, 640),
        typeface("instrument", 25, 539),
    ]
    sequence = hits()
    if options.preview is not None:
        sheet(options.preview, sequence, fonts).save(WORK / "preview.png")
        return
    # Hold a closed, partly open and fully open pose. Reverse the same samples on return.
    timeline = (
        [0] * 23
        + list(range(1, 32))
        + [32] * 36
        + list(range(33, 60))
        + [60] * 29
        + list(range(59, 0, -1))
        + [0] * 11
    )
    assert len(timeline) == 216
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        "1920x1080",
        "-framerate",
        "30",
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "4",
        "-crf",
        "16",
        "-preset",
        "slow",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(MEDIA / "hinge.mp4"),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        last = None
        for n in timeline:
            if last != n:
                img = sheet(n, sequence, fonts)
                if n == 32:
                    img.save(MEDIA / "hinge.webp", quality=89, method=6)
                data = img.tobytes()
                last = n
            encoder.stdin.write(data)
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError("Encoding failed")
    print(len(timeline), sum(sequence[0]), sum(sequence[1]))


if __name__ == "__main__":
    main()
