"""Build the self-contained Godot source project from an explicit file list."""

from argparse import ArgumentParser
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
STUDY = ROOT / "studies/reed/transfer"
WORDS = ROOT / "web/reed/words"
FONTS = ROOT / "docs/fonts"
ART = ROOT / "docs/reed"
BOOK = "Reedlight/"
ARCHIVE = "reedlight-godot.zip"
PIN = {
    "kingfisher.glb": "8879352c8ec9c05212554aa78d818f52b2321fdceba519dac09ac17455dd6410",
    "stills/bank.webp": "2adda06ac805e1330355f07ce871688dff5c7f6b15ac9ca4abe3380b7fd1455a",
}


def editions():
    def read(name):
        return json.loads((WORDS / f"{name}.json").read_text(encoding="utf8"))

    def pick(source, names):
        return {k: source[k] for k in names.split()}

    takes, viewer, labels = read("transfer"), read("view"), read("desk")
    if not list(takes) == list(viewer) == list(labels):
        raise ValueError("Check the language order")
    result = {}
    for tag in takes:
        words = {
            **pick(read(tag), "name language compare"),
            **pick(takes[tag], "clock light tuck native both mark"),
            **pick(viewer[tag], "run pause prev next closer farther"),
            **{k: v for k, v in labels[tag].items() if k != "zip"},
        }
        if any(not isinstance(v, str) or not v.strip() for v in words.values()):
            raise ValueError(f"Empty UI label in {tag}")
        if result and words.keys() != result["en"].keys():
            raise ValueError(f"Missing label in {tag}")
        result[tag] = words
    return (json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode()


def inputs():
    # Scripts are text sources. Exclude generated editor caches, user preferences
    # and local study outputs, including any files added to the source tree.
    files = {
        "LICENSE": ROOT / "LICENSE",
        "morph_clip.gd": ROOT / "skills/realism-lab/scripts/morph_clip.gd",
        "driver.gd": STUDY / "player/driver.gd",
        "light.gd": STUDY / "player/light.gd",
        "data/crest.svg": ART / "crest.svg",
    }
    for name in ("project.godot", "start.tscn", "bench.gd", "pair.gd", "README.md"):
        files[name] = STUDY / "desk" / name
    for name in (
        "instrument.woff2",
        "instrument-license.txt",
        "lab-book.woff2",
        "fraunces-license.txt",
        "reed-license.txt",
        "reed-jp-text.woff2",
        "reed-kr-text.woff2",
        "reed-sc-text.woff2",
        "reed-tc-text.woff2",
    ):
        files[f"data/{name}"] = FONTS / name
    for rel, digest in PIN.items():
        source = ART / rel
        if sha256(source.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Review this asset before packaging it: {source.name}")
        files[f"data/{source.name}"] = source
    if any(
        f.is_symlink() or not f.resolve().is_relative_to(ROOT) for f in files.values()
    ):
        raise ValueError("Only include regular files in this repository")
    contents = {}
    for name, file in files.items():
        raw = file.read_bytes()
        if file.suffix not in {".glb", ".webp", ".woff2"}:
            raw = raw.replace(b"\r\n", b"\n")
        contents[name] = raw
    contents["data/.gdignore"] = b""
    contents["data/words.json"] = editions()
    return contents


def build():
    data = inputs()
    stream = BytesIO()
    with ZipFile(stream, "w") as archive:
        for name, raw in sorted(data.items()):
            entry = ZipInfo(BOOK + name, (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, raw, ZIP_DEFLATED, compresslevel=9)
    with ZipFile(stream) as archive:
        if archive.namelist() != [BOOK + n for n in sorted(data)]:
            raise ValueError("Unexpected archive members")
        if not all(archive.read(BOOK + k) == raw for k, raw in data.items()):
            raise ValueError("Failed the archive round trip")
    return stream.getvalue()


def package(out):
    out.mkdir(parents=True, exist_ok=True)
    data = build()
    digest = sha256(data).hexdigest()
    (out / ARCHIVE).write_bytes(data)
    (out / (ARCHIVE + ".sha256")).write_bytes(f"{digest}  {ARCHIVE}\n".encode())
    return digest


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "dist")
    print(package(parser.parse_args().out), ARCHIVE)
