"""Encode synchronized 3 × 3 atlases. Metrics are always computed before video encoding."""

import argparse
import json
from pathlib import Path
import subprocess

from layout import ROOT, CASES, W, H, RATE, WARM, FRAMES

WEB = ROOT / "docs" / "media" / "motion"


def encode(folder, out, name, crf):
    out.mkdir(exist_ok=True, parents=True)
    target = out / (name + ".mp4")
    source = folder / name / "tiles" / "%03d.png"
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-framerate",
            str(RATE),
            "-start_number",
            str(WARM),
            "-i",
            str(source),
            "-frames:v",
            str(FRAMES - WARM),
            "-an",
            "-vf",
            "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
            "-c:v",
            "libx264",
            "-threads",
            "4",
            "-crf",
            str(crf),
            "-preset",
            "slow",
            "-g",
            "9",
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
            str(target),
        ],
        check=True,
    )
    info = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(target)]
        )
    )["streams"]
    if len(info) != 1 or (
        info[0]["width"],
        info[0]["height"],
        int(info[0]["nb_frames"]),
        info[0]["avg_frame_rate"],
    ) != (3 * W, 3 * H, FRAMES - WARM, f"{RATE}/1"):
        raise ValueError("Expected exactly one video stream with all cells and frames")
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(folder / name / "tiles" / f"{WARM:03}.png"),
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "86",
            str(out / (name + ".webp")),
        ],
        check=True,
    )
    print(name, target.stat().st_size, "bytes", flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--cases", nargs="+", choices=CASES, default=CASES)
    p.add_argument("--folder", type=Path, default=ROOT / ".local" / "motion" / "atlas")
    p.add_argument("--out", type=Path, default=WEB)
    p.add_argument("--crf", type=int, default=16)
    opts = p.parse_args()
    for case in opts.cases:
        encode(opts.folder, opts.out, case, opts.crf)
