"""Public media inventory. Standard-library replay with optional image and film decoding."""

import argparse
import hashlib
from itertools import product
import json

from data import ROOT, SNAPSHOT

MEDIA = ROOT / "docs" / "media" / "light"
MOVIE = "morning-shift.mp4"
PAGES = (
    "cache",
    "crema",
    "gauge",
    "offsets",
    "photographs",
    "transport",
    "window",
    "bounce",
    "sun",
    "advect",
    "mount",
    "edit",
)
WIDE = (1152, 648)


def expected():
    shapes = {MOVIE: (1920, 1080), "light.jpg": (1200, 675), "flow.jpg": (1200, 675)}
    shapes["cover.webp"] = (1216, 684)
    shapes["dial.webp"] = (960, 540)
    shapes.update({k + ".json": None for k in PAGES})
    for i in (20, 40, 41, 42, 43, 44, 48, 49, 50, 81):
        shapes[f"edit/{i}.png"] = (1600, 800)
    for k, state in product(("steam", "bottle", "side"), ("loose", "seated")):
        shapes[f"mount/{k}-{state}.webp"] = WIDE
    for i in (20, 49, 81):
        shapes[f"sun/{i}.png"] = (1280, 900)
        shapes[f"sun/{i}-split.png"] = (960, 540)
    for view, light, tail in product(
        ("left", "center", "right"), ("broad", "small", "grazing"), ("", "-a", "-b")
    ):
        shapes[f"dial/{view}-{light}{tail}.png"] = (2128, 304)
    for retention, tag, stage in product(
        ("keep", "new"), ("plain", "tag"), ("bands", "restored", "transport")
    ):
        shapes[f"aba/{retention}-{tag}-{stage}.webp"] = (768, 432)
    for key in ("trace", "bilinear", "limited", "bfecc", "inverse"):
        shapes[f"crema/{key}.png"] = (1536, 864)
    shapes["crema/crop.png"] = (660, 1390)
    for key in ("clay", "morning", "bands", "pinhole", "transport"):
        shapes[f"reveal/{key}.webp"] = (1536, 864)
    for kind in ("sharp", "broad"):
        for i in range(43):
            path = f"window/{kind}/{i:02}"
            if i < 25:
                shapes[path + ".webp"] = WIDE
                for meter in ("gray", "chrome"):
                    shapes[path + "-meter-" + meter + ".webp"] = (192, 192)
            else:
                shapes[path + "-target.webp"] = WIDE
            if 16 <= i < 25:
                for meter in ("gray", "chrome", "blend"):
                    shapes[path + "-" + meter + ".webp"] = WIDE
            if i >= 16:
                for method in ("angle", "update", "cheap", "direct", "fixed", "full"):
                    shapes[path + "-" + method + ".webp"] = WIDE
    return shapes


def check(path, size, decode):
    b = path.read_bytes()
    assert 0 < len(b) < 23_000_000, path.name
    if path.name == MOVIE:
        assert b[4:8] == b"ftyp" and 4 < b.index(b"moov") < b.index(b"mdat")
        if decode:
            from movie_check import frames

            assert sum(1 for _ in frames(path)) == 630
    elif size is None:
        assert path.suffix == ".json" and json.loads(b)
    else:
        if path.suffix == ".webp":
            assert (
                b[:4] == b"RIFF"
                and b[8:12] == b"WEBP"
                and int.from_bytes(b[4:8], "little") + 8 == len(b)
            )
        elif path.suffix == ".png":
            assert b.startswith(b"\x89PNG\r\n\x1a\n") and b.endswith(
                b"IEND\xaeB\x60\x82"
            )
            assert (
                int.from_bytes(b[16:20], "big"),
                int.from_bytes(b[20:24], "big"),
            ) == size
        else:
            assert (
                path.suffix == ".jpg"
                and b.startswith(b"\xff\xd8")
                and b.endswith(b"\xff\xd9")
            )
        if decode:
            from PIL import Image

            with Image.open(path) as image:
                assert image.size == size, path
                if path.name == "cover.webp":
                    assert image.n_frames == 87 and image.info["loop"] == 1
                    for i in range(image.n_frames):
                        image.seek(i)
                        image.load()
                        assert image.mode in {"RGB", "RGBA"}
                        if image.mode == "RGBA":
                            assert image.getchannel("A").getextrema() == (255, 255)
                else:
                    assert image.mode == "RGB" and getattr(image, "n_frames", 1) == 1, (
                        path
                    )
                    image.load()
    return dict(bytes=len(b), sha256=hashlib.sha256(b).hexdigest())


def main(write=False, decode=False):
    sizes = expected()
    actual = {p.relative_to(MEDIA).as_posix() for p in MEDIA.rglob("*") if p.is_file()}
    assert set(sizes) == actual, sorted(set(sizes) ^ actual)[:20]
    result = {k: check(MEDIA / k, size, decode) for k, size in sorted(sizes.items())}
    path = SNAPSHOT / "media.json"
    if write:
        path.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    assert json.loads(path.read_bytes()) == result
    print(len(result), "files", sum(d["bytes"] for d in result.values()), "bytes")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    p.add_argument("--decode", action="store_true")
    args = p.parse_args()
    main(args.write, args.decode)
