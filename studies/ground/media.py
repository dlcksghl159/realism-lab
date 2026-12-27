"""Encode the paired 30 Hz player, posters and shadow controls from original renders."""

import argparse
import json
import subprocess

from grid import CACHE, ROOT
from PIL import Image, ImageDraw

MEDIA = ROOT / "docs" / "media" / "ground"
SIZE = (960, 540)
ATLAS = (1920, 540)
SHOT = ("track", "contact")
MODES = ("box", "mesh")
COVER = 22
RESAMPLE = Image.Resampling.LANCZOS


def encode(dest, size, count, source, gop=15, quality=16):
    dest.parent.mkdir(exist_ok=True, parents=True)
    dest = dest.resolve()
    command = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgb24",
        "-video_size",
        "%dx%d" % size,
        "-framerate",
        "30",
        "-i",
        "pipe:0",
        "-an",
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v",
        "libx264",
        "-threads",
        "5",
        "-crf",
        str(quality),
        "-preset",
        "slow",
        "-g",
        str(gop),
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        str(dest),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        try:
            for n, frame in enumerate(source, 1):
                if frame.size != size or frame.mode != "RGB":
                    raise ValueError("Unexpected source frame")
                encoder.stdin.write(frame.tobytes())
        finally:
            encoder.stdin.close()
        if encoder.wait() or n != count:
            raise RuntimeError("Incomplete movie")
    streams = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(dest)]
        )
    )["streams"]
    s = streams[0]
    assert len(streams) == 1 and int(s["nb_frames"]) == count and s["avg_frame_rate"] == "30/1"
    assert (
        s["pix_fmt"] == "yuv420p"
        and s["color_space"] == "bt709"
        and (s["width"], s["height"]) == size
    )
    print(dest.name, dest.stat().st_size, "bytes", flush=True)


def shot(name, mode, i, visible=True):
    path = CACHE / ("wheel" if visible else "shadow") / name / mode / f"{i:03d}.png"
    with Image.open(path) as img:
        assert img.size == (1600, 900)
        return img.convert("RGB")


def pairs(name):
    for i in range(91):
        out = Image.new("RGB", ATLAS)
        for j, mode in enumerate(MODES):
            out.paste(shot(name, mode, i).resize(SIZE, RESAMPLE), (j * SIZE[0], 0))
        if i == COVER:
            out.save(MEDIA / (name + ".webp"), quality=90, method=6)
            if name == "track":
                shot(name, "mesh", i).resize((1200, 675), RESAMPLE).save(
                    MEDIA / "cover.jpg", quality=93, optimize=True, subsampling=0
                )
        yield out


def preview():
    """Small README preview. Hold endpoints before replaying the sampled half turn."""
    import sys

    sys.path.insert(0, str(ROOT / "studies" / "motion"))
    from titles import font

    face = font("instrument", 17, 650)
    frames = []
    for i in range(0, 91, 3):
        frame = Image.new("RGB", (964, 270), "#141513")
        for j, mode in enumerate(MODES):
            panel = shot("track", mode, i).resize((480, 270), RESAMPLE)
            frame.paste(panel, (j * 484, 0))
        draw = ImageDraw.Draw(frame, "RGBA")
        for j, label in enumerate(("A   /   Box", "B   /   Mesh")):
            x = 14 + j * 484
            color = ("#FF8861", "#94EBCA")[j]
            right = round(x + draw.textlength(label, font=face)) + 20
            draw.rounded_rectangle((x, 14, right, 45), radius=4, fill=(8, 9, 8, 205))
            draw.text((x + 10, 29), label, font=face, anchor="lm", fill=color)
        frames.append(frame)
    frames[0].save(
        MEDIA / "turn.webp",
        save_all=True,
        append_images=frames[1:],
        loop=0,
        duration=[400] + [100] * 29 + [600],
        quality=76,
        method=5,
        minimize_size=True,
    )


def controls():
    for mode in MODES:
        for visible in (False, True):
            fname = f"{mode}-{'lit' if visible else 'off'}.webp"
            shot("track", mode, COVER, visible).resize((1280, 720), RESAMPLE).save(
                MEDIA / fname, quality=92, method=6
            )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--only", choices=[*SHOT, "shadow"])
    args = p.parse_args()
    MEDIA.mkdir(exist_ok=True, parents=True)
    for name in SHOT:
        if not args.only or args.only == name:
            encode(MEDIA / (name + ".mp4"), ATLAS, 91, pairs(name), gop=10, quality=15)
    if not args.only or args.only == "shadow":
        controls()
    if not args.only or args.only == "track":
        preview()
