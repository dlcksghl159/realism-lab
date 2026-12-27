"""Pack display hulls from the pinned assets or check the published explorer without downloads."""

import argparse
import csv
import hashlib
import json
import math
from pathlib import Path
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "studies" / "ground"), str(ROOT / "skills" / "realism-lab" / "scripts")]
from grid import SNAPSHOT, normals

SITE = ROOT / "docs"
SHAPES = SITE / "media" / "ground" / "shapes.bin"
EXPLORER = SITE / "ground.json"
STUDY = SNAPSHOT.parent
ANGLES = list(normals(True))
LIMIT = 32767


def read_csv(path):
    with path.open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f))


def index():
    result = {}
    for extra in (False, True):
        folder = SNAPSHOT / ("transfer" if extra else "run")
        manifest = json.loads((STUDY / ("transfer.json" if extra else "sources.json")).read_bytes())
        cache = "cap81" if extra else "cap25"
        for m in read_csv(folder / "models.csv"):
            if m["status"] != "ok":
                continue
            key = m["asset"]
            item = manifest[key]
            assert (
                key not in result
                and item["category"] == m["category"]
                and item["license"] == "CC0-1.0"
            )
            result[key] = dict(
                id=key,
                category=m["category"],
                credit=", ".join(item["artists"]),
                source=item["source"],
                d=float(m["diagonal"]),
                points=int(m["points"]),
                count=int(m["hull"]),
                transfer=extra,
                gaps=[],
                widths=[],
                accept=[],
            )
        for row in read_csv(folder / "queries.csv"):
            item = result[row["asset"]]
            t, a, _ = ANGLES[len(item["gaps"])]
            assert (t, a) == (float(row["tilt"]), float(row["azimuth"]))
            # Public fields in mm. This rounding affects the readout only.
            gap = 1000 * (float(row["exact"]) - float(row["box"]))
            assert gap >= -1e-6
            item["gaps"].append(round(max(gap, 0.0), 6))
            low = row[cache + "_L"]
            width = (float(row[cache + "_U"]) - float(low)) * 1000 if low else None
            item["widths"].append(None if width is None else round(max(0.0, width), 6))
            item["accept"].append(int(row[cache + "_accepted"]))
    assert len(result) == 378 and sum(len(i["gaps"]) for i in result.values()) == 19098
    return [result[k] for k in sorted(result, key=str.casefold)]


def extract(rows):
    import numpy as np
    from ground import support_positions
    from mesh_read import load
    from collect import verified, inputs

    manifest = {**inputs(False), **inputs(True)}
    buffer = bytearray()
    for item in rows:
        key = item["id"]
        path, _ = verified(key, manifest[key])
        _, parts = load(path)
        hull, kind = support_positions(parts, hull=True)
        assert kind == "hull" and len(hull) == item["count"]
        span = np.ptp(hull, axis=0)
        assert np.all(span > 0)
        # Include native box dimensions in metres, quantize each axis independently.
        packed = np.rint(((hull - hull.min(axis=0)) / span * 2.0 - 1.0) * LIMIT).astype("<i2")
        buffer.extend(struct.pack("<ddd", *span))
        buffer.extend(packed.tobytes())
    SHAPES.parent.mkdir(parents=True, exist_ok=True)
    SHAPES.write_bytes(buffer)


def check(rows, buffer):
    offset = 0
    largest = 0
    for item in rows:
        span = struct.unpack_from("<ddd", buffer, offset)
        assert abs(math.hypot(*span) - item["d"]) < 1e-10
        offset += 24
        end = offset + item["count"] * 6
        packed = list(struct.iter_unpack("<hhh", memoryview(buffer)[offset:end]))
        for axis in zip(*packed):
            assert min(axis) == -LIMIT and max(axis) == LIMIT
        assert len(item["gaps"]) == (61 if item["transfer"] else 37)
        for (_, _, n), gap in zip(ANGLES, item["gaps"]):
            u, v, w = (s * t * 0.5 / LIMIT for s, t in zip(span, n))
            # For a unit normal, the support error is at most D / (4 * LIMIT)
            # because rounding each axis contributes at most half a step.
            mesh = min(u * x + v * y + w * z for x, y, z in packed)
            b = -(abs(u) + abs(v) + abs(w)) * LIMIT
            error = abs(mesh - b - gap / 1000)
            assert error <= item["d"] / (4 * LIMIT) + 5.01e-10, (item["id"], n, error)
            largest = max(largest, error / item["d"])
        offset = end
    assert offset == len(buffer)
    print("Rechecked 19,098 directional gaps. Max diagram discrepancy / D", format(largest, ".3g"))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--extract", action="store_true", help="Read the two input cohorts and write both web files"
    )
    p.add_argument(
        "--write", action="store_true", help="Recreate only the JSON using the published shapes"
    )
    opts = p.parse_args()
    rows = index()
    if opts.extract:
        extract(rows)
    buffer = SHAPES.read_bytes()
    check(rows, buffer)
    wheel = json.loads((SNAPSHOT / "wheel.json").read_bytes())
    data = dict(
        version=1,
        sha256=hashlib.sha256(buffer).hexdigest(),
        poses=[[round(t, 9), round(a, 9)] for t, a, _ in ANGLES],
        items=rows,
        wheel=[
            [round((f[k] - f["exact"]) * 1000, 6) for k in ("box", "radius")]
            for f in wheel["frames"]
        ],
    )
    if opts.extract or opts.write:
        EXPLORER.write_bytes(
            (json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
        )
    assert data == json.loads(EXPLORER.read_bytes())
    print(len(rows), "meshes", len(buffer), "binary bytes", EXPLORER.stat().st_size, "JSON bytes")


if __name__ == "__main__":
    main()
