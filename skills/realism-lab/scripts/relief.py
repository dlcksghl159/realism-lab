"""Read-only Blender check for a raised mark with a flat local -Z back.

Choose an explicit supporting mesh. Positive means a gap, negative an overlap.
Distances follow the mark's extrusion axis. A bevel or shear can make this
different from a closest-point distance. Use on a single layer of backing.
Run inside Blender or import gap_summary() from the standard library.
"""

import argparse
import json
import math
from statistics import median
import sys


def gap_summary(samples, limit_mm=0.02, penetration_mm=0.06):
    """Summarize signed millimetres. Misses remain unknown and never pass."""
    if not all(math.isfinite(v) and v >= 0 for v in (limit_mm, penetration_mm)):
        raise ValueError("Use nonnegative finite tolerances")
    seq = list(samples)
    if not seq:
        raise ValueError("Need at least one sample")
    values = sorted(x for x in seq if x is not None)
    if not all(math.isfinite(v) for v in values):
        raise ValueError("Invalid distance")
    missing = len(seq) - len(values)
    high = sum(v > limit_mm for v in values)
    low = sum(v < -penetration_mm for v in values)
    return dict(
        samples=len(seq),
        missed=missing,
        above=high,
        below=low,
        min_mm=values[0] if values else None,
        median_mm=median(values) if values else None,
        p95_mm=values[math.ceil(0.95 * len(values)) - 1] if values else None,
        max_mm=values[-1] if values else None,
        passes=not (missing or high or low),
    )


def evaluated(obj, graph):
    """Local vertices and triangulation at the current evaluated frame."""
    o = obj.evaluated_get(graph)
    mesh = o.to_mesh()
    if mesh is None:
        raise ValueError(f"Cannot evaluate {obj.name}")
    try:
        mesh.calc_loop_triangles()
        vertices = [v.co.copy() for v in mesh.vertices]
        triangles = [tuple(q.vertices) for q in mesh.loop_triangles if q.area > 0]
        if not triangles:
            raise ValueError(f"No triangles on {obj.name}")
        return o.matrix_world.copy(), vertices, triangles
    finally:
        o.to_mesh_clear()


def caps(points, triangles, unit, *, top=False, epsilon_mm=0.0001):
    """Only flat rear (or front) triangles. A curved back needs explicit indices."""
    extreme = (max if top else min)(v.z for v in points)
    result = [
        t for t in triangles if all(abs(points[i].z - extreme) * unit <= epsilon_mm for i in t)
    ]
    if not result:
        raise ValueError("No planar cap along local Z. Supply explicit sample triangles.")
    return result


def sites(points, faces):
    """Each indexed cap vertex once, followed by each triangle center. Unweighted."""
    for i in sorted({k for f in faces for k in f}):
        yield points[i]
    for a, b, c in faces:
        yield (points[a] + points[b] + points[c]) / 3


class Backing:
    """Trace from outside along local -Z to one named carrier in the evaluated scene."""

    def __init__(self, carrier, mark_matrix, graph, mm_per_unit, scan_mm=5.0):
        from mathutils.bvhtree import BVHTree

        if not all(math.isfinite(v) and v > 0 for v in (scan_mm, mm_per_unit)):
            raise ValueError("Use positive finite units and ray length")
        matrix, points, faces = evaluated(carrier, graph)
        if mark_matrix.to_3x3().determinant() == 0 or matrix.to_3x3().determinant() == 0:
            raise ValueError("Singular placement")
        self.unit = mm_per_unit * mark_matrix.col[2].xyz.length
        self.scan = scan_mm
        # Work near the mark origin. Scale all three coordinates by the local Z factor.
        # The axial distances remain correct even under a nonuniform parent scale.
        to_mark = mark_matrix.inverted() @ matrix
        self.tree = BVHTree.FromPolygons(
            [(to_mark @ p) * self.unit for p in points], faces, all_triangles=True
        )

    def gap(self, point):
        q = point * self.unit
        location, _, _, _ = self.tree.ray_cast(
            (q.x, q.y, q.z + self.scan), (0.0, 0.0, -1.0), 2 * self.scan
        )
        return None if location is None else q.z - location.z

    def measure(self, points, faces):
        return [self.gap(v) for v in sites(points, faces)]


def assess(mark, carrier, *, scan_mm=5.0, limit_mm=0.02, penetration_mm=0.06, mm_per_unit=None):
    """No file or scene changes. Caller supplies an explicit mark and carrier."""
    import bpy

    if mark == carrier:
        raise ValueError("Please choose distinct objects")
    graph = bpy.context.evaluated_depsgraph_get()
    matrix, points, triangles = evaluated(mark, graph)
    unit = (
        mm_per_unit
        if mm_per_unit is not None
        else bpy.context.scene.unit_settings.scale_length * 1000.0
    )
    backing = Backing(carrier, matrix, graph, unit, scan_mm)
    faces = caps(points, triangles, backing.unit)
    return dict(
        mark=mark.name,
        carrier=carrier.name,
        mm_per_unit=unit,
        scan_mm=scan_mm,
        limit_mm=limit_mm,
        penetration_mm=penetration_mm,
        cap_triangles=len(faces),
        **gap_summary(backing.measure(points, faces), limit_mm, penetration_mm),
    )


def main(argv):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("mark")
    p.add_argument("carrier")
    p.add_argument("--scan-mm", type=float, default=5.0)
    p.add_argument("--limit-mm", type=float, default=0.02)
    p.add_argument("--penetration-mm", type=float, default=0.06)
    p.add_argument("--mm-per-unit", type=float)
    p.add_argument("--require-pass", action="store_true")
    args = p.parse_args(argv)
    import bpy

    objects = bpy.context.scene.objects
    d = assess(
        objects[args.mark],
        objects[args.carrier],
        scan_mm=args.scan_mm,
        limit_mm=args.limit_mm,
        penetration_mm=args.penetration_mm,
        mm_per_unit=args.mm_per_unit,
    )
    print(json.dumps(d, indent=2, allow_nan=False))
    if args.require_pass and not d["passes"]:
        raise ValueError("Review mounting and misses")


if __name__ == "__main__":
    main(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:])
