"""Pair browser frames in a single texture so a slow download never mixes times."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from concurrent.futures import ThreadPoolExecutor
from collections import Counter

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
SITE = ROOT / "docs/media/route"
CACHE = ROOT / ".local/route"
FILM = SITE / "last-dispatch.mp4"
LIGHTS = [1, 52, 119, 136, 178, 191]
SIZES = {"pan": (1288, 800), "mark": (1248, 702), "light": (1600, 900)}
FRAMES = {"pan": list(range(69, 97)), "mark": list(range(117, 149)), "light": LIGHTS}
FOLDER = SITE / "pairs"


def name(key, number):
    return f"{key}-{number}.webp"


def encode(item):
    from PIL import Image

    key, r = item
    n = r["id"]
    w, h = SIZES[key]
    atlas = Image.new("RGB", (w, 2 * h))
    summary = {"i": n}
    for j, k in enumerate(("before", "after")):
        src = r[k]
        frame = CACHE / "plates" / src["file"]
        with Image.open(frame) as image:
            assert image.size == (w, h) and image.mode == "RGB"
            atlas.paste(image, (0, h * j))
        if key == "pan":
            summary[k] = dict(
                d=round(src["distance"], 5), m=src["mask"], line=src["line"]
            )
        if key == "mark":
            summary[k] = src["mark"]
            if j:
                assert summary["player"] == src["player"]
            summary["player"] = src["player"]
    atlas.save(
        FOLDER / name(key, n),
        quality={"pan": 83, "mark": 88, "light": 92}[key],
        method=5,
    )
    return (key, summary)


def export():
    from PIL import Image

    FOLDER.mkdir(parents=True, exist_ok=True)
    tests = json.loads((CACHE / "plates/pairs.json").read_bytes())
    tasks = [
        (s["name"], r)
        for s in tests["shots"]
        if s["name"] in FRAMES
        for r in s["frames"]
        if r["id"] in FRAMES[s["name"]]
    ]
    index = {k: [] for k in FRAMES}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for key, summary in pool.map(encode, tasks):
            index[key].append(summary)
    for k, rows in index.items():
        assert [r["i"] for r in rows] == FRAMES[k]
    data = json.dumps(index, separators=(",", ":")) + "\n"
    (SITE / "frames.json").write_bytes(data.encode())
    for label in ("before", "after"):
        with Image.open(CACHE / ("plates/title-0-" + label + ".png")) as im:
            target = (
                SITE / "flat.webp"
                if label == "before"
                else ROOT / "docs/route/dispatch.webp"
            )
            if label == "before":
                im.save(target, quality=93, method=6)
            else:
                from PIL import ImageChops, ImageStat

                with Image.open(target) as poster:
                    diff = ImageChops.difference(im, poster.convert("RGB"))
                    assert max(ImageStat.Stat(diff).mean) < 4
    # Use the actual UI for the video still. Preserve the entire play area.
    with Image.open(CACHE / "takes/0172.jpg") as im:
        im.save(SITE / "crossing.webp", quality=92, method=6)
    for label, style in (("bare", "bare"), ("backed", "game")):
        with Image.open(CACHE / ("hud/" + style + "/title-1360-proof.jpg")) as im:
            im.save(SITE / (label + ".webp"), quality=92, method=6)


def verify():
    data = json.loads((SITE / "frames.json").read_bytes())
    bytecount = Counter()
    for group, numbers in FRAMES.items():
        assert [r["i"] for r in data[group]] == numbers
        w, h = SIZES[group]
        for n in numbers:
            blob = (FOLDER / name(group, n)).read_bytes()
            assert blob[:4] == b"RIFF" and blob[8:16] == b"WEBPVP8 "
            assert int.from_bytes(blob[4:8], "little") == len(blob) - 8
            assert int.from_bytes(blob[26:28], "little") == w
            assert int.from_bytes(blob[28:30], "little") == 2 * h
            bytecount[group] += len(blob)
    assert sorted(p.name for p in FOLDER.iterdir()) == sorted(
        name(k, i) for k in FRAMES for i in FRAMES[k]
    )
    for label in ("before", "after"):
        assert all(
            len(row[label]["m"]) == 35 and set(row[label]["m"]) <= {"0", "1"}
            for row in data["pan"]
        )
        assert sum(int(row[label]["line"]) for row in data["pan"]) == (
            4 if label == "before" else 0
        )
        assert sum(int("1" in row[label]["m"]) for row in data["pan"]) == (
            8 if label == "before" else 0
        )

        def hit(a, b):
            return min(a[2], b[2]) > max(a[0], b[0]) and min(a[3], b[3]) > max(
                a[1], b[1]
            )

        touched = sum(
            any(hit(r["player"], rect) for rect in r[label] or []) for r in data["mark"]
        )
        assert touched == (14 if label == "before" else 0)
        # The arrow reaches the avatar a frame before the plate does.
        plate = sum(hit(r["player"], r[label][0]) for r in data["mark"] if r[label])
        assert plate == (13 if label == "before" else 0)
    print("Paired frames", dict(bytecount), "bytes")


def teaser():
    # Two short moments from the keyboard recording. This loop is a preview.
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-y",
            "-threads",
            "3",
            "-i",
            str(FILM),
            "-an",
            "-vf",
            "select='between(n,105,212)+between(n,438,529)',setpts=N/(30*TB),fps=15,scale=748:-2:flags=lanczos",
            "-c:v",
            "libwebp_anim",
            "-lossless",
            "0",
            "-quality",
            "72",
            "-loop",
            "0",
            "-compression_level",
            "5",
            str(SITE / "relay.webp"),
        ],
        check=True,
    )
    blob = (SITE / "relay.webp").read_bytes()
    assert b"ANIM" in blob and 92 <= blob.count(b"ANMF") <= 104 and len(blob) < 8500000
    print("Loop", len(blob), sha256(blob).hexdigest())


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    p.add_argument("--preview", action="store_true")
    args = p.parse_args()
    if args.write:
        export()
    if args.preview:
        teaser()
    verify()
