"""Validate camera and dye continuity, then encode the silent film directly from Cycles RGB."""

import argparse
import hashlib
import json
import subprocess

from data import CACHE, ROOT

CUTS = (0, 90, 210, 315, 405, 525, 630)
NAMES = ("pressure", "counter", "pour", "crema", "table", "morning")
DIR = CACHE / "film" / "master"
MEDIA = ROOT / "docs" / "media" / "light"


def validate():
    from PIL import Image

    states = []
    for j, name in enumerate(NAMES):
        for i in range(CUTS[j], CUTS[j + 1]):
            f = DIR / f"bar-{i:04}.png"
            d = json.loads(f.with_suffix(".json").read_bytes())
            assert d["frame"] == i and d["shot"] == name and not d["cache"]
            assert d["crystal"] == "thin"
            assert d["dye"] == (i - 90 if i >= 90 else None)
            assert (
                d["seated"]
                and d["width"] == 1920
                and round(d["shutter"], 4) == 0.364
                and d["samples"] == 160
            )
            assert d["adaptive"] == 0.016 and d["min_samples"] == 24
            with Image.open(f) as im:
                assert im.size == (1920, 1080) and im.mode == "RGB"
                im.verify()
            d["sha256"] = hashlib.sha256(f.read_bytes()).hexdigest()
            states.append(d)
    assert len({d["sha256"] for d in states}) == 630
    (DIR / "shots.json").write_bytes((json.dumps(states, indent=2) + "\n").encode())


def movie(dest, quality):
    cmd = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-framerate",
        "30",
        "-start_number",
        "0",
        "-i",
        str(DIR / "bar-%04d.png"),
        "-frames:v",
        "630",
        "-an",
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,"
        "setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=limited",
        "-c:v",
        "libx264",
        "-x264-params",
        "colorprim=bt709:transfer=bt709:colormatrix=bt709",
        "-threads",
        "5",
        "-crf",
        str(quality),
        "-preset",
        "slow",
        "-g",
        "60",
        "-force_key_frames",
        ",".join(str(t / 30) for t in CUTS[1:-1]),
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-movflags",
        "+faststart+write_colr",
        "-map_metadata",
        "-1",
        str(dest),
    ]
    subprocess.run(cmd, check=True)
    meta = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(dest)]
        )
    )
    (s,) = meta["streams"]
    assert (
        s["avg_frame_rate"] == "30/1"
        and s["nb_frames"] == "630"
        and s["pix_fmt"] == "yuv420p"
    )
    assert (s["width"], s["height"]) == (1920, 1080) and s["color_space"] == "bt709"
    assert abs(float(s["duration"]) - 21.0) < 1.0e-6
    assert s["color_range"] == "tv"
    assert s["color_transfer"] == s["color_primaries"] == "bt709"
    print(dest.name, dest.stat().st_size, "bytes")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--quality", type=int, default=17)
    p.add_argument("--print", action="store_true", dest="master")
    a = p.parse_args()
    validate()
    if not a.master:
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(DIR / "bar-0044.png"),
                "-vf",
                "scale=960:540:flags=lanczos",
                "-frames:v",
                "1",
                "-c:v",
                "libwebp",
                "-quality",
                "89",
                "-compression_level",
                "6",
                str(MEDIA / "dial.webp"),
            ],
            check=True,
        )
    movie(
        (CACHE if a.master else MEDIA)
        / ("morning-shift-print.mp4" if a.master else "morning-shift.mp4"),
        a.quality,
    )
