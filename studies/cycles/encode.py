"""Build the silent 18-second wipe and still thumbnails with FFmpeg."""

import argparse
import json
import subprocess
from export import ROOT, digest, ffmpeg

SRC = ROOT / ".local" / "film"
DST = ROOT / "docs" / "media"
SHOTS = {"desk": ("flat", "mapped"), "grove": ("raw", "thin"), "street": ("dry", "ripples")}
FRAMES = 144
FPS = 24
SIZE = (1600, 900)


def check(folder):
    for i in range(FRAMES):
        path = folder / f"{i:04d}.png"
        with path.open("rb") as f:
            head = f.read(24)
            f.seek(-8, 2)
            end = f.read()
        if (
            head[:8] != b"\x89PNG\r\n\x1a\n"
            or end[:4] != b"IEND"
            or tuple(int.from_bytes(head[i : i + 4], "big") for i in (16, 20)) != SIZE
        ):
            raise ValueError(f"Check dimensions and integrity of {path}")


def shot(name, dest):
    left, right = SHOTS[name]
    a, b = [SRC / (name + "-" + mode) for mode in (left, right)]
    check(a)
    check(b)
    # The second track starts at frame 24 when the first reaches frame 24.
    # P decreases from 1 to 0. A moving white line identifies the transition.
    x = "W*(0.5-0.505*cos(PI*P))"
    expr = f"if(lt(abs(X-{x}),1.5),244,if(lt(X,{x}),A,B))"
    graph = (
        "[0:v]trim=end_frame=144,format=gbrp,setpts=PTS-STARTPTS,fps=24[a];"
        "[1:v]trim=start_frame=24:end_frame=144,format=gbrp,setpts=PTS-STARTPTS,fps=24[b];"
        f"[a][b]xfade=transition=custom:duration=4:offset=1:expr='{expr}',"
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]"
    )
    ffmpeg(
        "-xerror",
        "-framerate",
        FPS,
        "-i",
        a / "%04d.png",
        "-framerate",
        FPS,
        "-i",
        b / "%04d.png",
        "-filter_complex_threads",
        "4",
        "-filter_complex",
        graph,
        "-map",
        "[v]",
        "-an",
        "-color_primaries",
        "bt709",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-c:v",
        "libx264",
        "-threads",
        "6",
        "-preset",
        "slow",
        "-crf",
        "16",
        "-g",
        "48",
        "-movflags",
        "+faststart",
        dest,
    )
    probe(dest, FRAMES)


def probe(path, count):
    info = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)]
        )
    )["streams"]
    if len(info) != 1 or info[0]["codec_name"] != "h264":
        raise ValueError("Expect one H.264 stream")
    s = info[0]
    if (
        (s["width"], s["height"]) != SIZE
        or s["avg_frame_rate"] != "24/1"
        or int(s["nb_frames"]) != count
        or abs(float(s["duration"]) - count / FPS) > 0.001
    ):
        raise ValueError("Incorrect resolution, frame count or duration")
    print(path.name, count, "frames", round(path.stat().st_size / 2**20, 2), "MiB", flush=True)


def montage():
    originals = ROOT / ".local" / "renders"
    ffmpeg(
        "-i",
        originals / "desk-mapped.png",
        "-i",
        originals / "grove-thin.png",
        "-i",
        originals / "street-ripples.png",
        "-filter_complex",
        "[0:v]crop=740:1080:547:0,scale=440:642,crop=440:630[a];"
        "[1:v]crop=640:1080:567:0,scale=380:642,crop=380:630[b];"
        "[2:v]crop=640:1080:218:0,scale=380:642,crop=380:630[c];"
        "[a][b][c]hstack=inputs=3",
        "-frames:v",
        "1",
        "-q:v",
        "2",
        DST / "cover.jpg",
    )


def assemble():
    path = DST / "realism-lab.mp4"
    parts = SRC / "shots.txt"
    parts.write_text("".join(f"file '{name}.mp4'\n" for name in SHOTS), encoding="ascii")
    ffmpeg("-f", "concat", "-safe", "1", "-i", parts, "-c", "copy", "-movflags", "+faststart", path)
    probe(path, 3 * FRAMES)
    print("sha256", digest(path))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", nargs="+", choices=(*SHOTS, "cover", "assemble"))
    args = parser.parse_args()
    for step in args.only or ["cover", *SHOTS, "assemble"]:
        if step == "cover":
            montage()
        elif step == "assemble":
            assemble()
        else:
            shot(step, SRC / (step + ".mp4"))
