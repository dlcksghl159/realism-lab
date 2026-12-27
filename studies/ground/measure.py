"""Measure reference, box, hull and directional point bounds on static glTF models."""

import argparse
import csv
import sys
import math
import numpy as np
from scipy.spatial import ConvexHull, QhullError

from grid import CACHE, ROOT, NAMES, DENSE, Grid, box_min, projection, normals, SCALE
from collect import inputs, verified

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from mesh_read import load


def asset(name, source, transfer=False):
    path, doc = verified(name, source)
    base = dict(
        asset=name, category=source["category"], status="ok", points=0, unique=0, hull=0, diagonal=0
    )
    if doc.get("animations"):
        base["status"] = "animation"
        return base, []
    if doc.get("skins") or any("skin" in node for node in doc.get("nodes", [])):
        base["status"] = "skin"
        return base, []
    if any(
        "weights" in m or any(prim.get("targets") for prim in m["primitives"])
        for m in doc["meshes"]
    ):
        base["status"] = "morph"
        return base, []
    _, parts = load(path)
    points = np.concatenate([part.points for part in parts])
    low = points.min(axis=0)
    high = points.max(axis=0)
    d = float(np.linalg.norm(high - low))
    if not math.isfinite(d) or d <= 0:
        base["status"] = "degenerate"
        return base, []
    unique = np.unique(points, axis=0)
    try:
        exterior = unique[ConvexHull(unique).vertices]
    except QhullError:
        exterior = None
    base.update(
        points=len(points),
        unique=len(unique),
        hull=len(exterior) if exterior is not None else 0,
        diagonal=d,
    )
    grids = {k: Grid(points, k) for k in (DENSE if transfer else NAMES)}
    results = []
    tol = 1.0e-8 * d
    for tilt, a, n in normals(transfer):
        scan = float(projection(points, n).min())
        box = box_min(low, high, n)
        if box > scan + tol or (not tilt and abs(box - scan) > tol):
            raise ValueError("Box invariant " + name)
        hull = None
        if exterior is not None:
            hull = float(projection(exterior, n).min())
            if abs(scan - hull) > tol:
                raise ValueError("Hull invariant " + name)
        query = dict(asset=name, tilt=tilt, azimuth=a, exact=scan, box=box, hull=hull)
        for label, grid in grids.items():
            span = grid.bounds(n)
            L, U = span if span is not None else (None, None)
            if span is not None and (L > scan + tol or scan > U + tol):
                raise ValueError("Direction interval failed " + name)
            ok = span is not None and U - L <= d / SCALE
            if ok and scan - L > d / SCALE + tol:
                raise ValueError("Accepted outside tolerance " + name)
            query.update({label + "_L": L, label + "_U": U, label + "_accepted": int(ok)})
        results.append(query)
    return base, results


def write(dest, rows):
    with dest.open("w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=tuple(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--transfer", action="store_true")
    args = p.parse_args()
    models = []
    queries = []
    for name, meta in inputs(args.transfer).items():
        entry, cells = asset(name, meta, args.transfer)
        models.append(entry)
        queries.extend(cells)
    folder = CACHE / ("transfer" if args.transfer else "run")
    folder.mkdir(exist_ok=True, parents=True)
    write(folder / "models.csv", models)
    write(folder / "queries.csv", queries)
    print(len(models), "assets", len(queries), "queries")
    print("Exclusions", [(x["asset"], x["status"]) for x in models if x["status"] != "ok"])
    print("No hull", [(x["asset"]) for x in models if not x["hull"] and x["status"] == "ok"])
