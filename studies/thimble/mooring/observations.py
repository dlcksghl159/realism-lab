"""Read the small frozen inputs. World points are in the room frame, in mm."""

import csv
import gzip
from pathlib import Path
import struct
import zlib

HERE = Path(__file__).resolve().parent
CORE = ("origin", "joint", "near", "far")
MARKS = CORE + ("head", "tip", "nearToward", "farToward", "nearBack", "farBack")
TRIALS = ("clean", "leak", "reset", "pulse", "needle")
PATHS = TRIALS + ("carrier", "hidden", "copy", "pin", "depth", "ramp", "flat")


def table(filename):
    reader = gzip.open if filename.endswith(".gz") else open
    with reader(HERE / filename, "rt", encoding="utf-8", newline="") as f:
        yield from csv.DictReader(f, delimiter="\t")


def points(row, names):
    return {k: tuple(float(row[k + a]) for a in "XYZ") for k in names}


def keys():
    out = {"Run": {}, "Rest": {}}
    for r in table("keys.tsv"):
        quarter = -1 if r["quarter"] == "pre" else int(r["quarter"])
        poses = out[r["action"]]
        assert quarter not in poses
        poses[quarter] = points(r, MARKS)
    assert all(set(poses) == set(range(-1, 97)) for poses in out.values())
    return out


def traces():
    paths = {k: [] for k in PATHS}
    for r in table("trace.tsv.gz"):
        path = paths[r["path"]]
        assert int(r["sample"]) == len(path)
        row = points(r, CORE)
        for name in ("body", "plan"):
            row[name] = (float(r[name + "X"]), float(r[name + "Y"]), 0)
        for name in ("pan", "panY", "table", "tilt"):
            row[name] = float(r[name])
        path.append(row)
    assert all(len(p) == 481 for p in paths.values())
    return paths


def pictures(action):
    """Unpack our single-block, filter-zero PNG. Return 24 straight RGBA8 drawings."""
    source = (HERE / (action + ".png")).read_bytes()
    assert source.startswith(b"\x89PNG\r\n\x1a\n")
    blocks = {}
    offset = 8
    for name in (b"IHDR", b"sRGB", b"IDAT", b"IEND"):
        size, tag = struct.unpack_from(">I4s", source, offset)
        assert tag == name
        end = offset + 8 + size
        blocks[name] = source[offset + 8 : end]
        assert zlib.crc32(source[offset + 4 : end]) == int.from_bytes(source[end : end + 4], "big")
        offset = end + 4
    assert offset == len(source)
    assert struct.unpack(">IIBBBBB", blocks[b"IHDR"]) == (1152, 48, 8, 6, 0, 0, 0)
    assert blocks[b"sRGB"] == b"\0"
    data = zlib.decompress(blocks[b"IDAT"])
    stride = 1152 * 4 + 1
    assert len(data) == 48 * stride and not any(data[::stride])
    for i in range(24):
        start = 192 * i + 1
        yield b"".join(data[j : j + 192] for j in range(start, len(data), stride))
