"""Read interpolated poses and mesh locations from Blender's actual glTF importer."""

import json
import math
import struct
import sys
from array import array
from pathlib import Path

import bpy
from mathutils import Matrix


def measure(folder, sample):
    path = folder / (sample["file"] + ".glb")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = sample.get("fps", 24)
    scene.render.fps_base = 1
    scene.frame_start = 0
    scene.frame_set(0)
    assert bpy.ops.import_scene.gltf(filepath=str(path)) == {"FINISHED"}
    axes = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    inv = axes.transposed()
    objects = [scene.objects[name] for name in sample["parts"]]
    report = {"parts": {}, "fps": scene.render.fps, "vertices": 0, "faces": 0}
    for obj in objects:
        assert obj.type == "MESH"
        mesh = obj.data
        vertices = array("f", [0]) * (3 * len(mesh.vertices))
        mesh.vertices.foreach_get("co", vertices)
        report["faces"] += len(mesh.polygons)
        report["vertices"] += len(mesh.vertices)
        report["parts"][obj.name] = {
            "faces": len(mesh.polygons),
            "uv": len(mesh.uv_layers),
            "materials": len(mesh.materials),
            "colors": len(mesh.color_attributes),
        }
        with path.with_suffix("." + obj.name + ".points").open("wb") as f:
            for i in range(0, len(vertices), 3):
                x, y, z = vertices[i : i + 3]
                f.write(struct.pack("<3f", x, z, -y))
    with path.with_suffix(".poses").open("wb") as f:
        for t in sample["times"]:
            target = t * scene.render.fps
            frame = math.floor(target)
            scene.frame_set(frame, subframe=target - frame)
            for obj in objects:
                m = inv @ obj.matrix_world @ axes
                f.write(struct.pack("<16f", *(v for c in m.col for v in c)))
    return report


if __name__ == "__main__":
    folder = Path(sys.argv[sys.argv.index("--") + 1])
    report = {"build": bpy.app.version_string}
    for row in json.loads((folder / "requests.json").read_bytes()):
        report[row["file"]] = measure(folder, row)
    (folder / "import-results.json").write_text(json.dumps(report, indent=2), encoding="utf8")
