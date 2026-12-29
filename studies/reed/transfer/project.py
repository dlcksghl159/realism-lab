"""Project all leading strips, including any hidden portions. Inside Blender."""

from pathlib import Path
import sys
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_read import vectors

VIEWS = [
    ("turn", 9.031, "06"),
    ("bank", 9.265, "07"),
    ("portrait", 0, "01"),
    ("flight", 7.61, "02"),
    ("bank", 7.661443, "07"),
    ("flight", 8.666, "02"),
    ("turn", 9.045, "06"),
    ("turn", 9.71, "06"),
]


def project(sc, dst):
    data = {}
    for shot, t, code in VIEWS:
        frame = sc.render.fps * t
        sc.frame_set(int(frame), subframe=frame % 1)
        cam = next(
            x for x in sc.objects if x.type == "CAMERA" and x.name.startswith(code)
        )
        graph = bpy.context.evaluated_depsgraph_get()
        cam = cam.evaluated_get(graph)
        projection = (
            cam.calc_matrix_camera(graph, x=1920, y=1080) @ cam.matrix_world.inverted()
        )
        images = []
        for k in ("Left wing", "Right wing"):
            obj = bpy.data.objects[k].evaluated_get(graph)
            p = vectors(obj.data.vertices, "co")[:225].astype(float)
            q = np.c_[p, np.ones(len(p))] @ np.asarray(projection @ obj.matrix_world).T
            assert q[:, 3].min() > 0
            xy = q[:, :2] / q[:, 3, None]
            ids = np.arange(225).reshape(9, 25)[:-1, :-1].ravel()
            tri = np.r_[
                np.stack([ids, ids + 1, ids + 25], 1),
                np.stack([ids + 25, ids + 1, ids + 26], 1),
            ]
            images.append((xy[tri] * [1, -1] + 1) * [960, 540])
        data[f"{shot}-{t}"] = np.concatenate(images)
    np.savez(dst, **data)


if __name__ == "__main__":
    project(bpy.context.scene, Path(sys.argv[-1]))
