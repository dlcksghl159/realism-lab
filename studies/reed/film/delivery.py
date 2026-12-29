"""Build and check a Reedlight MP4. Dependencies: ffmpeg, ffprobe, NumPy and Pillow."""

import argparse
from contextlib import contextmanager
import csv
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import subprocess
import wave

import numpy as np
from PIL import Image

width, height = 1920, 1080
fps, count, rate = 60, 1440, 48000
starts = (0, 180, 360, 686, 933, 1075)
filters = "scale=1920:-2:flags=lanczos+accurate_rnd:in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709"
home = "https://github.com/dlcksghl159/realism-lab"


def produce(root, track, movie, crf):
    if movie.exists():
        raise FileExistsError(movie)
    for i in range(count):
        if not (root / f"{i:04}.png").is_file():
            raise FileNotFoundError(i)
    command = [
        "ffmpeg",
        "-nostdin",
        "-loglevel",
        "error",
        "-hide_banner",
        "-n",
        "-framerate",
        str(fps),
        "-i",
        str(root / "%04d.png"),
        "-i",
        str(track),
        "-t",
        "24",
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-vf",
        filters,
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
        "6",
        "-preset",
        "slow",
        "-crf",
        str(crf),
        "-g",
        "120",
        "-keyint_min",
        "15",
        "-force_key_frames",
        ",".join(f"{v / fps:.6f}" for v in starts),
        "-movflags",
        "+faststart",
        "-c:a",
        "aac",
        "-b:a",
        "224k",
        "-metadata",
        "title=Reedlight",
        "-metadata",
        "artist=Realism Lab",
        "-metadata",
        f"comment=Original film and sound design. CC BY 4.0. {home}",
        str(movie),
    ]
    subprocess.run(command, check=True)


def inspect(movie, *flags):
    command = ["ffprobe", "-v", "error", *flags, "-of", "json", str(movie)]
    return json.loads(subprocess.check_output(command))


def check_times(movie):
    video, audio = inspect(movie, "-show_streams")["streams"]
    assert (video["width"], video["height"], video["nb_frames"]) == (
        width,
        height,
        str(count),
    )
    assert video["pix_fmt"] == "yuv420p" and video["color_range"] == "tv"
    assert all(
        video[k] == "bt709"
        for k in ("color_space", "color_primaries", "color_transfer")
    )
    assert audio["sample_rate"] == str(rate) and audio["channels"] == 2
    assert (video["codec_name"], audio["codec_name"]) == ("h264", "aac")
    for stream in (audio, video):
        assert Fraction(stream["time_base"]) * stream["duration_ts"] == 24
        assert stream["start_pts"] == 0
    times = inspect(
        movie,
        "-select_streams",
        "v",
        "-show_frames",
        "-show_entries",
        "frame=best_effort_timestamp,key_frame",
    )["frames"]
    assert len(times) == count
    for i, item in enumerate(times):
        assert Fraction(video["time_base"]) * item["best_effort_timestamp"] == Fraction(
            i, fps
        )
        if i in starts:
            assert item["key_frame"] == 1
    packet = inspect(
        movie, "-select_streams", "a", "-read_intervals", "%+#1", "-show_packets"
    )["packets"][0]
    skip = next(
        v["skip_samples"]
        for v in packet["side_data_list"]
        if v["side_data_type"] == "Skip Samples"
    )
    assert packet["pts"] + skip == 0
    print(
        "Presentation times", len(times), "chapter keys", len(starts), "priming", skip
    )


