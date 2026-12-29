"""Extract joined, Y-up, millimetre vertex streams. Runs in Blender."""

import json
from collections import defaultdict

import bpy
import numpy as np

import garden
import kiln as k
from kiln import M, TEMP, core

WORLD = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], dtype=np.float64)


def chain(o):
    result = []
    while o:
        result.insert(0, o.name.split(".")[0])
        o = o.parent
    return result


def piece(o):
    path = chain(o)
    root = path[0]
    if root == "Service":
        return {
            "Twelve folds": "stand",
            "Cloud cup": "cup",
            "Amber": "tea",
            "Edge bubbles": "foam",
            "Yuja": "yuja",
            "Peppermint": "mint",
            "Chrysanthemum": "bloom",
        }[path[-1] if len(path) < 3 else path[2]]
    return {
        "Tea table": "table",
        "Turned walnut": "tray",
        "Bojagi": "wrap",
        "Fruit boat": "dish",
        "Tea caddy": "caddy",
        "Teapot": "pot",
        "Spoon": "spoon",
        "Loose tea": "leaves",
    }[root]


def material_table():
    table = {}
    for tag, mat in M.items():
        bs = core.principled(mat)

        def value(name):
            return bs.inputs[name].default_value

        table[tag] = dict(
            tint=list(value("Base Color"))[:3],
            rough=value("Roughness"),
            metal=value("Metallic"),
            ior=value("IOR"),
        )
    return table


def values(objects, name, n, dtype=np.float32):
    a = np.empty(n * len(objects), dtype=dtype)
    objects.foreach_get(name, a)
    return a.reshape(-1, n)


def get(o):
    mesh = o.data
    mesh.calc_loop_triangles()
    v = values(mesh.vertices, "co", 3)
    m = np.asarray(o.matrix_world)
    world = WORLD @ m[:3, :3]
    p = (v @ world.T + WORLD @ m[:3, 3]) * 1000
    assert np.linalg.det(world) > 0
    # All surfaces here are smooth or planar. Split the UV seam without splitting its normal.
    n = values(mesh.vertices, "normal", 3) @ np.linalg.inv(world)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    idx = values(mesh.loops, "vertex_index", 1, np.int32).ravel()
    tri = values(mesh.loop_triangles, "loops", 3, np.int32)
    slots = values(mesh.loop_triangles, "material_index", 1, np.int32).ravel()
    uv = np.zeros((len(idx), 2))
    if mesh.uv_layers:
        uv = values(mesh.uv_layers[0].data, "uv", 2)
    if o.name == "Tea table":
        uv = uv * 2.1818 + [0.12, 0.174]
    vertex = np.column_stack((p[idx], n[idx], uv)).astype(np.float32)
    assert np.isfinite(vertex).all()
    return vertex, tri, slots


def write():
    # Each garnish is a distinct mesh at the same waterline. Keep bubbles at the peel separate.
    k.GROUP = bpy.data.objects["Set"]
    for kind in ("mint", "bloom"):
        garden.infusion(kind)
    k.GROUP = None
    bpy.context.view_layer.update()
    pot = bpy.data.objects["Teapot"]
    root = pot.matrix_world
    lip = root @ k.m(tuple(pot["lip_mm"]))
    info = dict(
        origin=(WORLD @ np.asarray(root.translation) * 1000).tolist(),
        lip=(WORLD @ np.asarray(lip) * 1000).tolist(),
        angle=pot.rotation_euler.z,
        liquid=83.68,
        materials=material_table(),
        parts=[],
    )
    info["lights"] = []
    for label in ("Window", "Silk"):
        o = bpy.data.objects[label]
        axes = WORLD @ np.asarray(o.matrix_world)[:3, :]
        info["lights"].append(
            dict(
                center=(axes[:, 3] * 1000).tolist(),
                width=(axes[:, 0] * o.data.size * 1000).tolist(),
                height=(axes[:, 1] * o.data.size_y * 1000).tolist(),
                watts=o.data.energy,
                color=list(o.data.color),
            )
        )
    rev = {m.name: key for key, m in M.items()}
    batches = defaultdict(list)
    for o in bpy.context.scene.objects:
        if o.type != "MESH":
            continue
        kind = piece(o)
        data, tri, slots = get(o)
        for i, m in enumerate(o.data.materials):
            pick = tri[slots == i]
            if not len(pick):
                continue
            faces = data[pick]
            if kind == "foam":
                near = (faces[:, :, [0, 2]].mean(1) ** 2).sum(1) < 34**2
                batches[("pearl", rev[m.name])].append(faces[near])
                faces = faces[~near]
            batches[(kind, rev[m.name])].append(faces)
    arrays = {}
    points = triangles = 0
    for (kind, tag), data in sorted(batches.items()):
        flat = np.concatenate(data, axis=0).reshape(-1, 8)
        # Stable remap in corner order keeps the input reproducible before cache optimization.
        unique, index, ids = np.unique(
            flat, axis=0, return_index=True, return_inverse=True
        )
        sort = np.argsort(index)
        v = unique[sort]
        t = np.argsort(sort)[ids.ravel()].reshape(-1, 3).astype(np.uint32)
        key = str(len(info["parts"]))
        arrays["v" + key] = v
        arrays["t" + key] = t
        info["parts"].append(
            dict(kind=kind, material=tag, vertices=len(v), triangles=len(t))
        )
        points += len(v)
        triangles += len(t)
    dest = TEMP / "play"
    dest.mkdir(parents=True, exist_ok=True)
    np.savez(dest / "service.npz", **arrays)
    (dest / "service.json").write_text(
        json.dumps(info, indent=1) + "\n", encoding="utf8"
    )
    print("SERVICE", len(batches), points, triangles, "lip", info["lip"], flush=True)
