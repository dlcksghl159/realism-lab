"""Transcode matched Blender captures into compressed web figures and write control records."""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from controls import verify, IMAGE_KEYS

GROUPS = {
    "desk": ("mapped", "no-normal", "flat", "no-metal", "no-rough", "srgb-data"),
    "grove": ("raw", "opaque", "thin", "excess"),
    "street": ("dry", "uniform", "damp", "pools", "ripples"),
}


def ffmpeg(*a):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", *map(str, a)], check=True
    )


def digest(src):
    return hashlib.sha256(src.read_bytes()).hexdigest()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--in-dir", type=Path, default=ROOT / ".local" / "renders")
    p.add_argument("--out-dir", type=Path, default=ROOT / "docs" / "media")
    args = p.parse_args()
    src, dst = args.in_dir, args.out_dir
    dst.mkdir(exist_ok=True, parents=True)
    result = {}
    for scene, names in GROUPS.items():
        first = src / f"{scene}-{names[0]}.json"
        controls = json.loads(first.read_bytes())
        del controls["mode"]
        size = controls["width"], controls["height"]
        rec = dict(controls=controls, files={})
        for name in names:
            key = f"{scene}-{name}"
            path = src / (key + ".png")
            with path.open("rb") as f:
                header = f.read(24)
            if (
                header[:8] != b"\x89PNG\r\n\x1a\n"
                or tuple(int.from_bytes(header[i : i + 4], "big") for i in (16, 20)) != size
            ):
                raise ValueError(f"Invalid or mismatched source image for {key}")
            verify([first, src / (key + ".json")], IMAGE_KEYS, size=size)
            out = dst / (key + ".webp")
            ffmpeg(
                "-i",
                path,
                "-frames:v",
                "1",
                "-c:v",
                "libwebp",
                "-quality",
                "91",
                "-compression_level",
                "5",
                out,
            )
            ffmpeg(
                "-i",
                path,
                "-vf",
                "scale=960:540:flags=lanczos",
                "-frames:v",
                "1",
                "-c:v",
                "libwebp",
                "-quality",
                "86",
                "-compression_level",
                "5",
                dst / (key + "-sm.webp"),
            )
            rec["files"][key] = {
                "original_png_sha256": digest(path),
                "display_webp_sha256": digest(out),
            }
            print(key, out.stat().st_size, flush=True)
        result[scene] = rec
    (dst / "captures.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf8")
    ffmpeg(
        "-i",
        src / "desk-no-normal.png",
        "-i",
        src / "desk-mapped.png",
        "-filter_complex",
        "[0:v]crop=840:700:800:160,scale=600:500[left];[1:v]crop=840:700:800:160,scale=600:500[right];[left][right]hstack",
        "-frames:v",
        "1",
        "-q:v",
        "2",
        dst / "leather-pair.jpg",
    )


if __name__ == "__main__":
    main()
