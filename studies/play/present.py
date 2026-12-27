"""Encode the registered browser and Cycles renders for the public comparison."""

from pathlib import Path
import argparse
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
import subprocess

from angles import OUT, poses, TRACKS
from freeze import ROOT, NAMES
from registered import save
from highlights import TARGET as GLINT, regions, load, replay as verify_motion
from displays import TARGET as LIGHT, replay as verify_light

SITE = ROOT / "docs" / "media" / "lens"
OUTFILE = SITE / "scores.json"
FRAMES = ROOT / "studies" / "play" / "snapshot" / "gallery.json"
LABELS = {v["id"]: v for v in poses("test")}
HEADERS = {
    "counter": "Counter",
    "dial": "Pressure gauge",
    "pour": "Group head",
    "cup": "Espresso",
    "table": "Breakfast",
}


def pack():
    a = json.loads(GLINT.read_bytes())
    b = json.loads(LIGHT.read_bytes())
    game = verify_light()
    motion = verify_motion()
    pictures = {}
    for key, view in LABELS.items():
        scores = {}
        for n in [0, 16]:
            rows = [
                r
                for r in b["rows"]
                if r["view"] == key and r["n"] == n and r["seed"] == 113
            ]
            assert len(rows) == 10
            scores[str(n)] = {
                r["method"]: [round(r[k], 6) for k in ("rgb", "tile", "edge")]
                for r in rows
            }
        pictures[key] = dict(
            name=HEADERS[key.split("-")[0]] + " " + key[-1].upper(),
            lens=round(view["mm"], 1),
            stop=view["stop"],
            values=scores,
        )
    tracks = {}
    for k, v in TRACKS.items():
        scores = {
            key.split("/")[1]: [round(r["rgb"], 5), round(r["change"], 5)]
            for key, r in motion["scores"].items()
            if key.startswith(k + "/")
        }
        tracks[k] = dict(size=list(v[-2:]), values=scores)
    return dict(
        views=pictures,
        tracks=tracks,
        medians={
            str(n): round(
                game["comparisons"]["all" + str(n)]["room"]["rgb"]["reduction"], 4
            )
            for n in [0, 16]
        },
        filter=a["result"]["selected"],
    )


def encode(src, dst, ops, lossless):
    args = [
        "ffmpeg",
        "-loglevel",
        "error",
        "-nostdin",
        "-hide_banner",
        "-y",
        "-threads",
        "1",
        "-filter_threads",
        "1",
        "-i",
        str(src),
    ]
    args += [
        "-vf",
        ops,
        "-map_metadata",
        "-1",
        "-vframes",
        "1",
        "-c:v",
        "libwebp",
        "-threads",
        "1",
    ]
    args += (
        ["-lossless", "1", "-compression_level", "3"]
        if lossless
        else ["-quality", "91", "-compression_level", "5"]
    )
    subprocess.run(args + [str(dst)], check=True)


def still(item):
    key, name, src, expected, write = item
    dest = SITE / f"{key}-{name}.webp"
    if not write:
        return dest
    assert hashlib.sha256(src.read_bytes()).hexdigest() == expected
    encode(src, dest, "format=yuv420p", False)
    return dest


def track(item):
    from PIL import Image
    import numpy as np

    key, method, src, digests, write = item
    dest = SITE / f"{key}-{method}.webp"
    input_size, size, xy = regions(
        next(r for r in poses("glint") if r["id"] == key + "-00")
    )
    w, h = size
    crop = method in ("seed239", "cycles")
    if write:
        for i, x in enumerate(digests):
            assert hashlib.sha256(Path(str(src) % i).read_bytes()).hexdigest() == x
        offset = f"crop={w}:{h}:{xy[1].start}:{xy[0].start}:exact=1," if crop else ""
        encode(src, dest, offset + "format=rgb24,tile=3x7,format=bgra", True)
        with Image.open(dest) as image:
            assert image.size == (3 * w, 7 * h)
            rgb = np.asarray(image.convert("RGB"))
        for i in range(21):
            a, b = divmod(i, 3)
            frame = load(Path(str(src) % i), input_size if crop else size)
            sample = frame[xy] if crop else frame
            assert np.array_equal(rgb[a * h : a * h + h, b * w : b * w + w], sample), (
                dest
            )
    return dest


def inputs(write):
    stills = []
    tracks = []
    for part, path in [("glint", GLINT), ("test", LIGHT)]:
        meta = json.loads(path.read_bytes())["acquisition"]
        by = {(r["id"], r["method"], r["n"]): r["sha256"] for r in meta["rows"]}
        folder = OUT / part
        if part == "test":
            for (key, method, n), sha in by.items():
                name = f"{method}-{n}"
                stills.append(
                    (key, name, folder / "webgl" / name / (key + ".png"), sha, write)
                )
            for key in LABELS:
                file = key + "-113.png"
                stills.append(
                    (
                        key,
                        "cycles",
                        folder / "cycles" / file,
                        meta["references"][file],
                        write,
                    )
                )
        else:
            for key in TRACKS:
                for m in NAMES:
                    src = folder / "webgl" / (m + "-0") / (key + "-%02d.png")
                    tracks.append(
                        (
                            key,
                            m,
                            src,
                            [by[(f"{key}-{i:02d}", m, 0)] for i in range(21)],
                            write,
                        )
                    )
                for seed in [113, 239] if key == "grate" else [113]:
                    file = key + "-%02d-" + str(seed) + ".png"
                    tracks.append(
                        (
                            key,
                            "cycles" if seed == 113 else "seed239",
                            folder / "cycles" / file,
                            [meta["references"][file % i] for i in range(21)],
                            write,
                        )
                    )
    return stills, tracks


def inspect(write=False):
    if write:
        SITE.mkdir(exist_ok=True, parents=True)
    if write:
        save(OUTFILE, pack())
    assert json.loads(OUTFILE.read_bytes()) == pack()
    pictures, tracks = inputs(write)
    assert len(pictures) == 210 and len(tracks) == 21
    if write:
        with ThreadPoolExecutor(max_workers=3) as pool:
            for i, f in enumerate(pool.map(track, tracks), 1):
                print("Verified", i, f.name, f.stat().st_size, flush=True)
            for i, f in enumerate(pool.map(still, pictures), 1):
                if i % 30 == 0:
                    print(i, "stills", flush=True)
    names = [a + "-" + b + ".webp" for a, b, *_ in pictures + tracks] + ["scores.json"]
    assert set(names) == {f.name for f in SITE.iterdir()}
    checksums = {}
    for key in sorted(names):
        body = (SITE / key).read_bytes()
        if key == "scores.json":
            body = body.replace(b"\r\n", b"\n")
        if key.endswith(".webp"):
            assert body[:4] == b"RIFF" and body[8:12] == b"WEBP"
        checksums[key] = {
            "bytes": len(body),
            "sha256": hashlib.sha256(body).hexdigest(),
        }
    if write:
        save(FRAMES, checksums)
    assert json.loads(FRAMES.read_bytes()) == checksums
    print(
        "Verified",
        len(checksums),
        "files",
        sum(c["bytes"] for c in checksums.values()),
        "bytes",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    inspect(parser.parse_args().write)
