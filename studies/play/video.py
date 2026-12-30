"""Encode and verify one silent, scripted browser replay. No offline renders are inserted."""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess as sp

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local/bar-play/takes/order"
OUTPUT = ROOT / "docs/media/play/first-pour.mp4"


def source():
    meta = json.loads((CACHE / "take.json").read_bytes())
    assert (meta["total"], meta["fps"], meta["w"], meta["h"]) == (420, 30, 1920, 1080)
    assert not meta["clean"] and not meta["draft"]
    assert len(meta["frames"]) == 420
    for i, row in enumerate(meta["frames"]):
        data = (CACHE / f"{i:04d}.jpg").read_bytes()
        assert row["frame"] == i and row["jpg"] == hashlib.sha256(data).hexdigest()
        if "state" in row and i >= 302:
            assert row["state"]["pass"]
    return meta


def encode():
    source()
    sp.run(
        [
            "ffmpeg",
            "-nostdin",
            "-y",
            "-loglevel",
            "error",
            "-framerate",
            "30",
            "-i",
            str(CACHE / "%04d.jpg"),
            "-map",
            "0:v:0",
            "-an",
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
            "4",
            "-preset",
            "slow",
            "-crf",
            "17",
            "-g",
            "60",
            "-movflags",
            "+faststart",
            "-metadata",
            "title=Morning Shift | Realism Lab | 30 Hz browser replay",
            str(OUTPUT),
        ],
        check=True,
    )


def verify(size=(1280, 720)):
    b = OUTPUT.read_bytes()
    assert b[4:8] == b"ftyp" and 0 < b.index(b"moov") < b.index(b"mdat")
    assert len(b) < 23_000_000
    info = json.loads(
        sp.check_output(
            [
                "ffprobe",
                "-loglevel",
                "error",
                "-count_frames",
                "-show_streams",
                "-of",
                "json",
                str(OUTPUT),
            ]
        )
    )
    (stream,) = info["streams"]
    assert stream["codec_name"] == "h264" and stream["pix_fmt"] == "yuv420p"
    assert (stream["width"], stream["height"]) == size
    assert stream["color_space"] == "bt709" and stream["avg_frame_rate"] == "30/1"
    assert int(stream["nb_read_frames"]) == 420 and float(stream["duration"]) == 14
    frames = sp.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-threads",
            "2",
            "-i",
            str(OUTPUT),
            "-vf",
            "scale=96:54,format=gray",
            "-f",
            "rawvideo",
            "-",
        ]
    )
    n = 96 * 54
    assert len(frames) == 420 * n
    for i in range(420):
        frame = frames[i * n : (i + 1) * n]
        assert 15 < sum(frame) / n < 238 and len(set(frame)) >= 100, i
    print(f"420 frames | {len(b)} bytes | {hashlib.sha256(b).hexdigest()}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--encode", action="store_true")
    rebuild = parser.parse_args().encode
    if rebuild:
        encode()
    verify((1920, 1080) if rebuild else (1280, 720))
