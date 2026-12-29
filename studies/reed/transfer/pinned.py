"""Read a reopened scene to check the actual evaluated card bindings."""

import csv
from pathlib import Path
import sys
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_read import corners, vectors
from coverts import scatter
from surface_points import direction


def verify(clock, out):
    sc = bpy.context.scene
    points = {}
    for side, name in [(1, "Left wing"), (-1, "Right wing")]:
        detail = bpy.data.objects["Coverts · " + name]
        bind, tri, _, _ = scatter(side)
        heights = np.empty(len(detail.data.vertices), dtype="f")
        detail.data.attributes["Height"].data.foreach_get("value", heights)
        bind.height = heights.astype(float)
        first = corners(bpy.data.objects[name].data)
        points[name] = (bind, tri, first, corners(detail.data))
    rows = []
    for line in clock.read_text().splitlines():
        t = float(line)
        if not 7.4 < t < 10:
            continue
        f = t * sc.render.fps
        sc.frame_set(int(f), subframe=f % 1)
        graph = bpy.context.evaluated_depsgraph_get()
        for name, (bind, tri, first, index) in points.items():
            obj = bpy.data.objects[name].evaluated_get(graph)
            held = bpy.data.objects["Coverts · " + name].evaluated_get(graph)
            x = vectors(obj.data.vertices, "co").astype(float)
            n = vectors(obj.data.corner_normals, "vector")[first].astype(float)
            p, d = bind.sample(x, n)
            flat = bind.interpolate(x)
            actual = vectors(held.data.vertices, "co").astype(float)
            got = direction(vectors(held.data.corner_normals, "vector")[index])[0]
            np.testing.assert_allclose(
                np.asarray(obj.matrix_world), np.asarray(held.matrix_world), atol=1e-6
            )
            delta = np.linalg.norm(p - actual, axis=-1) * 1000
            deg = np.degrees(np.arccos(np.clip(np.sum(got * d, axis=-1), -1, 1)))

            def area(v):
                a, b, c = (v[i] for i in tri.T)
                return np.cross(b - a, c - a)

            ref = area(flat)
            ratio = np.sum(area(actual) * ref, axis=-1) / np.sum(ref * ref, axis=-1)
            rows.append(
                dict(
                    wing=name,
                    seconds=t,
                    drift_mm=delta.max(),
                    degMax=deg.max(),
                    areaRatio=ratio.min(),
                )
            )
    with out.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys(), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    print(
        len(rows),
        "wing samples",
        max(x["drift_mm"] for x in rows),
        "mm",
        max(x["degMax"] for x in rows),
        "degrees",
        min(x["areaRatio"] for x in rows),
        "min ratio",
    )


if __name__ == "__main__":
    verify(*map(Path, sys.argv[sys.argv.index("--") + 1 :]))
