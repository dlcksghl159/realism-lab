#!/usr/bin/env python3
"""Score geometry passes and prepare measured tiers for allocate.py. Requires NumPy."""

import argparse
import json
from pathlib import Path
from zipfile import BadZipFile
import controls

REQUIRED = ("scene", "engine", "camera", "width", "height", "depth", "groups")


def contract(path):
    doc = controls.strict_json(path.with_suffix(".json"))
    if doc.get("depth") not in ("ray_m", "axial_m"):
        raise ValueError("Choose linear ray_m or axial_m depth in metres")
    names = doc.get("groups")
    if (
        not isinstance(names, list)
        or not names
        or any(not isinstance(x, str) or not x.strip() for x in names)
    ):
        raise ValueError("Provide ordered group names for IDs 1 through N")
    if len(set(names)) != len(names):
        raise ValueError("Group names must be unique")
    if not isinstance(doc.get("camera"), list) or not doc["camera"]:
        raise ValueError("Provide a camera record for each view")
    return doc


def load(path, doc):
    import numpy as np

    if path.suffix.lower() != ".npz":
        raise ValueError("Use NPZ files with matching JSON sidecars")
    source = np.load(path, allow_pickle=False)
    if not isinstance(source, np.lib.npyio.NpzFile):
        raise ValueError("Expected a NumPy archive")
    with source:
        if sorted(source.files) != ["depth", "id", "triangles"]:
            raise ValueError("Expected exactly id, depth and triangles")
        idx, depth, counts = (source[k] for k in ("id", "depth", "triangles"))
    size = (len(doc["camera"]), doc["height"], doc["width"])
    if idx.shape != size or depth.shape != size:
        raise ValueError(f"Expected id and depth of shape {size}")
    n = len(doc["groups"])
    if idx.dtype.kind not in "iu" or idx.min() < 0 or int(idx.max()) > n:
        raise ValueError("Use integer IDs from 0 through N. Zero means background.")
    if (
        counts.shape != (n,)
        or counts.dtype.kind not in "iu"
        or counts.min() < 0
        or int(counts.max()) >= 2**53
    ):
        raise ValueError("Provide N nonnegative integer triangle counts")
    if depth.dtype.kind != "f":
        raise ValueError("Depth must be floating point")
    # Ignore clear values only on background. For hits every depth is metric.
    idx = idx.astype(np.intp, copy=False)
    if np.any(counts[np.unique(idx[idx != 0]) - 1] == 0):
        raise ValueError("A visible group must have triangles")
    hit = depth[idx != 0]
    if not np.isfinite(hit).all() or np.any(hit <= 0):
        raise ValueError("Expected positive finite depths on hit pixels")
    return idx, depth, counts.tolist()


def compare(ref, candidate, mm):
    """Return group charges and individual-view counts. No normals or lighting enter."""
    import numpy as np

    a, z, counts = ref
    b, w, _ = candidate
    n = len(counts)
    losses = np.zeros(n)
    views = []
    for ia, za, ib, zb in zip(a, z, b, w, strict=True):
        change = ia != ib
        same = (ia != 0) & ~change
        diff = np.abs(za[same].astype(np.float64) - zb[same])
        over = diff * 1000 > mm
        for ids, weight in (
            (ia[change], 1.0),
            (ib[change], 0.5),
            (ia[same][over], 1.0),
        ):
            losses += weight * np.bincount(ids, minlength=n + 1)[1:]
        switches = int(change.sum())
        depth = int(over.sum())
        views.append(
            dict(
                samples=int(ia.size),
                switches=switches,
                depth_only=depth,
                wrong=switches + depth,
            )
        )
    return losses.tolist(), views


def measure(paths, mm=0.5, budget=None, locked=()):
    import math

    if not math.isfinite(mm) or mm < 0:
        raise ValueError("Choose a finite nonnegative depth tolerance")
    if len(paths) < 2 or len({path.stem for path in paths}) != len(paths):
        raise ValueError(
            "Pass the source and at least one variant with distinct file stems"
        )
    if budget is not None and (type(budget) is not int or not 0 <= budget < 2**53):
        raise ValueError("Choose a nonnegative integer budget below 2^53")
    doc = contract(paths[0])
    names = doc["groups"]
    if set(locked) - set(names):
        raise ValueError("Unknown locked group")
    side = paths[0].with_suffix(".json")
    for path in paths[1:]:
        controls.verify([side, path.with_suffix(".json")], REQUIRED)
    ref = load(paths[0], doc)
    if not ref[0].any():
        raise ValueError("Reference has no visible geometry")
    groups = [dict(name=name, tiers=[]) for name in names]
    summary = {}
    for path in paths:
        key = path.stem
        source = path == paths[0]
        current = ref if source else load(path, doc)
        if source:
            values = [0.0] * len(groups)
        else:
            values, views = compare(ref, current, mm)
            summary[key] = dict(
                triangles=sum(current[2]), loss=sum(values), views=views
            )
        for group, value, cost in zip(groups, values, current[2], strict=True):
            if source or group["name"] not in locked:
                group["tiers"].append(dict(key=key, triangles=cost, loss=value))
        del current
    minimum = sum(min(x["triangles"] for x in group["tiers"]) for group in groups)
    if budget is not None and budget < minimum:
        raise ValueError(f"Budget {budget} below minimum {minimum}")
    return (
        dict(
            source=paths[0].stem,
            source_triangles=sum(ref[2]),
            depth=doc["depth"],
            tolerance_mm=mm,
            minimum=minimum,
            variants=summary,
        ),
        dict(budget=budget, groups=groups),
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path)
    p.add_argument("variants", type=Path, nargs="+")
    p.add_argument(
        "--mm", type=float, default=0.5, help="Linear depth tolerance in millimetres"
    )
    p.add_argument(
        "--lock",
        action="append",
        default=[],
        help="Keep the source geometry for this named group",
    )
    p.add_argument("--budget", type=int)
    p.add_argument(
        "--table-out", type=Path, help="New file for allocate.py, requires --budget"
    )
    a = p.parse_args()
    if (a.table_out is None) != (a.budget is None):
        p.error("Use --table-out and --budget together")
    try:
        report, table = measure([a.source, *a.variants], a.mm, a.budget, a.lock)
        if a.table_out:
            with a.table_out.open("x", encoding="utf8", newline="\n") as output:
                json.dump(table, output, allow_nan=False, indent=1)
                output.write("\n")
        print(json.dumps(report, indent=2, allow_nan=False))
    except (ValueError, OSError, OverflowError, EOFError, BadZipFile, ImportError) as e:
        p.error(str(e))


if __name__ == "__main__":
    main()
