"""Verify or unpack the exact geometry used by the triangle experiments."""

from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZipInfo, BadZipFile
import argparse, json

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local/bar-play"
ARCHIVE = ROOT / "dist/bar-geometry.zip"
MANIFEST = ROOT / "studies/play/snapshot/source-lock.json"
ENTRIES = [
    "source.bin",
    "source.json",
    "type.json",
    "transform.npy",
    "milk.npy",
    "materials.json",
]
NOTICE = b"""Realism Lab / Morning Shift
Editable triangle study inputs. Original arrangement, models and test files by
Realism Lab contributors, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
https://github.com/dlcksghl159/realism-lab
Derived from the original cafe build including CC0 objects by Poly Haven
contributors and geometry from Barlow Condensed (SIL OFL). Credits and input hashes:
https://github.com/dlcksghl159/realism-lab/blob/main/ATTRIBUTION.md
https://github.com/dlcksghl159/realism-lab/blob/main/studies/assets.lock.json
https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/geometry.md
Use studies/play/source_cache.py to extract in a fresh checkout.
"""


def digest(b):
    return dict(bytes=len(b), sha256=sha256(b).hexdigest())


def pack():
    ARCHIVE.parent.mkdir(exist_ok=True)
    files = {}
    with ZipFile(ARCHIVE, "w") as z:
        for name in [*ENTRIES, "CREDITS.txt"]:
            b = NOTICE if name == "CREDITS.txt" else (CACHE / name).read_bytes()
            files[name] = digest(b)
            record = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            record.create_system = 3
            record.external_attr = 0o100644 << 16
            z.writestr(record, b, compress_type=8, compresslevel=9)
    lock = dict(files=files, archive=digest(ARCHIVE.read_bytes()))
    MANIFEST.write_bytes((json.dumps(lock, indent=2) + "\n").encode())


def contents(file):
    lock = json.loads(MANIFEST.read_bytes())
    if (
        file.stat().st_size != lock["archive"]["bytes"]
        or digest(file.read_bytes()) != lock["archive"]
    ):
        raise ValueError("Archive differs from the recorded download")
    with ZipFile(file) as z:
        if z.namelist() != [*ENTRIES, "CREDITS.txt"]:
            raise ValueError("Archive layout changed")
        result = {k: z.read(k) for k in z.namelist()}
        if {k: digest(body) for k, body in result.items()} != lock["files"]:
            raise ValueError("A source file has changed")
    return {key: result[key] for key in ENTRIES}


def unpack(files):
    CACHE.mkdir(exist_ok=True, parents=True)
    for key, body in files.items():
        path = CACHE / key
        if (
            path.is_symlink()
            or not path.resolve().is_relative_to(ROOT)
            or (path.exists() and path.read_bytes() != body)
        ):
            raise ValueError(
                f"Existing or unexpected destination for {key}. Use a new checkout."
            )
    for key, body in files.items():
        path = CACHE / key
        if not path.exists():
            with path.open("xb") as dest:
                dest.write(body)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group()
    mode.add_argument(
        "--pack",
        action="store_true",
        help="Maintainers only. Rewrite the archive and expected hashes",
    )
    mode.add_argument(
        "--extract",
        action="store_true",
        help="Populate an empty cache without replacing files",
    )
    p.add_argument(
        "--file", type=Path, default=ARCHIVE, help="Downloaded bar-geometry.zip"
    )
    args = p.parse_args()
    try:
        if args.pack:
            if args.file != ARCHIVE:
                raise ValueError("Pack uses the default path")
            pack()
        data = contents(args.file)
        if args.extract:
            unpack(data)
        print("Verified", len(data), "geometry inputs", digest(args.file.read_bytes()))
    except (OSError, BadZipFile, ValueError) as e:
        p.error(str(e))


if __name__ == "__main__":
    main()
