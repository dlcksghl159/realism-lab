"""Decoded-film checks. Match each delivery frame against its source and its two neighbors."""

import argparse
import hashlib
import json
from statistics import fmean, median
import subprocess

from movie import DIR, MEDIA, CUTS, NAMES
from data import SNAPSHOT

FILE = MEDIA / "morning-shift.mp4"
W, H, N = 1920, 1080, 630


def frames(path):
    meta = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)]
        )
    )
    (s,) = meta["streams"]
    assert (s["width"], s["height"], int(s["nb_frames"])) == (W, H, N)
    assert (s["avg_frame_rate"], s["pix_fmt"], s["codec_name"]) == ("30/1", "yuv420p", "h264")
    assert all(s[k] == "bt709" for k in ("color_space", "color_transfer", "color_primaries"))
    assert abs(float(s["duration"]) - 21) < 1e-6
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-xerror",
        "-i",
        str(path),
        "-vf",
        "scale=in_color_matrix=bt709:in_range=tv:out_range=full",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "pipe:1",
    ]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as decoder:
        for _ in range(N):
            raw = decoder.stdout.read(W * H * 3)
            if len(raw) != W * H * 3:
                raise ValueError("Truncated movie")
            yield raw
        assert decoder.stdout.read() == b"" and decoder.wait() == 0


def summary(values):
    return dict(
        mean=round(fmean(values), 6),
        median=round(median(values), 6),
        low=min(values),
        high=max(values),
    )


def inspect(file):
    from PIL import Image
    import numpy as np

    hashes = set()

    def source(k):
        path = DIR / f"bar-{k:04}.png"
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        with Image.open(path) as im:
            return np.asarray(im, dtype=np.int16), digest

    def small(data):
        return data.reshape(180, 6, 320, 6, 3).mean(axis=(1, 3), dtype=np.float32)

    def diff(a, b):
        return round(float(np.mean(np.abs(a - b), dtype=np.float64)), 6)

    rows = []
    previous = None
    previous_source = None
    image, key = source(0)
    for i, raw in enumerate(frames(file)):
        if i + 1 < N:
            incoming, new_key = source(i + 1)
            future = small(incoming)
        else:
            future = None
        player = np.frombuffer(raw, dtype=np.uint8).reshape(H, W, 3).astype(np.int16)
        preview = small(player)
        now = small(image)
        own = diff(now, preview)
        alternatives = [diff(preview, other) for other in (previous, future) if other is not None]
        margin = round(min(alternatives) - own, 6)
        delivery = diff(image, player)
        step = None if previous is None or i in CUTS else diff(previous, now)
        temporal = None
        if step is not None:
            temporal = diff(preview - previous_source, now - previous)
        hashes.add(hashlib.sha256(raw).hexdigest())
        rows.append(
            dict(
                frame=i,
                source=key,
                mae=delivery,
                small_mae=own,
                margin=margin,
                source_step=step,
                change_mae=temporal,
            )
        )
        if i + 1 < N:
            image, key = incoming, new_key
            previous = now
            previous_source = preview
        if (i + 1) % 90 == 0:
            print(i + 1, "frames", flush=True)
    assert len(hashes) == len(rows) == N
    return rows


def aggregate(rows):
    assert len(rows) == len({x["source"] for x in rows}) == N
    assert [r["frame"] for r in rows] == list(range(N))
    assert [r["frame"] for r in rows if r["source_step"] is None] == list(CUTS[:-1])
    shots = {}
    for name, start, stop in zip(NAMES, CUTS, CUTS[1:]):
        sequence = rows[start:stop]
        values = {
            k: summary([d[k] for d in sequence if d[k] is not None])
            for k in ("mae", "small_mae", "source_step", "change_mae", "margin")
        }
        hard = max(sequence[1:], key=lambda r: r["source_step"])
        shots[name] = dict(**values, highest_step=hard["frame"])
    return dict(
        shots=shots,
        weak_matches=[d["frame"] for d in rows if d["margin"] <= 0],
        max_mae=max(r["mae"] for r in rows),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    record = SNAPSHOT / "film.json"
    digest = hashlib.sha256(FILE.read_bytes()).hexdigest()
    if a.live_cache:
        rows = inspect(FILE)
        body = dict(sha256=digest, frames=rows, quality=aggregate(rows))
        record.write_bytes((json.dumps(body, allow_nan=False, indent=2) + "\n").encode())
    body = json.loads(record.read_bytes())
    assert body["sha256"] == digest and body["quality"] == aggregate(body["frames"])
    print(body["quality"]["max_mae"], body["quality"]["weak_matches"])
    for label, stats in body["quality"]["shots"].items():
        print(label, stats["highest_step"], stats["mae"]["mean"], stats["change_mae"]["mean"])