def audio_sync(track, movie):
    with wave.open(str(track), "rb") as audio:
        assert (
            audio.getnchannels(),
            audio.getsampwidth(),
            audio.getframerate(),
            audio.getnframes(),
        ) == (2, 2, rate, 24 * rate)
        raw = audio.readframes(24 * rate)
    real = np.frombuffer(raw, dtype="<i2").reshape(-1, 2).astype("f8") / 32768
    decoded = subprocess.check_output(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-i",
            str(movie),
            "-map",
            "0:a:0",
            "-f",
            "f32le",
            "-",
        ]
    )
    test = np.frombuffer(decoded, dtype="<f4").reshape(-1, 2).astype("f8")
    assert test.shape == real.shape and np.isfinite(test).all()
    print(
        "Audio",
        len(test),
        "peak",
        np.abs(test).max(),
        "RMS error",
        np.sqrt(((test - real) ** 2).mean()),
    )
    rows = []
    for t in [0, 8.33, 9.94, 11.77, 14.75, 17.45, 21.2, 23.75]:
        start = round(t * rate)
        for channel in range(2):
            a, b = [v[start : start + rate // 4, channel] for v in (real, test)]
            corr = np.fft.irfft(np.conj(np.fft.rfft(a, 32768)) * np.fft.rfft(b, 32768))
            lag = (int(corr.argmax()) + 16384) % 32768 - 16384
            rows.append(
                [
                    t,
                    channel,
                    lag,
                    round(float(corr[0] / np.sqrt((a * a).sum() * (b * b).sum())), 7),
                ]
            )
    print(
        "Lags in samples",
        sorted({r[2] for r in rows}),
        "minimum zero-lag correlation",
        min(r[3] for r in rows),
    )
    return [["start", "channel", "lag", "corr"], *rows]


@contextmanager
def process(movie):
    command = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-i",
        str(movie),
        "-an",
        "-fps_mode",
        "passthrough",
        "-vf",
        "scale=in_color_matrix=bt709:in_range=limited:out_range=full:flags=bilinear+accurate_rnd",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-",
    ]
    with subprocess.Popen(command, stdout=subprocess.PIPE) as proc:
        try:
            yield proc.stdout
            assert not proc.stdout.read(1)
            assert proc.wait(timeout=30) == 0
        finally:
            if proc.poll() is None:
                proc.kill()


def compare(root, movie):
    # Every second column and row. A 12 × 12 sampled tile spans 24 × 24 pixels.
    rows = []
    prev = None
    with process(movie) as stream:
        for i in range(count):
            buf = stream.read(width * height * 3)
            frame = np.frombuffer(buf, dtype="u1").reshape(height, width, 3)
            if prev is not None and np.array_equal(frame, prev):
                raise ValueError(f"Repeated frame {i}")
            prev = frame
            with Image.open(root / f"{i:04}.png") as original:
                ref = np.asarray(original.convert("RGB"))[::2, ::2]
            delta = np.abs(ref.astype("i2") - frame[::2, ::2])
            tiles = delta.reshape(45, 12, 80, 12, 3).mean(axis=(1, 3, 4), dtype="f8")
            y, x = np.unravel_index(tiles.argmax(), tiles.shape)
            rows.append(
                [
                    i,
                    round(float(delta.mean()), 6),
                    int(delta.max()),
                    round(float(tiles[y, x]), 6),
                    x * 24,
                    y * 24,
                ]
            )
    print(
        "Frames",
        len(rows),
        "mean RGB",
        round(float(np.mean([r[1] for r in rows])), 5),
        "worst tile",
        max(rows, key=lambda r: r[3]),
    )
    return [["frame", "mae", "peak", "tile", "x", "y"], *rows]


def save(path, data):
    with path.open("w", encoding="utf-8", newline="") as out:
        csv.writer(out, lineterminator="\n").writerows(data)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frames", type=Path)
    parser.add_argument("track", type=Path)
    parser.add_argument("file", type=Path)
    parser.add_argument(
        "--crf", type=int, choices=(16, 19), help="Encode first. Requires a new file."
    )
    parser.add_argument(
        "--tables", type=Path, help="Prefix for the sound and picture CSVs."
    )
    parser.add_argument(
        "--audio-only", action="store_true", help="Skip the RGB comparison."
    )
    args = parser.parse_args()
    if args.crf:
        produce(args.frames, args.track, args.file, args.crf)
    print(
        "Bytes",
        args.file.stat().st_size,
        "SHA-256",
        hashlib.sha256(args.file.read_bytes()).hexdigest(),
    )
    check_times(args.file)
    sound = audio_sync(args.track, args.file)
    if args.tables:
        save(Path(f"{args.tables}-audio.csv"), sound)
    if not args.audio_only:
        pixels = compare(args.frames, args.file)
        if args.tables:
            save(Path(f"{args.tables}-frames.csv"), pixels)


if __name__ == "__main__":
    main()
