"""Package or independently remeasure the two optional original-pixel downloads."""

import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import tempfile
from zipfile import ZipFile, ZipInfo

import displays
import highlights
from angles import OUT
from freeze import ROOT

STUDIES = {
    "glint": (highlights, "glint-frames.zip"),
    "test": (displays, "light-frames.zip"),
}
CREDIT = """Realism Lab / Morning Shift
Original rendered frames and measurement notes, CC BY 4.0.
https://creativecommons.org/licenses/by/4.0/
Machine, room and food arrangements by Realism Lab. External CC0 models and textures,
font licenses and build information are listed in the source repository.
https://github.com/dlcksghl159/realism-lab/blob/main/ATTRIBUTION.md

PNG files match the recorded inputs byte for byte. RGB scores ignore fully opaque alpha.
Cycles frames retain their acquisition data. Motion crops include a border in Cycles only.
See the protocol and scripts in studies/play in the source repository.
"""


def manifest(study):
    module, _ = STUDIES[study]
    module.replay()
    payload = module.TARGET.read_bytes()
    data = json.loads(payload)
    meta = data["acquisition"]
    files = {"cycles/" + name: sha for name, sha in meta["references"].items()}
    for row in meta["rows"]:
        key = f"webgl/{row['method']}-{row['n']}/{row['id']}.png"
        files[key] = row["sha256"]
    if len(files) != {"glint": 441, "test": 215}[study]:
        raise ValueError("Incomplete index")
    if not all(
        re.fullmatch(r"(?:cycles|webgl/[a-z]+-(?:0|16))/[a-z0-9-]+\.png", s)
        for s in files
    ):
        raise ValueError("Unexpected path in index")
    return (
        data,
        files,
        {
            "measurements.json": payload.replace(b"\r\n", b"\n"),
            "README.txt": CREDIT.encode(),
        },
    )


def validated(name, body, files):
    if len(body) > 4700000 or sha256(body).hexdigest() != files[name]:
        raise ValueError(name)
    return body


def pack(study, path):
    _, files, docs = manifest(study)
    path.parent.mkdir(exist_ok=True, parents=True)
    with ZipFile(path, "w") as z:
        for name in sorted([*files, *docs]):
            body = (
                docs[name]
                if name in docs
                else validated(name, (OUT / study / name).read_bytes(), files)
            )
            entry = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, body)
    print("Packed", path.name, len(files), path.stat().st_size, flush=True)


def compare(left, right):
    if isinstance(left, float) and isinstance(right, float):
        if math.isclose(left, right, rel_tol=0.0, abs_tol=1e-9):
            return
    if (
        isinstance(left, dict)
        and isinstance(right, dict)
        and left.keys() == right.keys()
    ):
        for k in left:
            compare(left[k], right[k])
        return
    if isinstance(left, list) and isinstance(right, list) and len(left) == len(right):
        for a, b in zip(left, right):
            compare(a, b)
        return
    if type(left) is not type(right) or left != right:
        raise ValueError("Measurements changed")


def inspect(study, path, measure):
    module, _ = STUDIES[study]
    data, files, docs = manifest(study)
    check = sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1048576), b""):
            check.update(block)
    with ZipFile(path) as z, tempfile.TemporaryDirectory() as working:
        if sorted(z.namelist()) != sorted([*files, *docs]):
            raise ValueError("Archive contents differ")
        for name, body in docs.items():
            if z.getinfo(name).file_size != len(body) or z.read(name) != body:
                raise ValueError(name)
        for name in files:
            if z.getinfo(name).file_size > 4700000:
                raise ValueError(name)
            raw = validated(name, z.read(name), files)
            if measure:
                dst = Path(working) / name
                dst.parent.mkdir(exist_ok=True, parents=True)
                dst.write_bytes(raw)
        if measure:
            new = module.capture(Path(working), data["acquisition"])
            new["result"] = module.summarize(new)
            compare(data, new)
    print(
        path.name, "Rescored" if measure else "Verified", len(files), check.hexdigest()
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("study", choices=list(STUDIES))
    p.add_argument("--file", type=Path)
    p.add_argument("--pack", action="store_true")
    p.add_argument(
        "--measure",
        action="store_true",
        help="Read all PNGs and recompute every metric in a temporary directory",
    )
    a = p.parse_args()
    dest = a.file or ROOT / "dist" / STUDIES[a.study][1]
    if a.pack:
        pack(a.study, dest)
    inspect(a.study, dest, a.measure)
