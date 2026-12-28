"""Import the kit in a fresh Blender process and read the evaluated mesh."""
import json
from pathlib import Path
import sys
import time

import bpy
import numpy as np


def read(path, base, quick):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    info = json.loads((base / "playback.json").read_bytes())
    scene = bpy.context.scene
    scene.render.fps = info["rate"]
    assert bpy.ops.import_scene.gltf(filepath=str(path)) == {"FINISHED"}
    groups = []
    worst = 0
    for actor in info["actors"]:
        obj = scene.objects[actor["name"] + "_coat"]
        verts = obj.data.vertices
        flat = np.empty(len(verts) * 3, dtype="f")
        verts.foreach_get("co", flat)
        xyz = flat.reshape(-1, 3)
        names = [g.name for g in obj.vertex_groups]
        indices = []
        for mark in actor["probes"]:
            x, y, z = mark["position"]
            near = np.flatnonzero(np.all(np.abs(xyz - [x, -z, y]) < 1e-6, axis=1))
            weights = {j: w for j, w in zip(mark["joints"], mark["weights"]) if w}
            for i in near:
                vertex = verts[int(i)]
                found = {names[g.group]: g.weight for g in vertex.groups if g.weight}
                if found.keys() == weights.keys():
                    delta = max(abs(found[k] - weights[k]) for k in weights)
                    if delta < 1e-6:
                        worst = max(worst, delta)
                        indices.append(int(i))
                        break
            else:
                raise ValueError(mark)
        groups.append((obj, indices))
    actions = {}
    for act in bpy.data.actions:
        channels = [
            fc
            for layer in act.layers
            for strip in layer.strips
            for slot in strip.channelbags
            for fc in slot.fcurves
        ]
        actions[act.name] = {
            "range": list(act.frame_range),
            "channels": len(channels),
            "keys": sum(len(fc.keyframe_points) for fc in channels),
            "modes": sorted({k.interpolation for fc in channels for k in fc.keyframe_points}),
        }
    data = {
        "version": bpy.app.version_string,
        "fps": scene.render.fps,
        "actions": actions,
        "weights": worst,
    }
    print(data, flush=True)
    times = info["times"]
    samples = range(len(times))
    if quick:
        samples = list(samples[::16]) + list(samples[-9:])
    result = np.empty((len(samples), sum(len(u) for _, u in groups), 3), dtype="<f4")
    start = time.perf_counter()
    for j, index in enumerate(samples):
        t = times[index]
        scene.frame_set(int(t), subframe=t % 1)
        deps = bpy.context.evaluated_depsgraph_get()
        k = 0
        for obj, indices in groups:
            mesh = obj.evaluated_get(deps)
            verts = mesh.data.vertices
            for i in indices:
                x, y, z = mesh.matrix_world @ verts[i].co
                result[j, k] = x, z, -y
                k += 1
        if j % 2000 == 100:
            print(j, round(time.perf_counter() - start, 2), flush=True)
    name = path.stem + "-blender" + ("-test" if quick else "")
    result.tofile(base / (name + ".bin"))
    if quick:
        data["samples"] = list(samples)
    (base / (name + ".json")).write_text(json.dumps(data) + "\n", encoding="utf8")


if __name__ == "__main__":
    folder = Path(__file__).resolve().parents[2] / ".local/court/kit"
    read(folder / "exchange.glb", folder, "--quick" in sys.argv)
