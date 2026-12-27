"""Recover the support curve and audit paired Cycles metadata, independently of Blender."""

import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
import sys

from roll import Track
from grid import ROOT, SNAPSHOT


def points():
    sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
    from mesh_read import load

    folder = ROOT / ".local" / "assets" / "old_tyre"
    record = json.loads((ROOT / "studies" / "assets.lock.json").read_bytes())["garage"]["old_tyre"]
    for f in record["files"]:
        if f["path"].endswith((".gltf", ".bin")):
            assert hashlib.sha256((folder / f["path"]).read_bytes()).hexdigest() == f["sha256"]
    _, parts = load(folder / "model.gltf")
    return [(float(x), float(y)) for part in parts for x, y, _ in part.points]


def sequence(profile):
    curve = Track(profile)
    frames = []
    for i in range(91):
        a = math.pi * (i / 90 - 0.5)
        x = curve.travel(a)
        u, h = curve.contact(a)
        _, b = curve.contact(a, True)
        # Independently check against all available positions and the integral derivative.
        assert abs(h - max(px * math.sin(a) - py * math.cos(a) for px, py in profile)) < 1e-12
        derivative = (curve.travel(a + 1e-6) - curve.travel(a - 1e-6)) / 2e-6
        assert abs(derivative - h) < 1e-7 and min(b, curve.radius) >= h - 1e-10
        frames.append(dict(roll=a, center_x=x, touch_x=x + u, exact=h, box=b, radius=curve.radius))
    return dict(asset="old_tyre", plane="glTF XY, m", fps=30, outline=curve.vertices, frames=frames)


def verify_frames(frames, root):
    import zlib

    keys = ("eye", "target", "focus", "width", "samples")
    counts = 0
    for shot in ("track", "contact"):
        for i, expected in enumerate(frames):
            camera = None
            for mode in ("mesh", "box"):
                stem = root / shot / mode / f"{i:03d}"
                actual = json.loads(stem.with_suffix(".json").read_bytes())
                assert (actual["frame"], actual["shot"], actual["mode"]) == (i, shot, mode)
                height = expected["exact" if mode == "mesh" else "box"]
                for k, v in {
                    **expected,
                    "height": height,
                    "gap": height - expected["exact"],
                }.items():
                    # A tie along an edge can select either endpoint.
                    if k == "touch_x":
                        continue
                    assert abs(actual[k] - v) < 2e-7, (stem, k, actual[k], v)
                now = [actual[k] for k in keys]
                assert camera is None or camera == now
                assert now[-2:] == [1600, 48]
                camera = now
                data = stem.with_suffix(".png").read_bytes()
                assert data[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack_from(">II", data, 16) == (
                    1600,
                    900,
                )
                offset = 8
                while offset < len(data):
                    size = struct.unpack_from(">I", data, offset)[0]
                    crc = struct.unpack_from(">I", data, offset + 8 + size)[0]
                    assert zlib.crc32(data[offset + 4 : offset + 8 + size]) == crc
                    offset += 12 + size
                assert offset == len(data) and data[-8:-4] == b"IEND"
                counts += 1
    print(counts, "paired Cycles source images and their records verified")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--extract", action="store_true", help="Regenerate the curve from the verified tire"
    )
    p.add_argument(
        "--renders", type=Path, help="Additionally check all 364 full resolution PNGs and sidecars"
    )
    args = p.parse_args()
    dest = SNAPSHOT / "wheel.json"
    if args.extract:
        data = sequence(points())
        dest.write_bytes((json.dumps(data, indent=2) + "\n").encode())
    published = json.loads(dest.read_bytes())
    reference = sequence([tuple(p) for p in published["outline"]])
    assert published["outline"] == [list(x) for x in reference["outline"]]
    for k in ("asset", "plane", "fps"):
        assert published[k] == reference[k]
    frames = published["frames"]
    assert len(frames) == 91
    for i, f in enumerate(reference["frames"]):
        for k, v in f.items():
            assert abs(v - frames[i][k]) < 1e-10, (i, k)
    print(
        "positions",
        len(frames),
        "hull",
        len(reference["outline"]),
        "travel (m)",
        frames[-1]["center_x"] - frames[0]["center_x"],
    )
    for key in ("box", "radius"):
        diff = [1000 * (f[key] - f["exact"]) for f in frames]
        print(
            key, "mean (mm)", sum(diff) / 91, "max (mm)", max(diff), "frame", diff.index(max(diff))
        )
    if args.renders:
        verify_frames(frames, args.renders)


if __name__ == "__main__":
    main()
