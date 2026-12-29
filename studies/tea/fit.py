"""Inspect contact between individual props, before any runtime batching, in mm."""

from mathutils import Vector
from mathutils.bvhtree import BVHTree
from itertools import combinations
import bpy

DIAGNOSTIC = False


def nested(item):
    return [leaf for leaf in [item, *item.children_recursive] if leaf.type == "MESH"]


def shell(item):
    points, faces = [], []
    for leaf in nested(item):
        base = len(points)
        transform = leaf.matrix_world
        points.extend([1000 * (transform @ p.co) for p in leaf.data.vertices])
        leaf.data.calc_loop_triangles()
        faces.extend(
            [tuple(base + i for i in p.vertices) for p in leaf.data.loop_triangles]
        )
    a, b = [Vector([f(q) for q in zip(*points)]) for f in (min, max)]
    tree = BVHTree.FromPolygons(points, faces, all_triangles=True)
    return item.name, a, b, tree


def inspect(items, quiet=False):
    failures = 0
    surfaces = []
    for item in items:
        name, a, b, tree = shell(item)
        if not quiet:
            print(name, *("%.2f:%.2f" % p for p in zip(a, b)))
        surfaces.append((name, tree))
    for (m, a), (n, b) in combinations(surfaces, 2):
        count = len(a.overlap(b))
        if count:
            print("meet", m, n, count)
            failures += 1
    print("Pairs", len(surfaces) * (len(surfaces) - 1) // 2, "overlaps", failures)
    return failures


def report():
    bpy.context.view_layer.update()
    print("SEPARATION")
    inspect(
        [
            o
            for o in bpy.context.scene.objects
            if not o.parent and o.type in ("EMPTY", "MESH")
        ]
    )
    if bowl := bpy.data.objects.get("Fruit boat"):
        print("FRUIT")
        assert inspect(list(bowl.children)) == 0
    if loose := bpy.data.objects.get("Loose tea"):
        print("LEAVES")
        assert inspect([bpy.data.objects["Spoon"], *loose.children], True) == 0
    print("DONE")


def triangles(item):
    import numpy as np

    data = []
    for leaf in nested(item):
        mesh = leaf.data
        mesh.calc_loop_triangles()
        xyz = np.empty(len(mesh.vertices) * 3, dtype=np.float32)
        faces = np.empty(len(mesh.loop_triangles) * 3, dtype=np.int32)
        mesh.vertices.foreach_get("co", xyz)
        mesh.loop_triangles.foreach_get("vertices", faces)
        matrix = np.asarray(leaf.matrix_world, dtype=float)
        v = xyz.reshape(-1, 3) @ matrix[:3, :3].T + matrix[:3, 3]
        data.append(v[faces].reshape(-1, 3, 3) * 1000)
    return np.concatenate(data)


def settle(floor, items, quiet=False):
    """Find first contact along world Z. Props have upright, unscaled parents."""
    import numpy as np
    import sys
    from kiln import ROOT

    sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
    from seat import seat

    bpy.context.view_layer.update()
    if DIAGNOSTIC:
        print("BEFORE", floor.name)
        inspect([floor, *items], True)
    support = triangles(floor)
    for item in items:
        data = triangles(item)
        hit = seat(support, data, up=(0, 0, 1), clearance=0.019)
        if not hit:
            raise RuntimeError(item.name)
        item.location[2] += hit["distance"] * 0.001
        if not quiet:
            print(
                "DROP",
                item.name,
                "%.4f" % (1000 * item.location[2]),
                "at",
                *(round(v, 3) for v in hit["surface"]),
                flush=True,
            )
        support = np.concatenate((support, data + np.asarray(hit["translation"])))
    bpy.context.view_layer.update()
