"""Check toe contact on both a placed willow mesh and a wrong rotation."""

from pathlib import Path
import csv
import sys

import bpy
from mathutils.bvhtree import BVHTree
import numpy as np

TOES = np.array([322 + i * 534 + side * 2458 for side in (0, 1) for i in range(4)])
TIMES = (
    0,
    1.32,
    4.58,
    7.54,
    7.55,
    7.559,
    7.568,
    7.59,
    9.705,
    9.73,
    9.74,
    9.75,
    9.93,
    10.8,
    11.2,
)


def surface(inverted):
    obj = bpy.data.objects["Willow · grip"]
    mesh = obj.data
    vertices = [obj.matrix_world @ v.co for v in mesh.vertices]
    if inverted:
        for v in vertices:
            v.y *= -1
            v.z *= -1
    tri = [p.vertices[:] for p in mesh.polygons]
    return BVHTree.FromPolygons(vertices, tri, all_triangles=True)


def gaps(tree, points):
    def distance(p):
        nearest, n, _, _ = tree.find_nearest(p)
        return (p - nearest).dot(n) * 1000

    return np.array([distance(p) for p in points])


def check(sc, label, dst):
    correct = surface(False)
    inverse = surface(True)
    rows = []
    for t in TIMES:
        f = t * sc.render.fps
        sc.frame_set(int(f), subframe=f % 1)
        feet = bpy.data.objects["Feet"].evaluated_get(
            bpy.context.evaluated_depsgraph_get()
        )
        v = feet.data.vertices
        assert len(v) == 4916
        for j, start in enumerate(TOES):
            # Each of the 34 rings carries ten unique points plus a seam.
            points = [
                feet.matrix_world @ v[int(i)].co for i in range(start, start + 374)
            ]
            for title, tree in [("willow", correct), ("inverted", inverse)]:
                if title == "inverted" and t not in (0, 7.55, 9.74, 11.2):
                    continue
                d = gaps(tree, points).reshape(34, 11)[:, :-1].min(1)
                rows.append(
                    dict(
                        rig=label,
                        branch=title,
                        seconds=t,
                        foot=j // 4,
                        toe=j % 4,
                        min_mm=round(float(d.min()), 6),
                        median_mm=round(float(np.median(d)), 6),
                        max_mm=round(float(d.max()), 6),
                        rings_within_0_1mm=int(np.sum(abs(d) <= 0.1)),
                    )
                )
    with dst.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys(), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    for key in ["willow", "inverted"]:
        standing = [
            r
            for r in rows
            if r["branch"] == key and r["seconds"] in (0, 7.55, 9.74, 11.2)
        ]
        print(
            key,
            "resting",
            len(standing),
            "minimum",
            min(r["min_mm"] for r in standing),
            "median range",
            min(r["median_mm"] for r in standing),
            max(r["median_mm"] for r in standing),
            "rings in band",
            sum(r["rings_within_0_1mm"] for r in standing),
            "/",
            len(standing) * 34,
        )
    assert all(
        abs(row["median_mm"]) < 0.1
        for row in rows
        if row["branch"] == "willow"
        and (row["seconds"] <= 7.55 or row["seconds"] >= 9.74)
    )


if __name__ == "__main__":
    check(bpy.context.scene, "solo", Path(sys.argv[-1]))
