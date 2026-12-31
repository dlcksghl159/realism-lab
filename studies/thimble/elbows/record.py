"""Measure frozen poses of the seam on the CPU inside Blender 4.5."""

# Blender needs the studio and seam folders on sys.path before importing the rig.
# ruff: noqa: E402

import argparse
import csv
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Quaternion
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), *[str(HERE.parent / k) for k in ("seam", "studio")]]
from contact import ARM, HAND, TRIALS, mesh_tree, surfaces
from felt import JOINTS, V, configure, unit
from rig import aim, perform, relative, tuck
from section import contours
import cloth
import model
import room

# Head-local mm, center then radius. Every selected face polygon fits in at least one.
FACE_COVER = [(-3.5, 0, 0, 18.1), (3.5, 0, 0, 18.1), (13, 0, -1.5, 12.7), (21, 0, -5.5, 7.8)]
UPPER, LOWER = 5.75, 5.35
TICKS = (26, 57, 102, 106)


def coord(joint):
    return joint.matrix_world.translation / unit


def short(o):
    return o.name.split(".")[0]


def coverage(face, arms):
    assert all(not o.modifiers and not o.data.shape_keys for o in face + arms)
    head = JOINTS["Head"].matrix_world.inverted()
    worst = -math.inf
    faces = 0
    for o in face:
        mat = head @ o.matrix_world
        xyz = [list((mat @ v.co) / unit) for v in o.data.vertices]
        for poly in o.data.polygons:
            gap = min(
                max(math.dist(xyz[i], ball[:3]) for i in poly.vertices) - ball[3]
                for ball in FACE_COVER
            )
            worst = max(worst, gap)
            faces += 1
    radial = [0.0, 0.0]
    for o in arms:
        link = int(short(o) != "Cap sleeve")
        length = (10.19, 8.95)[link]
        assert o.parent == JOINTS[("Shoulder Near", "Elbow Near")[link]]
        mat = o.matrix_local
        for v in o.data.vertices:
            x, y, z = (mat @ v.co) / unit
            excess = max(z, 0, -length - z)
            radial[link] = max(radial[link], math.hypot(x, y, excess))
    assert worst < -0.01 and radial[0] < UPPER - 0.01 and radial[1] < LOWER - 0.01
    return dict(polygons=faces, faceSlack=-worst, upperExtent=radial[0], lowerExtent=radial[1])


def triangulate(obj, graph):
    actual = obj.evaluated_get(graph)
    geo = actual.data
    geo.calc_loop_triangles()
    vertices = [list((actual.matrix_world @ v.co) / unit) for v in geo.vertices]
    indices = [list(p.vertices) for p in geo.loop_triangles]
    return vertices, indices


def crossing(first, second, graph):
    # Save a single pair of crossing triangles for an independent segment test.
    def read(o):
        verts, ids = triangulate(o, graph)
        return BVHTree.FromPolygons(verts, ids, all_triangles=True), verts, ids

    def triangle(data, i):
        return [data[1][j] for j in data[2][i]]

    def depth(a, b):
        start, mid, end = map(V, b)
        u, v = mid - start, end - start
        best = 0
        for p, q in zip(a, a[1:] + a[:1]):
            edge = V(q) - V(p)
            cross = edge.cross(v)
            det = u.dot(cross)
            if abs(det) < 1e-9:
                continue
            delta = V(p) - start
            s = delta.dot(cross) / det
            t = edge.dot(delta.cross(u)) / det
            k = v.dot(delta.cross(u)) / det
            best = max(best, min(s, t, 1 - s - t, k, 1 - k))
        return best

    left, right = read(first), read(second)
    best, selected = 0, None
    for i, j in left[0].overlap(right[0]):
        a, b = triangle(left, i), triangle(right, j)
        score = max(depth(a, b), depth(b, a))
        if score > best:
            best, selected = score, [a, b]
    assert best > 0.0001
    return dict(parts=[short(first), short(second)], triangles=selected)


