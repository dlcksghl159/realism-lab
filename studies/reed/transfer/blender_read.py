"""Inside Blender, after factory startup. Append -- input.glb times.txt out.bin."""

import sys
from pathlib import Path

import bpy
import numpy as np

GROUPS = ("Left wing", "Right wing", "Feet", "Tail", "Blink")
Y_UP = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = 120
    sc.frame_start = 0
    sc.frame_end = 1344
    result = bpy.ops.import_scene.gltf(filepath=str(path), merge_vertices=False)
    assert "FINISHED" in result
    sc.frame_set(0)
    return sc


def corners(mesh):
    # Every vertex has one authored normal, shared by all its corners.
    # If the import splits it, report the first incident loop in mesh order.
    index = np.empty(len(mesh.loops), dtype="i")
    mesh.loops.foreach_get("vertex_index", index)
    v, first = np.unique(index, return_index=True)
    np.testing.assert_array_equal(v, np.arange(len(mesh.vertices)))
    return first


def vectors(items, key):
    v = np.empty(3 * len(items), dtype="f")
    items.foreach_get(key, v)
    return v.reshape(-1, 3)


def write(sc, times, f):
    first = {k: corners(bpy.data.objects[k].data) for k in GROUPS}
    for key in GROUPS:
        mesh = bpy.data.objects[key].data
        print(
            key,
            len(first[key]),
            "custom normals",
            mesh.has_custom_normals,
            "color",
            [(a.name, a.domain) for a in mesh.color_attributes],
        )
    for t in times:
        frame = t * sc.render.fps
        sc.frame_set(int(frame), subframe=frame % 1)
        graph = bpy.context.evaluated_depsgraph_get()

        def get(name):
            return bpy.data.objects[name].evaluated_get(graph)

        head = Y_UP @ np.array(get("Head").matrix_world)[:3]
        head[:, :3] = head[:, :3] @ Y_UP.T
        head.T.astype("<f").tofile(f)
        for name in GROUPS:
            obj = get(name)
            mesh = obj.data
            pose = Y_UP @ np.array(obj.matrix_world)[:3]
            assert len(mesh.vertices) == len(first[name])
            v = vectors(mesh.vertices, "co")
            n = vectors(mesh.corner_normals, "vector")[first[name]]
            (v @ pose[:, :3].T + pose[:, 3]).astype("<f").tofile(f)
            (n @ np.linalg.inv(pose[:, :3])).astype("<f").tofile(f)


if __name__ == "__main__":
    model, clock, path = map(Path, sys.argv[sys.argv.index("--") + 1 :])
    scene = load(model)
    lines = clock.read_text().splitlines()
    with path.open("wb") as f:
        write(scene, list(map(float, lines)), f)
    print(len(lines), "samples", path.stat().st_size)
