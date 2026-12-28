"""Build a stereo demonstration mix from the physics-tick cue log.

This aligns the game's own effect files to simulation time, with lake ambience
over the lead-in. It does not record a speaker, an OS mixer or audio latency.
"""

import argparse
import os
import json
from pathlib import Path
import subprocess
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
WAV = ROOT / "examples/harbor/audio"
CACHE = ROOT / ".local/docks"
FRAMES = CACHE / "reel/frames"
RATE = 24000
FPS = 30
START_TICK = -56
N_FRAMES = 326
PER_TICK = RATE // 60


def clip(name):
    if name not in {f.name for f in WAV.glob("*.wav")}:
        raise ValueError(name)
    with wave.open(str(WAV / name), "rb") as stream:
        channels = stream.getnchannels()
        assert stream.getframerate() == RATE and stream.getsampwidth() == 2
        assert channels in (1, 2)
        raw = np.frombuffer(stream.readframes(stream.getnframes()), dtype="<i2")
    return raw.reshape(-1, channels) / 32768.0


def amplitude(db):
    return 10.0 ** (db / 20.0)


def write(out, y, lead=0.12, tail=0.31):
    a, b = round(RATE * lead), round(RATE * tail)
    y[:a] *= np.linspace(0.0, 1.0, a)[:, None]
    y[-b:] *= np.linspace(1.0, 0.0, b)[:, None]
    y *= amplitude(-1.5) / abs(y).max()
    print("Stereo samples", len(y), "RMS dBFS", round(20 * np.log10(np.std(y)), 2))
    with wave.open(str(out), "wb") as stream:
        stream.setparams((2, 2, RATE, 0, "NONE", "NONE"))
        stream.writeframes(np.round(y * 32767.0).astype("<i2").tobytes())


def mix(events, trace, count, start_tick, output):
    t = np.arange(count * (RATE // FPS))
    y = np.zeros((len(t), 2))
    for tick, name, gain in events:
        raw = clip(name)
        start = (tick - start_tick) * PER_TICK
        assert 0 <= start < len(t)
        if name == "basin.wav":
            y += raw[t % len(raw)] * amplitude(gain)
        elif name == "diesel.wav":
            # Match the recorded gain curve, not distance measured in the film.
            frames = [(s[0] - start_tick) * PER_TICK for s in trace]
            db = np.interp(t[start:], frames, [s[9] for s in trace])
            y[start:] += raw[t[: len(db)] % len(raw)] * amplitude(db)[:, None]
        else:
            n = min(len(raw), len(y) - start)
            y[start : start + n] += raw[:n] * amplitude(gain)
    write(output, y)


def encode(directory, audio, output, count, title, *, crf=23, rate=None):
    assert all((directory / f"shot-{i:03d}.png").is_file() for i in range(count))
    base = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-framerate",
        str(FPS),
        "-i",
        str(directory / "shot-%03d.png"),
        "-i",
        str(audio),
        "-vf",
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-frames:v",
        str(count),
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-threads",
        "6",
    ]
    if rate:
        options = ["-b:v", rate, "-passlogfile", str(CACHE / output.stem)]
        subprocess.run(
            base + options + ["-pass", "1", "-an", "-f", "null", os.devnull], check=True
        )
        base += options + ["-pass", "2"]
    else:
        base += ["-crf", str(crf)]
    subprocess.run(
        base
        + [
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-ar",
            "48000",
            "-movflags",
            "+faststart",
            "-metadata",
            "title=" + title,
            str(output),
        ],
        check=True,
    )
    print(output.name, output.stat().st_size, "bytes")


if __name__ == "__main__":
    flags = argparse.ArgumentParser(description=__doc__)
    flags.add_argument("--encode", action="store_true")
    flags.add_argument("--film", action="store_true")
    flags.add_argument("--site", action="store_true", help="Size the film for Pages")
    args = flags.parse_args()
    if args.site and not (args.film and args.encode):
        flags.error("--site requires --film --encode")
    if args.film:
        source = CACHE / "cinema/frames"
        stage, falls, recalls, jumps, events, trace = json.loads(
            (source / "events.json").read_bytes()
        )
        assert (stage, falls, recalls, jumps) == (3, 0, 0, 3)
        assert [s[0] for s in trace] == list(range(1536))
        mix(events, trace, 768, 0, CACHE / "harbor.wav")
        if args.encode:
            name = "farwater-site.mp4" if args.site else "farwater-film.mp4"
            encode(
                source,
                CACHE / "harbor.wav",
                CACHE / name,
                768,
                "Farwater | Lake rescue in Godot | Realism Lab",
                crf=20,
                rate="6530k" if args.site else None,
            )
        raise SystemExit
    events = json.loads((FRAMES / "effects.json").read_bytes())
    trace = json.loads((FRAMES / "web.json").read_bytes())
    mix(events, trace, N_FRAMES, START_TICK, CACHE / "run.wav")
    if args.encode:
        encode(
            FRAMES,
            CACHE / "run.wav",
            CACHE / "crossing.mp4",
            N_FRAMES,
            "Farwater | One crossing in Godot | Realism Lab",
        )
