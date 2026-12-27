"""Share the unfiltered depot bakes. A reader never extracts an archive."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / ".local/route"
INDEX = HERE / "samples.json"
OUTPUT = ROOT / "dist/depot-samples.zip"
LOCK = json.loads((HERE / "filter-lock.json").read_bytes())
STEMS = ["geometry", "standard"] + [
    f"trial-{light}-{n}" for light in LOCK["trials"] for n in (128, 512)
]
NAMES = [f"{s}.{ext}" for s in STEMS for ext in ("json", "bin")]
NOTICE = b"""Last Dispatch | Realism Lab contributors
https://github.com/dlcksghl159/realism-lab/tree/v0.7.0/studies/route

Original geometry and measurement compilation under CC BY 4.0.
https://creativecommons.org/licenses/by/4.0/
Individual facts remain available on their own terms.
Sun and sky are relative linear units. Raw samples precede denoising.
See lighting.md for file layout, material credits and reproduction.
Check the samples.json manifest before reading the buffers.
"""


def fingerprint(b):
    return {"bytes": len(b), "sha256": sha256(b).hexdigest()}


def inputs():
    return dict(
        {"README.txt": NOTICE}, **{name: (WORK / name).read_bytes() for name in NAMES}
    )


def index(items):
    return {key: fingerprint(data) for key, data in items.items()}


def build():
    data = inputs()
    manifest = index(data)
    for name in ("geometry.bin", "geometry.json"):
        assert manifest[name]["sha256"] == LOCK["sha256"][name]
    if INDEX.exists():
        if manifest != json.loads(INDEX.read_bytes()):
            raise ValueError("Local source differs from the committed sample set")
    else:
        with INDEX.open("x", encoding="utf8", newline="\n") as file:
            file.write(json.dumps(manifest, indent=2) + "\n")
    OUTPUT.parent.mkdir(exist_ok=True)
    with ZipFile(OUTPUT, "w") as target:
        for name, content in data.items():
            entry = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            target.writestr(entry, content, ZIP_DEFLATED, compresslevel=6)
    print(OUTPUT.name, fingerprint(OUTPUT.read_bytes()))


def read(path):
    wanted = json.loads(INDEX.read_bytes())
    if set(wanted) != {"README.txt", *NAMES}:
        raise ValueError("Unexpected manifest")
    if path is None:
        data = inputs()
    else:
        if path.stat().st_size > 90_000_000:
            raise ValueError("Oversized input")
        with ZipFile(path) as z:
            if len(z.infolist()) != len(wanted) or set(z.namelist()) != wanted.keys():
                raise ValueError("Unexpected sample list")
            data = {}
            for name, spec in wanted.items():
                if z.getinfo(name).file_size != spec["bytes"]:
                    raise ValueError(name)
                data[name] = z.read(name)
    if index(data) != wanted:
        raise ValueError("Sample digest mismatch")
    return data


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    group = cli.add_mutually_exclusive_group()
    group.add_argument(
        "--build", action="store_true", help="Package the local research data"
    )
    group.add_argument(
        "--file", type=Path, help="Verify this ZIP instead of local buffers"
    )
    args = cli.parse_args()
    if args.build:
        build()
    checked = read(OUTPUT if args.build else args.file)
    print(len(checked), "verified entries,", sum(map(len, checked.values())), "bytes")
