"""Encode the shared head and tail once. Each output is a self-contained silent movie."""

import argparse
import json
from pathlib import Path
import subprocess
import tempfile

FPS = 24
TICKS = 12288
CUTS = 0, 80, 140, 168
TAKES = "ABCDE"
# Input width, delivery width and H.264 constant rate factor.
EDITIONS = {"print": (1920, 1920, 15), "bench": (1920, 1280, 18), "side": (384, 128, 12)}


def take_name(k, edition):
    return f"quiet-{k}-{edition}.mp4"


def run(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-nostats", "-v", "error", "-n", *args], check=True)


def inputs(src, key, lo, hi):
    return [
        "-threads",
        "3",
        "-framerate",
        str(FPS),
        "-start_number",
        str(lo),
        "-start_number_range",
        "1",
        "-i",
        src / (key + "%03d.png"),
        "-frames:v",
        str(hi - lo),
    ]


def filter_spec(w):
    return (
        f"scale={w}:{w * 9 // 16}:flags=lanczos+accurate_rnd:in_range=pc:"
        "out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1,"
        "setparams=range=tv:color_primaries=bt709:color_trc=iec61966-2-1:colorspace=bt709"
    )


def section(src, key, lo, hi, width, crf, out):
    run(
        *inputs(src, key, lo, hi),
        "-map",
        "0:v:0",
        "-map_metadata",
        "-1",
        "-filter_threads",
        "2",
        "-vf",
        filter_spec(width),
        "-color_range",
        "tv",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "iec61966-2-1",
        "-c:v",
        "libx264",
        "-threads",
        "3",
        "-crf",
        str(crf),
        "-preset",
        "slow",
        "-bf",
        "1",
        "-g",
        "192",
        "-sc_threshold",
        "0",
        "-video_track_timescale",
        str(TICKS),
        out,
    )


def check_source(src, takes, edition):
    input_width = EDITIONS[edition][0]
    log = json.loads((src / "timing.json").read_text("utf8"))
    assert log["width"] == input_width and log["side"] == (edition == "side")
    existing = {(r["k"], r["t"]) for r in log["records"]}
    for k in takes:
        for t in range(CUTS[-1]):
            key = k if CUTS[1] <= t < CUTS[2] else "A"
            png = src / f"{key}{t:03d}.png"
            if (key, t) not in existing or not png.is_file():
                raise FileNotFoundError(png)
            with png.open("rb") as f:
                sig = f.read(26)
            assert sig[:8] == b"\x89PNG\r\n\x1a\n" and sig[24:26] == b"\x08\x02", png
            assert int.from_bytes(sig[16:20], "big") == input_width, png
            assert int.from_bytes(sig[20:24], "big") == input_width * 9 // 16, png


def encode(src, dest, edition, takes):
    check_source(src, takes, edition)
    _, width, crf = EDITIONS[edition]
    dest.mkdir(parents=True, exist_ok=True)
    for key in takes:
        if (dest / take_name(key, edition)).exists():
            raise FileExistsError(take_name(key, edition))
    with tempfile.TemporaryDirectory(dir=dest) as scratch:
        p = Path(scratch)
        a, b, c, d = CUTS
        section(src, "A", a, b, width, crf, p / "start.mp4")
        section(src, "A", c, d, width, crf, p / "end.mp4")
        for key in takes:
            section(src, key, b, c, width, crf, p / f"{key}.mp4")
            lst = p / "concat.txt"
            lst.write_text(f"file start.mp4\nfile {key}.mp4\nfile end.mp4\n", "ascii")
            file = dest / take_name(key, edition)
            run(
                "-f",
                "concat",
                "-safe",
                "1",
                "-i",
                lst,
                "-map",
                "0:v:0",
                "-map_metadata",
                "-1",
                "-c",
                "copy",
                "-video_track_timescale",
                str(TICKS),
                "-metadata",
                "artist=Realism Lab",
                "-metadata",
                "copyright=CC BY 4.0",
                "-movflags",
                "+faststart",
                file,
            )
            print(file.name, file.stat().st_size, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("src", type=Path, help="Drawings and timing.json from shoot.py")
    parser.add_argument("dest", type=Path)
    parser.add_argument("edition", choices=EDITIONS)
    parser.add_argument("--takes", default=TAKES)
    args = parser.parse_args()
    if not args.takes or len(set(args.takes)) != len(args.takes) or set(args.takes) - set(TAKES):
        parser.error("Select from ABCDE once each")
    encode(args.src.resolve(), args.dest.resolve(), args.edition, args.takes)


if __name__ == "__main__":
    main()
