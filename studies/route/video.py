"""Build and check the two keyboard runs captured by take.mjs."""

import argparse
import array
import hashlib
import json
from pathlib import Path
import statistics
import subprocess as sp
import sys

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local/route/takes"
OUTPUT = ROOT / "docs/media/route/last-dispatch.mp4"


def source():
    take = json.loads((CACHE / "take.json").read_bytes())
    assert (take["total"], take["fps"], take["width"], take["height"]) == (
        690,
        30,
        1920,
        1080,
    )
    assert not take["draft"] and take["rate"] == 48000
    frames = take["frames"]
    assert len(frames) == 690
    for i, row in enumerate(frames):
        assert row["i"] == i
        data = (CACHE / f"{i:04d}.jpg").read_bytes()
        assert row["jpg"] == hashlib.sha256(data).hexdigest()
    assert frames[0]["mode"] == "home" and frames[30]["mode"] == "run"
    for i, path, ticks, jumps, ghost in [
        (329, "jump", 955, 1, False),
        (689, "bridge", 1145, 0, True),
    ]:
        r = frames[i]
        assert (r["mode"], r["crossing"], r["jumps"], r["ghost"]) == (
            "result",
            path,
            jumps,
            ghost,
        )
        assert round(120 * r["seconds"]) == r["bests"][path] == ticks
    raw = (CACHE / "effects.f32").read_bytes()
    assert (
        len(raw) == 48000 * 4 * 23 and hashlib.sha256(raw).hexdigest() == take["sound"]
    )
    script = Path(__file__).with_name("take.mjs").read_text(encoding="utf8").encode()
    assert hashlib.sha256(script).hexdigest() == take["script"]
    assert take["manifest"]["assets"] == json.loads(
        (ROOT / "docs/route/manifest.json").read_bytes()
    )


def encode():
    source()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    src = [
        "ffmpeg",
        "-nostdin",
        "-y",
        "-v",
        "error",
        "-framerate",
        "30",
        "-i",
        str(CACHE / "%04d.jpg"),
    ]
    audio = [
        "-f",
        "f32le",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-i",
        str(CACHE / "effects.f32"),
    ]
    opts = [
        "-map",
        "0:v:0",
        "-vf",
        "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_range",
        "tv",
        "-c:v",
        "libx264",
        "-threads",
        "5",
        "-preset",
        "slow",
        "-b:v",
        "7550k",
        "-g",
        "60",
        "-passlogfile",
        str(CACHE / "encode"),
    ]
    tail = [
        "-map",
        "1:a:0",
        "-c:a",
        "aac",
        "-b:a",
        "144k",
        "-af",
        "volume=12dB",
        "-movflags",
        "+faststart",
        "-metadata",
        "title=Last Dispatch | Realism Lab | Two keyboard runs",
        str(OUTPUT),
    ]
    sp.run(src + opts + ["-pass", "1", "-an", "-f", "null", "-"], check=True)
    sp.run(src + audio + opts + ["-pass", "2"] + tail, check=True)


def verify(path, size=(1920, 1080)):
    data = path.read_bytes()
    assert data[4:8] == b"ftyp" and 0 < data.index(b"moov") < data.index(b"mdat")
    assert len(data) < 23_000_000
    info = json.loads(
        sp.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-count_frames",
                "-show_streams",
                "-of",
                "json",
                str(path),
            ]
        )
    )
    video, audio = info["streams"]
    assert video["codec_name"] == "h264" and video["pix_fmt"] == "yuv420p"
    assert (video["width"], video["height"]) == size
    assert video["color_space"] == "bt709" and video["avg_frame_rate"] == "30/1"
    assert int(video["nb_read_frames"]) == 690 and float(video["duration"]) == 23
    assert (audio["codec_name"], audio["channels"], audio["sample_rate"]) == (
        "aac",
        1,
        "48000",
    )
    assert abs(float(audio["duration"]) - 23) < 0.025
    cmd = ["ffmpeg", "-v", "error", "-threads", "3", "-i", str(path)]
    raw = sp.check_output(
        cmd + ["-vf", "scale=96:54,format=gray", "-f", "rawvideo", "-"]
    )
    n = 96 * 54
    assert len(raw) == 690 * n
    diff = []
    previous = b""
    for i in range(690):
        frame = raw[i * n : (i + 1) * n]
        assert 15 < sum(frame) / n < 238 and len(set(frame)) >= 96, i
        if i:
            diff.append(sum(abs(a - b) for a, b in zip(previous, frame)) / n)
        previous = frame
    for start, end in [(30, 268), (330, 615)]:
        assert sum(d > 0.25 for d in diff[start:end]) > 0.75 * (end - start)
    for start, end in [(0, 29), (300, 329), (660, 689)]:
        assert statistics.median(diff[start:end]) < 0.1
    pcm = array.array("f", sp.check_output(cmd + ["-map", "0:a:0", "-f", "f32le", "-"]))
    if sys.byteorder != "little":
        pcm.byteswap()
    peak = max(map(abs, pcm))
    rms = (sum(x * x for x in pcm) / len(pcm)) ** 0.5
    assert 0.10 < peak < 1 and 0.02 < rms < 0.6, (peak, rms)
    onset = next(i for i, x in enumerate(pcm) if abs(x) > 0.001) / 48000
    assert 0.98 <= onset <= 1.1, onset
    for start in (1, 11):
        assert max(map(abs, pcm[start * 48000 : (start + 8) * 48000])) > 0.1
    print(f"690 frames | effects {onset:.3f}s peak {peak:.3f} rms {rms:.3f}")
    print(f"{len(data)} bytes | {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--encode", action="store_true")
    p.add_argument("--file", type=Path, default=OUTPUT)
    opts = p.parse_args()
    if opts.encode:
        assert opts.file == OUTPUT
        encode()
    verify(opts.file, (1280, 720) if opts.file == OUTPUT and not opts.encode else (1920, 1080))
