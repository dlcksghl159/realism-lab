"""Build input arrays for the optional CPU query test from verified local geometry."""

import csv
import json
import sys

import numpy as np
from grid import ROOT, CACHE, normals, SNAPSHOT
from collect import inputs, verified

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from mesh_read import load
from ground import support_positions


def pack(folder):
    out = CACHE / "cpu"
    out.mkdir(exist_ok=True, parents=True)
    directions = [(t, a, n) for t, a, n in normals() if t in (5, 15)]
    items = []
    with (out / "points.bin").open("wb") as stream:
        for transfer in (False, True):
            source = inputs(transfer)
            directory = folder / ("transfer" if transfer else "run")
            with (directory / "models.csv").open(encoding="utf8") as f:
                available = {r["asset"]: r for r in csv.DictReader(f) if r["status"] == "ok"}
            with (directory / "queries.csv").open(encoding="utf8") as f:
                values = {
                    (r["asset"], int(r["tilt"]), int(r["azimuth"])): float(r["exact"])
                    for r in csv.DictReader(f)
                    if r["tilt"] in ("5", "15")
                }
            for name, r in available.items():
                path, _ = verified(name, source[name])
                _, parts = load(path)
                points = np.concatenate([v.points for v in parts])
                unique, _ = support_positions(parts)
                extrema, kind = support_positions(parts, hull=True)
                if kind != "hull":
                    raise ValueError("Hull was unavailable")
                item = dict(
                    asset=name,
                    diagonal=float(r["diagonal"]),
                    heights=[values[name, t, a] for t, a, _ in directions],
                )
                for k, pts in [("points", points), ("unique", unique), ("hull", extrema)]:
                    if len(pts) != int(r[k]):
                        raise ValueError("Unexpected position count on " + name)
                    item[k] = [stream.tell(), len(pts) * 3]
                    stream.write(pts.astype("<f8", copy=False).tobytes())
                items.append(item)
    if len(items) != 378 or len(set(i["asset"] for i in items)) != 378:
        raise ValueError("Incomplete workload")
    data = dict(items=items, directions=[n for t, a, n in directions])
    (out / "inputs.json").write_bytes((json.dumps(data, separators=(",", ":")) + "\n").encode())
    print(
        len(items),
        "objects,",
        len(directions),
        "directions,",
        (out / "points.bin").stat().st_size,
        "bytes",
    )


if __name__ == "__main__":
    pack(SNAPSHOT)
