"""Read all bird vertices after evaluation. Measure the smallest screen margins."""

import csv
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_read import vectors


PARTS = (
    "Head",
    "Blink",
    "Breast",
    "Tail",
    "Feet",
    "Left wing",
    "Right wing",
    "Coverts · Left wing",
    "Coverts · Right wing",
)


def verify(sc, dest):
    width, height = sc.render.resolution_x, sc.render.resolution_y
    assert (width, height, sc.render.resolution_percentage) == (1920, 1080, 100)
    assert sc.camera.name == "00   Return"
    assert len(bpy.data.texts) == 1 and not bpy.data.texts[0].use_module
    assert not bpy.utils.blend_paths(packed=False)
    assert not bpy.data.libraries
    assert all(img.packed_file for img in bpy.data.images)
    assert sc.frame_start == 0 and sc.frame_end == 1344 and sc.render.fps == 120
    assert all(not sc.objects[k].hide_render for k in PARTS)
    assert all(not c.hide_render for c in bpy.data.collections)
    rows = np.full((len(PARTS), 4), np.inf)
    frames = np.zeros_like(rows, dtype=int)
    for i in range(1345):
        sc.frame_set(i)
        graph = bpy.context.evaluated_depsgraph_get()
        cam = sc.camera.evaluated_get(graph)
        projection = (
            cam.calc_matrix_camera(graph, x=width, y=height)
            @ cam.matrix_world.inverted()
        )
        for j, k in enumerate(PARTS):
            obj = sc.objects[k].evaluated_get(graph)
            p = vectors(obj.data.vertices, "co")
            m = np.asarray(projection @ obj.matrix_world)
            q = p @ m[:, :3].T + m[:, 3]
            assert np.all(q[:, 3] > np.abs(q[:, 2])), (i, k, "depth")
            x, y = q[:, 0] / q[:, 3], q[:, 1] / q[:, 3]
            gap = np.array([1 + x.min(), 1 - x.max(), 1 - y.max(), 1 + y.min()]) * [
                width / 2,
                width / 2,
                height / 2,
                height / 2,
            ]
            assert np.all(gap > 0), (i, k, gap)
            frames[j, gap < rows[j]] = i
            rows[j] = np.minimum(rows[j], gap)
    with dest.open("w", newline="", encoding="utf-8") as fh:
        out = csv.writer(fh, lineterminator="\n")
        out.writerow(
            (
                "part",
                "left_px",
                "right_px",
                "top_px",
                "bottom_px",
                "left_frame",
                "right_frame",
                "top_frame",
                "bottom_frame",
            )
        )
        for k, values, f in zip(PARTS, rows, frames):
            out.writerow([k, *[f"{x:.2f}" for x in values], *f])
    print("1345 frames, tightest margin along each edge", np.min(rows, axis=0))


if __name__ == "__main__":
    verify(bpy.context.scene, Path(sys.argv[-1]))
