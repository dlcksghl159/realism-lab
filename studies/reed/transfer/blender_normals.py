"""Restore additive morph normals for the unskinned Solo GLB in Blender 4.5.

Run in a fresh background process with -- input.glb output.blend. Self
contained node graphs, attribute data and simple property drivers survive
a save and reload. This reads only the tightly packed subset in this study.
"""

import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_read import GROUPS, Y_UP, load

sys.path.insert(
    0, str(Path(__file__).resolve().parents[3] / "skills/realism-lab/scripts")
)
from normal_field import install, node as node


def vectors(path):
    raw = path.read_bytes()
    assert raw[:4] == b"glTF" and raw[16:20] == b"JSON"
    end = 20 + int.from_bytes(raw[12:16], "little")
    data = json.loads(raw[20:end])
    assert data["extras"]["model"] == "solo" and "skins" not in data

    def vec(index):
        acc = data["accessors"][index]
        view = data["bufferViews"][acc["bufferView"]]
        assert acc["type"] == "VEC3" and acc["componentType"] == 5126
        assert view["buffer"] == 0 and "byteStride" not in view
        start = end + 8 + view.get("byteOffset", 0) + acc.get("byteOffset", 0)
        return np.frombuffer(raw, "<f", 3 * acc["count"], start).reshape(-1, 3) @ Y_UP

    for mesh in data["meshes"]:
        if mesh["name"] not in GROUPS:
            continue
        (prim,) = mesh["primitives"]
        n = vec(prim["attributes"]["NORMAL"])
        directions = [
            (k, vec(t["NORMAL"]))
            for k, t in enumerate(prim["targets"], 1)
            if "NORMAL" in t
        ]
        yield mesh["name"], vec(prim["attributes"]["POSITION"]), n, directions


def fix(path):
    for name, positions, normals, directions in vectors(path):
        obj = bpy.data.objects[name]
        targets = {obj.data.shape_keys.key_blocks[k].name: d for k, d in directions}
        install(obj, positions, normals, targets)
    bpy.context.view_layer.update()


if __name__ == "__main__":
    src, dst = map(Path, sys.argv[sys.argv.index("--") + 1 :])
    assert src.suffix == ".glb" and dst.suffix == ".blend"
    if dst.exists():
        raise FileExistsError(dst)
    sc = load(src)
    fix(src)
    sc.frame_set(0)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(dst), compress=True)
