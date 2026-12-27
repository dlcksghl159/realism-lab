"""Bar-specific assembly fix. It only touches the scene built by these scripts."""

from pathlib import Path
import json
import sys
from statistics import median

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[2] / "skills" / "realism-lab" / "scripts")]
from relief import Backing, caps, evaluated, gap_summary

DEPTH = 0.015


def pair(stamp):
    letters = stamp.data.body
    objects = bpy.context.scene.objects
    if letters in ("HEAT", "STEAM", "BREW"):
        return objects["Folded upper shell"], "panel"
    if letters == "S":
        return objects["Steam cap"], "knob"
    if letters in ("BAR  05", "R E A L I S M   L A B"):
        inlay = [
            o
            for o in objects
            if o.name.split(".")[0] == "Enamel inlay" and o.location.x * stamp.location.x > 0
        ]
        assert len(inlay) == 1
        return inlay[0], "side"
    if letters in ("DECAF", "DARK", "HOUSE") or letters.startswith("Nº"):
        bottle = letters.startswith("Nº")
        key = "Wrapped label" if bottle else "Inlay"
        # The generator bakes bottle body translations into the mesh.
        possible = [o for o in objects if o.name.split(".")[0] == key]

        def dist(o):
            bounds = [o.matrix_world @ Vector(p) for p in o.bound_box]
            center = sum(bounds, Vector()) / 8
            return (center - stamp.matrix_world.translation).length

        carrier = min(possible, key=dist)
        return carrier, "bottle" if bottle else "can"
    if letters in ("BAR", "R L", "0   —   12") or letters.isdecimal():
        return objects["Recessed face"], "dial"
    raise ValueError("No backing declared for " + letters)


def make_mesh(stamp, graph):
    data = bpy.data.meshes.new_from_object(stamp.evaluated_get(graph), depsgraph=graph)
    item = bpy.data.objects.new("Reprint", data)
    for group in stamp.users_collection:
        group.objects.link(item)
    item.parent = stamp.parent
    item.matrix_parent_inverse = stamp.matrix_parent_inverse.copy()
    item.matrix_basis = stamp.matrix_basis.copy()
    item.pass_index = stamp.pass_index
    label = stamp.name
    bpy.data.objects.remove(stamp, do_unlink=True)
    item.name = label
    assert len(item.data.materials) == 1
    return item


def subdivide(item, carrier, refine):
    """Split each triangle where a projected edge of the 64-sided label crosses it."""
    import bmesh

    assert refine == 1 and len(carrier.data.vertices) == 128
    bpy.context.view_layer.update()
    transform = item.matrix_world.inverted() @ carrier.matrix_world
    coords = [transform @ v.co for v in carrier.data.vertices]
    mesh = bmesh.new()
    try:
        mesh.from_mesh(item.data)
        bmesh.ops.triangulate(mesh, faces=list(mesh.faces))
        for p, q in zip(coords[:64], coords[64:]):
            if p.z < -0.01:
                continue
            normal = Vector((q.y - p.y, p.x - q.x, 0.0)).normalized()
            d = [normal.dot(v.co - p) for v in mesh.verts]
            if min(d) >= -1.0e-8 or max(d) <= 1.0e-8:
                continue
            geometry = list(mesh.verts) + list(mesh.edges) + list(mesh.faces)
            bmesh.ops.bisect_plane(mesh, geom=geometry, dist=1.0e-8, plane_co=p, plane_no=normal)
        bmesh.ops.triangulate(mesh, faces=list(mesh.faces))
        mesh.to_mesh(item.data)
    finally:
        mesh.free()
    item.data.update()


