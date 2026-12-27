#!/usr/bin/env python3
"""Measure rigid glTF contact against a plane. Optionally place a copy without editing its meshes."""

from __future__ import annotations

import argparse
import copy
import json
from pathlib import Path
import struct

from mesh_read import load, vector, binary_chunk


def report(doc, parts, normal=(0, 1, 0), height=0.0, support=()):
    import numpy as np

    n = vector(normal, 3)
    norm = np.linalg.norm(n)
    if not 1e-12 < norm < 1e12 or not np.isfinite(height):
        raise ValueError("Use a finite plane height and a nonzero normal")
    n /= norm
    requested = set(support)
    matched = set()
    measurements = []
    for part in parts:
        hit = requested.intersection(part.ancestors)
        matched.update(hit)
        points = part.points
        projections = points @ n
        i = int(np.argmin(projections))
        gap = float(projections[i] - height)
        if not np.isfinite(gap):
            raise ValueError("Invalid projected distance")
        measurements.append(
            dict(
                node=part.node,
                name=doc["nodes"][part.node].get("name", ""),
                mesh=part.mesh,
                primitive=part.primitive,
                support=bool(hit or not requested),
                points=len(points),
                gap_m=gap,
                witness_m=points[i].tolist(),
            )
        )
    if matched != requested:
        raise ValueError("A support node has no geometry in the active scene")
    chosen = min((m for m in measurements if m["support"]), key=lambda v: v["gap_m"])
    gap = chosen["gap_m"]
    under = []
    for item in measurements:
        item["placed_gap_m"] = item["gap_m"] - gap
        if item["placed_gap_m"] < -1e-9:
            under.append(item["node"])
    return dict(
        scope="initial rigid geometry, no visibility, simulation or animation sampling",
        normal=n.tolist(),
        plane_height_m=height,
        animated=bool(doc.get("animations")),
        support_nodes=sorted(requested),
        support_gap_m=gap,
        translation_m=(-gap * n).tolist(),
        lowest_node=chosen["node"],
        witness_m=chosen["witness_m"],
        other_nodes_below_after_placement=sorted(set(under)),
        min_placed_gap_m=min(m["placed_gap_m"] for m in measurements),
        parts=measurements,
    )


def placed_document(doc, shift):
    copy_doc = copy.deepcopy(doc)
    scene = copy_doc["scenes"][copy_doc.get("scene", 0)]
    if len(copy_doc["scenes"]) != 1:
        raise ValueError("Use one scene for output so other scenes cannot share a reparented root")
    if copy_doc.get("cameras") or "KHR_lights_punctual" in copy_doc.get("extensionsUsed", []):
        raise ValueError("Use a prop-only export without cameras or lights for placement")
    copy_doc["nodes"].append(
        dict(name="Realism Lab support offset", children=scene["nodes"], translation=shift)
    )
    scene["nodes"] = [len(copy_doc["nodes"]) - 1]
    return copy_doc


def place(source, dest, doc, measurement):
    """Write one new copy in the same format. Preserve all original buffers and node indices."""
    if dest.suffix.lower() != source.suffix.lower() or dest.suffix.lower() not in (".glb", ".gltf"):
        raise ValueError("Use the input file extension for a new output")
    if dest.exists() or dest.is_symlink():
        raise ValueError("Refusing to overwrite output")
    separate = any(
        "uri" in f and not f["uri"].startswith("data:")
        for k in ("buffers", "images")
        for f in doc.get(k, [])
    )
    if (
        separate or dest.suffix.lower() == ".gltf"
    ) and dest.parent.resolve() != source.parent.resolve():
        raise ValueError("Keep the new file beside the input to preserve relative paths")
    body = placed_document(doc, measurement["translation_m"])
    data = json.dumps(body, allow_nan=False, ensure_ascii=False, separators=(",", ":")).encode(
        "utf8"
    )
    if dest.suffix.lower() == ".glb":
        payload = binary_chunk(source)
        data += b" " * (-len(data) % 4)
        header = struct.pack(
            "<4sIII4s", b"glTF", 2, len(data) + len(payload) + 28, len(data), b"JSON"
        )
        data = header + data + struct.pack("<I4s", len(payload), b"BIN\0") + payload
    with dest.open("xb") as f:
        f.write(data)


def support_positions(parts, nodes=(), hull=False):
    import numpy as np

    included = [p for p in parts if not nodes or set(p.ancestors).intersection(nodes)]
    if not included:
        raise ValueError("No geometry selected for support")
    points = np.unique(np.concatenate([p.points for p in included]), axis=0)
    if not hull:
        return points, "unique"
    try:
        from scipy.spatial import ConvexHull, QhullError
    except ImportError as exc:
        raise ValueError(
            "Convex reduction needs SciPy. Omit --convex to keep unique positions"
        ) from exc
    try:
        if len(points) >= 4:
            return points[ConvexHull(points).vertices], "hull"
    except QhullError:
        pass
    # Planar and tiny parts are still meaningful supports.
    return points, "unique_fallback"


def export_support(path, doc, parts, nodes, hull):
    points, method = support_positions(parts, nodes, hull)
    if path.suffix.lower() != ".json":
        raise ValueError("Use a new JSON file for the support points")
    record = dict(
        version=1,
        units="m",
        space="initial glTF scene, Y up",
        method=method,
        support_nodes=sorted(set(nodes)),
        animated=bool(doc.get("animations")),
        count=len(points),
        xyz=points.ravel().tolist(),
    )
    body = (json.dumps(record, allow_nan=False, separators=(",", ":")) + "\n").encode()
    with path.open("xb") as f:
        f.write(body)
    return dict(method=method, count=len(points), file=path.name)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("model", type=Path)
    p.add_argument(
        "--normal",
        nargs=3,
        type=float,
        default=[0, 1, 0],
        metavar=("X", "Y", "Z"),
        help="Upward world normal, normalized internally",
    )
    p.add_argument("--height", type=float, default=0.0, help="Signed meters along the unit normal")
    p.add_argument(
        "--support-node",
        type=int,
        action="append",
        default=[],
        help="Use only this glTF node and descendants as supports. Repeat to combine",
    )
    p.add_argument(
        "--rest-pose",
        action="store_true",
        help="For rigid animations measure initial node values, before any animation",
    )
    p.add_argument("--brief", action="store_true", help="Omit per-primitive rows from printed JSON")
    outputs = p.add_mutually_exclusive_group()
    outputs.add_argument("--place-out", type=Path, help="Write a translated copy to an unused path")
    outputs.add_argument(
        "--support-out", type=Path, help="Export points for support.mjs in the initial scene basis"
    )
    p.add_argument(
        "--convex",
        action="store_true",
        help="Reduce exported support points using SciPy ConvexHull",
    )
    args = p.parse_args()
    if args.convex and not args.support_out:
        p.error("--convex requires --support-out")
    try:
        doc, parts = load(args.model, args.rest_pose)
        result = report(doc, parts, args.normal, args.height, args.support_node)
        if args.place_out:
            place(args.model, args.place_out, doc, result)
            result["copy"] = args.place_out.name
        if args.support_out:
            result["support_data"] = export_support(
                args.support_out, doc, parts, args.support_node, args.convex
            )
        if args.brief:
            result.pop("parts")
        print(json.dumps(result, indent=2, allow_nan=False))
    except (
        ValueError,
        TypeError,
        KeyError,
        IndexError,
        AttributeError,
        ImportError,
        OSError,
        OverflowError,
        struct.error,
        RecursionError,
    ) as exc:
        p.error(str(exc))


if __name__ == "__main__":
    main()
