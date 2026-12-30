"""Check the public media inventory offline. Optionally compare each paired panel with source frames."""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess

from grid import ROOT, SNAPSHOT

SITE = ROOT / "docs" / "media" / "ground"
MOVIES = {
    "track.mp4": (1920, 540, 91),
    "contact.mp4": (1920, 540, 91),
    "first-contact.mp4": (1280, 720, 540),
}
FILES = set(MOVIES) | {
    "shapes.bin",
    "track.webp",
    "contact.webp",
    "cover.jpg",
    "turn.webp",
    "mesh-lit.webp",
    "mesh-off.webp",
    "box-lit.webp",
    "box-off.webp",
}


def verify_file(file):
    data = file.read_bytes()
    assert 1000 < len(data) < 23000000, file.name
    if file.suffix == ".mp4":
        assert data[4:8] == b"ftyp" and 4 < data.index(b"moov") < data.index(b"mdat"), file.name
    elif file.suffix == ".webp":
        assert data[:4] == b"RIFF" and data[8:12] == b"WEBP", file.name
    return dict(size=len(data), sha256=hashlib.sha256(data).hexdigest())


def frames(path, w, h, n):
    meta = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)]
        )
    )
    assert len(meta["streams"]) == 1
    s = meta["streams"][0]
    assert (s["width"], s["height"], int(s["nb_frames"])) == (w, h, n)
    assert (
        s["avg_frame_rate"] == "30/1" and s["pix_fmt"] == "yuv420p" and s["color_space"] == "bt709"
    )
    assert abs(float(s["duration"]) - n / 30) < 1e-5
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
        for _ in range(n):
            raw = decoder.stdout.read(w * h * 3)
            if len(raw) != w * h * 3:
                raise ValueError("Truncated movie")
            yield raw
        assert decoder.stdout.read() == b"" and decoder.wait() == 0


def compare():
    from collections import deque
    import numpy as np
    from PIL import Image
    from media import shot, MODES, RESAMPLE

    def thumbnail(img):
        return np.asarray(img.resize((192, 108), Image.Resampling.BOX), dtype=np.float32)

    def distance(x, y):
        return float(np.abs(x - y).mean())

    for file, (w, h, n) in MOVIES.items():
        if n != 91:
            for _ in frames(SITE / file, w, h, n):
                pass
            print(file, n, "decoded frames")
            continue
        source = Path(file).stem
        refs = [deque(maxlen=3), deque(maxlen=3)]
        costs = []
        margins = []

        def push(k):
            for j, mode in enumerate(MODES):
                refs[j].append(
                    thumbnail(shot(source, mode, k).resize((960, 540), RESAMPLE))
                    if 0 <= k < n
                    else None
                )

        push(-1)
        push(0)
        for i, b in enumerate(frames(SITE / file, w, h, n)):
            push(i + 1)
            atlas = Image.frombytes("RGB", (w, h), b)
            for j in range(2):
                panel = thumbnail(atlas.crop((j * 960, 0, j * 960 + 960, 540)))
                cost = distance(panel, refs[j][1])
                margin = min(
                    distance(panel, x) - cost for x in [refs[j][0], refs[j][2]] if x is not None
                )
                assert cost < 5 and margin > 0, (file, i, j, cost, margin)
                costs.append(cost)
                margins.append(margin)
        print(
            file,
            len(costs),
            "panels, max RGB MAE",
            max(costs),
            "nearest-neighbor margin",
            min(margins),
        )
    for mode in MODES:
        for visible in (True, False):
            name = mode + ("-lit" if visible else "-off") + ".webp"
            ref = thumbnail(shot("track", mode, 22, visible).resize((1280, 720), RESAMPLE))
            with Image.open(SITE / name) as im:
                assert im.size == (1280, 720) and distance(thumbnail(im), ref) < 5
    print("Checked all four shadow stills.")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--sources",
        action="store_true",
        help="Requires the wheel renders, NumPy, Pillow, FFmpeg and ffprobe",
    )
    p.add_argument(
        "--record",
        action="store_true",
        help="Write the public checksums after decoding and verification",
    )
    p.add_argument(
        "--master", type=Path, help="Also check the full-size cut using FFmpeg and ffprobe"
    )
    a = p.parse_args()
    if a.master:
        verify_file(a.master)
        for _ in frames(a.master, 1600, 900, 540):
            pass
        print("Decoded 540 frames from the full-size cut.")
    actual = {f.name: verify_file(f) for f in sorted(SITE.iterdir()) if f.is_file()}
    assert set(actual) == FILES
    path = SNAPSHOT / "media.json"
    if a.sources or a.record:
        compare()
    if a.record:
        path.write_bytes((json.dumps(actual, indent=2) + "\n").encode())
    assert json.loads(path.read_bytes()) == actual
    print("Ground media verified", len(actual), "files")


if __name__ == "__main__":
    main()