def one(stamp, graph, refine=0):
    carrier, family = pair(stamp)
    label = stamp.data.body
    name = stamp.name
    matrix, points, faces = evaluated(stamp, graph)
    spec = Backing(carrier, matrix, graph, 1000, scan_mm=8)
    rear = caps(points, faces, spec.unit)
    before = spec.measure(points, rear)
    if None in before:
        raise ValueError((name, carrier.name, gap_summary(before)))
    move = median(before) + DEPTH
    rigid = [k - move for k in before]
    if family == "bottle":
        item = make_mesh(stamp, graph)
        if refine:
            subdivide(item, carrier, refine)
        vertices = item.data.vertices
        points = [v.co.copy() for v in vertices]
        item.data.calc_loop_triangles()
        faces = [tuple(t.vertices) for t in item.data.loop_triangles if t.area > 0]
        back = min(v.z for v in points)
        rear = caps(points, faces, spec.unit)
        front = caps(points, faces, spec.unit, top=True)
        for v in vertices:
            p = v.co.copy()
            p.z = back
            gap = spec.gap(p)
            if gap is None:
                raise ValueError((name, carrier.name, v.index))
            v.co.z -= (gap + DEPTH) / spec.unit
        item.data.update()
    else:
        front = caps(points, faces, spec.unit, top=True)
        item = stamp
        # Translate only along the extrusion axis in local coordinates.
        item.location -= item.matrix_basis.to_3x3().col[2] * (move / spec.unit)
    bpy.context.view_layer.update()
    current, p, q = evaluated(item, graph)
    assert len(p) == len(points)
    backing = Backing(carrier, current, graph, 1000, scan_mm=8)
    sampled = backing.measure(p, rear)
    post = gap_summary(sampled)
    exposed = backing.measure(p, front)
    assert None not in exposed
    return dict(
        label=label,
        name=name,
        carrier=carrier.name,
        family=family,
        before=gap_summary(before),
        rigid=gap_summary(rigid),
        after=post,
        front_min_mm=min(exposed),
        move_mm=move,
        raw=dict(before=before, after=sampled, front=exposed),
    )


def seat(refine=0, strict=False):
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    marks = [s for s in bpy.context.scene.objects if s.type == "FONT"]
    assert marks
    rows = []
    for mark in sorted(marks, key=lambda m: m.name):
        row = one(mark, graph, refine)
        rows.append(row)
        summary = row["after"]
        print(
            "MOUNT",
            row["name"],
            row["carrier"],
            round(row["before"]["max_mm"], 4),
            round(summary["min_mm"], 4),
            round(summary["max_mm"], 4),
            round(row["front_min_mm"], 4),
            summary["passes"],
            flush=True,
        )
    if strict:
        assert all(x["after"]["passes"] and x["front_min_mm"] > 0 for x in rows)
    return rows


def check_misses():
    """Misalign a stamp on purpose. Both failures must report missed rays."""
    from relief import assess

    stamp = next(
        o for o in bpy.context.scene.objects if o.type == "FONT" and o.data.body == "STEAM"
    )
    carrier = pair(stamp)[0]
    assert assess(stamp, carrier)["passes"]
    start = stamp.location.copy()
    try:
        stamp.location.x -= 0.4
        bpy.context.view_layer.update()
        report = assess(stamp, carrier)
        assert report["missed"] == report["samples"] and not report["passes"]
        stamp.location = start + Vector((0.0, -0.001, 0.0))
        bpy.context.view_layer.update()
        report = assess(stamp, carrier, scan_mm=0.15)
        assert report["missed"] == report["samples"] and not report["passes"]
    finally:
        stamp.location = start
        bpy.context.view_layer.update()


def example():
    import argparse
    from shoot import compose
    from core import ROOT, reset

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--refine", type=int, default=0)
    p.add_argument("--device", default="CPU")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    reset(768, 1, "CPU")
    compose(thin=False)
    rows = seat(a.refine)
    check_misses()
    folder = ROOT / ".local" / "illumination" / "bar"
    folder.mkdir(parents=True, exist_ok=True)
    result = folder / f"mount-{a.refine}.json"
    result.write_bytes(
        (json.dumps(rows, indent=2, allow_nan=False, ensure_ascii=False) + "\n").encode("utf8")
    )
    print("MOUNT", len(rows), "stamps", flush=True)


if __name__ == "__main__":
    example()