def capture(args):
    records = []
    sections = {}
    data = dict(
        blender=bpy.app.version_string,
        cover=FACE_COVER,
        upperRadius=UPPER,
        lowerRadius=LOWER,
        upper=10.19,
        lower=8.95,
        poses=[],
    )
    trials = ("shot",) if args.remainder else ("high", "shot")
    frames = [t for t in range(168) if t not in TICKS] if args.remainder else TICKS
    angles = (0, -10, -20) if args.remainder else [*range(0, 180, 10), *range(-180, 0, 10)]
    for trial in trials:
        motion, drop, x, z, catch, height = TRIALS[trial]
        configure(13, 1, "CPU")
        cloth.D.clear()
        model.make("full")
        room.palette()
        tuck(height)
        last = cloth.pad(drop=drop)
        a, b, c = [JOINTS[name + " Near"] for name in ("Shoulder", "Elbow", "Wrist")]
        arms = surfaces("Shoulder Near", ARM)
        hands = surfaces("Shoulder Near", HAND)
        face = surfaces("Head", {"Hazelnut", "Muzzle Near", "Muzzle Far", "Velvet nose"})
        scarf = surfaces("Chest", {"Twist", "Purl", "Knot"})
        for tick in frames:
            pose = perform(tick, "A", motion, drop, x, z, catch)
            cloth.update_cloth(tick, pose)
            bpy.context.view_layer.update()
            graph = bpy.context.evaluated_depsgraph_get()
            s, e, w = map(coord, (a, b, c))
            axis = (w - s).normalized()
            center = s + axis * axis.dot(e - s)
            wrist = c.matrix_world.to_quaternion()
            fixed = JOINTS["Chest"].matrix_world.to_quaternion()
            basis = [wrist @ V(v) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]
            head = JOINTS["Head"].matrix_world
            cloths = [cloth.D["felt", side] for side in (-1, 1)]
            meta = dict(
                trial=trial,
                tick=tick,
                shoulder=list(s),
                elbow=list(e),
                wrist=list(w),
                guide=[-0.39, -motion[2], motion[3]],
                pad=list(pose["left"]),
                head=list(coord(JOINTS["Head"])),
                axes=[list(v) for v in head.to_3x3().transposed()],
            )
            if not args.remainder:
                meta["coverage"] = coverage(face, arms)
            data["poses"].append(meta)

            def tree(o):
                return mesh_tree(o.evaluated_get(graph))

            groups = [[(o, tree(o)) for o in group] for group in (face, [last], cloths, scarf)]

            def first(group, others):
                return next(((i, j) for i, t in group for j, v in others if t.overlap(v)), None)

            for deg in angles:
                if deg:
                    elbow = center + (Quaternion(axis, math.radians(deg)) @ (e - center))
                    upper = aim(elbow - s)
                    lower = aim(w - elbow)
                    relative(a, fixed, upper)
                    relative(b, upper, lower)
                    relative(c, lower, wrist)
                    bpy.context.view_layer.update()
                current = c.matrix_world.to_quaternion()
                aim_error = max(
                    ((current @ V(v)) - basis[i]).length
                    for i, v in enumerate(((1, 0, 0), (0, 1, 0), (0, 0, 1)))
                )
                grip = (c.matrix_world @ (unit * V((0.22, 0.84, -5.6)))) / unit
                live = [(o, tree(o)) for o in arms]
                pairs = [first(live, g) for g in groups]
                hand = first([(o, tree(o)) for o in hands], groups[0])
                obs = [
                    trial,
                    tick,
                    deg,
                    *coord(b),
                    (coord(c) - w).length,
                    aim_error,
                    (grip - V(meta["pad"])).length,
                    *[int(pair is not None) for pair in pairs],
                    int(hand is not None),
                ]
                records.append(obs)
                if trial == "high" and not deg and tick in (102, 106):
                    meta["witness"] = crossing(*(pairs[0] if tick == 102 else hand), graph)
                if trial == "high" and tick == 102 and deg in (0, 60):
                    sections[deg] = [
                        (short(o), curve)
                        for o in face + arms + hands + [last] + cloths
                        for curve in contours(triangulate(o, graph), w)
                    ]
    if not args.remainder:
        with (args.out / "sections.json").open("x", encoding="utf8", newline="\n") as f:
            json.dump(sections, f, separators=(",", ":"))
            f.write("\n")
        with (args.out / "markers.json").open("x", encoding="utf8", newline="\n") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
    name = "remainder.tsv" if args.remainder else "surfaces.tsv"
    with (args.out / name).open("x", encoding="utf8", newline="") as f:
        writer = csv.writer(f, delimiter="\t", lineterminator="\n")
        writer.writerow(
            "setup tick deg x y z wristError axisError padError face wood cloth scarf handFace".split()
        )
        for row in sorted(records):
            writer.writerow([round(v, 8) if isinstance(v, float) else v for v in row])
    print("Recorded", len(records), "samples in", args.out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--remainder", action="store_true")
    capture(parser.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
