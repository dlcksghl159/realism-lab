"""Cast an independent grid onto the toy without the extra threads.

Run from Blender with --dir OUTPUT. Azimuth 0, horizontal extent 128 mm,
depth axis +Y, camera centred at X=-7 and Z=47. One byte per labelled ray.
"""
import sys
import zlib
from pathlib import Path

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from show import configure, options
from felt import unit, WOOL
import model

K = 384
STEPS = range(1, 24, 2)


def zone(obj):
    names = []
    p = obj
    while p:
        names.append(p.name.split(".")[0])
        p = p.parent
    if "Eye Near" in names or "Eye Far" in names:
        return 1 if names[0] in ("Amber", "Glass", "Rim") else 6
    if "Crown" in names:
        return 3
    if "Head" in names:
        return 4
    if "Boot Near" in names or "Boot Far" in names:
        return 5
    if "Rim" in names and "Chest" in names and "Pack" not in names:
        return 2
    return 6


def silhouette(step):
    model.set_pose("run", step/24)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    vertices, faces, ids = [], [], []
    start = 0
    felt = {item[0] for item in WOOL}
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH" or obj.hide_render:
            continue
        item = obj.evaluated_get(deps)
        g = item.data
        g.calc_loop_triangles()
        xyz = np.empty(3*len(g.vertices), dtype=np.float32)
        index = np.empty(3*len(g.loop_triangles), dtype=np.int32)
        g.vertices.foreach_get("co", xyz)
        g.loop_triangles.foreach_get("vertices", index)
        world = np.array(item.matrix_world)
        vertices.append((xyz.reshape(-1,3) @ world[:3,:3].T + world[:3,3])/unit)
        faces.append(index.reshape(-1,3) + start)
        start += len(g.vertices)
        # Bit 3 marks a piece that will receive generated fibres in the paired view.
        ids.extend([zone(obj) + (8 if obj in felt else 0)]*len(g.loop_triangles))
    bvh = BVHTree.FromPolygons(np.vstack(vertices).tolist(), np.vstack(faces).tolist(), all_triangles=True)
    out = bytearray()
    for j in range(K):
        z = 111 - (j+.5)*128/K
        for i in range(K):
            x = -71 + (i+.5)*128/K
            tri = bvh.ray_cast((x,-380,z), (0,1,0), 500)[2]
            out.append(ids[tri] if tri is not None else 0)
    return out


if __name__ == "__main__":
    args = options()
    configure(13, 1, "CPU")
    model.make("full")
    args.dir.mkdir(parents=True, exist_ok=True)
    shots = bytearray()
    for frame in STEPS:
        view = silhouette(frame)
        print(frame, [view.count(k)+view.count(k+8) for k in range(7)], flush=True)
        shots.extend(view)
    with (args.dir/"parts.bin").open("xb") as f:
        f.write(zlib.compress(shots, 9))
