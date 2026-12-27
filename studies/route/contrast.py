"""Replay label samples with the standard library, or acquire the cutouts from local renders."""

import argparse
from base64 import b64encode, b64decode
from collections import Counter
import gzip
from hashlib import sha256
import json
from pathlib import Path
import struct
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / ".local/route/hud"
VIEWS = ("title", "drive", "load", "lift", "gate")
SIZES = [320, 390, 844, 1024, 1360, 344, 740, 768, 912, 1164, 1680]
PAIR = ("bare", "game")


def collect():
    import numpy as np
    from PIL import Image

    sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
    import hud

    result = {}
    for prefix in ("", "other-"):
        folders = [WORK / (prefix + style) for style in PAIR]
        manifests = [json.loads((p / "manifest.json").read_bytes()) for p in folders]
        assert manifests[0] == manifests[1]
        independent = [hud.analyze(p / "manifest.json")["frames"] for p in folders]
        for frame in manifests[0]["frames"]:
            name = frame["name"]
            images = []
            hashes = []
            for folder in folders:

                def read(key):
                    path = folder / frame[key]
                    hashes.append(sha256(path.read_bytes()).hexdigest())
                    with Image.open(path) as src:
                        assert src.mode == "RGB"
                        return np.asarray(src)

                bg, black, white = [read(k) for k in ("background", "black", "white")]
                delta = white.astype(np.int16) - black
                assert delta.min() >= -1
                # Keep the sum of three 8-bit matte differences, without rounding the coverage.
                images.append((bg, delta.sum(2).clip(0, 765)))
            assert images[0][0].shape == images[1][0].shape
            h, w = images[0][0].shape[:2]
            records = []
            for label in frame["labels"]:
                x, y, width, height = label["rect"]
                assert x + width <= w and y + height <= h
                crop = np.s_[y : y + height, x : x + width]
                masks = np.stack([m[crop] for _, m in images], axis=-1)
                j, i = np.nonzero(masks.max(axis=-1) >= 192)
                # Mask pair followed by the RGB pair at exactly the same screen location.
                ink = np.zeros((len(j), 10), "u1")
                ink[:, :4] = masks[j, i].astype("<u2").view("u1")
                for a, (bg, _) in enumerate(images):
                    ink[:, 4 + a * 3 : 7 + a * 3] = bg[crop][j, i]
                audit = [s[name][label["name"]] for s in independent]
                records.append(
                    dict(
                        **label, check=audit, samples=b64encode(ink.tobytes()).decode()
                    )
                )
            result[name] = dict(size=[w, h], hashes=hashes, labels=records)
    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / "contrast.json.gz").write_bytes(
        gzip.compress(json.dumps(result, separators=(",", ":")).encode(), mtime=0)
    )


def channel(c):
    v = c / 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


VALUE = [channel(c) for c in range(256)]


def y(r, g, b):
    return 0.05 + 0.2126 * VALUE[r] + 0.7152 * VALUE[g] + 0.0722 * VALUE[b]


def verify(path):
    data = json.loads(gzip.decompress(path.read_bytes()))
    assert list(data.keys()) == [f"{view}-{w}" for w in SIZES for view in VIEWS]
    rows = []
    variants = ("quarter", "half", "three-quarters", "shared")
    counts = Counter()
    for frame, d in data.items():
        view, width = frame.split("-")
        assert d["size"][0] == int(width)
        assert len(d["hashes"]) == 6 and all(len(h) == 64 for h in d["hashes"])
        assert len(set(label["name"] for label in d["labels"])) == len(d["labels"])
        for label in d["labels"]:
            fg = y(*bytes.fromhex(label["ink"][1:]))
            target = label["target"]
            assert target in (3, 4.5)
            lows = [[22.0, 22.0] for _ in variants]
            pixels, below = [0, 0], [0, 0]
            for a, b, r, g, v, rr, gg, vv in struct.iter_unpack(
                "<HH6B", b64decode(label["samples"], validate=True)
            ):
                assert max(a, b) >= 192 and max(a, b) <= 765
                for which, m, bg in ((0, a, y(r, g, v)), (1, b, y(rr, gg, vv))):
                    ratio = fg / bg if fg >= bg else bg / fg
                    if b >= 192:
                        lows[3][which] = min(lows[3][which], ratio)
                    if m < 192:
                        continue
                    pixels[which] += 1
                    below[which] += int(ratio < target)
                    lows[0][which] = min(lows[0][which], ratio)
                    if m >= 383:
                        lows[1][which] = min(lows[1][which], ratio)
                    if m >= 574:
                        lows[2][which] = min(lows[2][which], ratio)
            for which, ref in enumerate(label["check"]):
                assert pixels[which] == ref["pixels"] and pixels[which] > 0
                assert below[which] == ref["below"]
                assert abs(lows[0][which] - ref["minimum"]) < 1e-5
                for mode, a in zip(variants, lows):
                    counts[mode, which, "empty"] += int(a[which] > 21.000001)
                    counts[mode, which, "bad"] += int(a[which] < target)
                counts[view, which] += int(lows[0][which] < target)
                counts["samples", which] += pixels[which]
            counts[view] += 1
            rows.append((frame, label["name"], lows[0], target))
    print(
        "Frames",
        len(data),
        "labels",
        len(rows),
        "samples",
        counts["samples", 0],
        counts["samples", 1],
    )
    for mode in variants:
        print(
            mode,
            "flagged",
            counts[mode, 0, "bad"],
            counts[mode, 1, "bad"],
            "empty",
            counts[mode, 0, "empty"],
            counts[mode, 1, "empty"],
        )
    for view in VIEWS:
        print(view, counts[view], counts[view, 0], counts[view, 1])
    return rows


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--capture",
        action="store_true",
        help="Start a local server first, or supply LAB_URL",
    )
    p.add_argument(
        "--sample", action="store_true", help="Use pre-existing local captures"
    )
    p.add_argument(
        "--local", action="store_true", help="Replay your own sampled pixels"
    )
    args = p.parse_args()
    if args.capture:
        for flags in ([], ["--bare"], ["--wide"], ["--wide", "--bare"]):
            subprocess.run(
                ["node", str(HERE / "chrome.mjs"), "--samples", *flags],
                cwd=ROOT,
                check=True,
            )
    if args.sample or args.capture:
        collect()
    local = args.local or args.sample or args.capture
    result = verify((WORK if local else HERE) / "contrast.json.gz")
    if not local:
        assert len(result) == 661
        assert sum(a < t for _, _, (a, b), t in result) == 342
        assert all(b >= t for _, _, (a, b), t in result)
