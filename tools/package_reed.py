"""Stage only the named Reedlight downloads, optionally including a reviewed studio."""

import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs" / "reed"


def captions():
    names = json.loads((ROOT / "web/reed/editions.json").read_text(encoding="utf8"))
    files = {}
    for tag in names:
        suffix = "" if tag == "en" else "." + tag
        name = f"reedlight{suffix}.vtt"
        raw = (SITE / name).read_bytes()
        if not raw.startswith(b"WEBVTT\n") or raw.count(b" --> ") != 10:
            raise ValueError(f"Check {name}")
        files[name] = raw
    if set(files) != {f.name for f in SITE.glob("reedlight*.vtt")}:
        raise ValueError("Caption list differs from the film editions")
    buf = BytesIO()
    with ZipFile(buf, "w") as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, ZIP_DEFLATED, compresslevel=9)
    with ZipFile(buf) as archive:
        if {n: archive.read(n) for n in archive.namelist()} != files:
            raise ValueError("Incorrect caption archive")
    return buf.getvalue()


def package(dest, scene=None):
    dest.mkdir(parents=True, exist_ok=True)
    sources = {
        name: SITE / name
        for name in [
            "reedlight.mp4",
            "return.mp4",
            "flight-clock.mp4",
            "flight-light.mp4",
            "desk.mp4",
            "desk.ko.mp4",
            "kingfisher.glb",
        ]
    }
    sources["stick-check.html"] = ROOT / "docs/look/index.html"
    sources["hud-check.html"] = ROOT / "docs/hud/index.html"
    titles = json.loads((ROOT / "studies/hud/titles.json").read_text(encoding="utf8"))
    editions = json.loads((ROOT / "web/reed/editions.json").read_text(encoding="utf8"))
    if set(titles) != set(editions):
        raise ValueError("HUD Check movies and Reedlight languages differ")
    for tag in editions:
        suffix = "" if tag == "en" else "." + tag
        name = f"hud{suffix}.mp4"
        sources[name] = ROOT / "docs/hud" / name
    if scene is not None:
        if scene.name != "Reedlight.blend" or not scene.is_file():
            raise ValueError(
                "Supply the packed Reedlight.blend from the presentation step"
            )
        sources[scene.name] = scene
    items = {name: file.read_bytes() for name, file in sources.items()}
    items["reedlight-captions.zip"] = captions()
    digests = {}
    for name, data in items.items():
        target = dest / name
        if name in sources and target.resolve() == sources[name].resolve():
            raise ValueError("Do not overwrite the input files")
        digest = hashlib.sha256(data).hexdigest()
        target.write_bytes(data)
        (dest / (name + ".sha256")).write_bytes(f"{digest}  {name}\n".encode())
        if target.read_bytes() != data:
            raise ValueError(f"Could not verify {name}")
        digests[name] = digest
    return digests


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--studio", type=Path, help="Packed, reviewed Blender file")
    args = parser.parse_args()
    for key, value in package(ROOT / "dist", args.studio).items():
        print(value, key)
