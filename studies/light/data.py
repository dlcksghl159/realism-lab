"""Inventory and integrity checks for the MIT Multi-Illumination HDR test archive."""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SNAPSHOT = HERE / "snapshot"
CACHE = ROOT / ".local" / "illumination"
OUT = CACHE / "run"
RAW = CACHE / "multi_illumination_test_mip2_exr.zip"
URL = "https://data.csail.mit.edu/multilum/" + RAW.name
SHA256 = "4f18da0e1655460fd5ffd771e211f6fdfee76cefe7644a6ff2b6352a01714176"
SIZE = 1648079881
DIRECT = (2, 3, 19, 20, 21, 22, 24)
DIRECTIONS = tuple(range(25))
BOUNCE = tuple(i for i in DIRECTIONS if i not in DIRECT)
VIEWS = {
    "dining": (1, 2),
    "kitchen": (2, 4, 5, 6, 7, 8, 9, 12, 14, 17, 18),
    "living": (2, 4),
    "lobby": (1, 2, 3, 4, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20),
}
ROOMS = dict(sorted((f"everett_{room}{i}", room) for room, ids in VIEWS.items() for i in ids))
KINDS = ("scene", "gray", "chrome")
NAMES = ("nearest", "blend", "mean", "uniform", "gray", "chrome")
METRICS = ("log", "linear", "bright")


def member(view, i, kind):
    return f"{view}/dir_{i}_mip2.exr" if kind == "scene" else f"{view}/probes/dir_{i}_{kind}256.exr"


def library(target):
    return [k for k in BOUNCE if k != target]


def sha(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(2**20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify(path=RAW):
    if path.stat().st_size != SIZE or sha(path) != SHA256:
        raise ValueError("Unexpected archive size or SHA-256")
    with zipfile.ZipFile(path) as z:
        if len(z.namelist()) != len(set(z.namelist())):
            raise ValueError("Duplicate archive member")
        if set(n for n in z.namelist() if n.endswith(".exr")) != {
            member(s, d, k) for s in ROOMS for d in DIRECTIONS for k in KINDS
        }:
            raise ValueError("Scene or probe inventory changed")
        for scene, room in ROOMS.items():
            meta = json.loads(z.read(scene + "/meta.json"))
            assert meta["name"] == scene and meta["room_type"] == room
            assert all(meta[k]["bounding_box"]["y"] / 4 > 576 for k in KINDS[1:])
            assert sorted(ch["direction_id"] for ch in meta["directions"]) == [-1, *DIRECTIONS]
    print("Verified", len(ROOMS), "views, 750 scene photographs and 1,500 probe crops", flush=True)


def download():
    CACHE.mkdir(exist_ok=True, parents=True)
    if RAW.exists():
        return verify()
    tmp = RAW.with_suffix(".partial")
    if tmp.exists():
        raise FileExistsError("Review the existing partial download first")
    req = urllib.request.Request(URL, headers={"User-Agent": "Realism-Lab/0.5 (reproduction)"})
    with urllib.request.urlopen(req, timeout=120) as r, tmp.open("xb") as f:
        shutil.copyfileobj(r, f, length=2**20)
    verify(tmp)
    tmp.rename(RAW)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    g = p.add_mutually_exclusive_group()
    g.add_argument("--check", action="store_true")
    g.add_argument("--download", action="store_true")
    a = p.parse_args()
    if a.check:
        verify()
    elif a.download:
        download()
    else:
        print(URL, SIZE, "bytes, SHA-256", SHA256)
