"""Take the procedural Thimble puppet from the studio to an animated glTF file.
Blender 4.5 LTS. Millimetres in geometry helpers, metres in glTF and bpy.
"""
import argparse
from collections import defaultdict
from pathlib import Path
import sys
import time

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "studio")]
from toy import Toy
import model
from felt import COLORS, JOINTS, P, WOOL, configure

STEPS = 96
MARKS = {
    "Head": {"nose": [0.02504, -0.00486, 0.0]},
    **{
        "Boot " + side: {
            "sole": [0.00312, 0, 0],
            "front": [0.01131, 0, 0],
            "back": [-0.00507, 0, 0],
        } for side in ("Near", "Far")
    },
}
# X stays forward. Model Z becomes up. The side lens looks from +Z in glTF.
BASIS = np.array([[1., 0, 0], [0, 0, 1], [0, -1, 0]])
GROUP = {
    "Crown": "Head", "Eye Near": "Head", "Eye Far": "Head",
    "Spindle": "Pack", "Needle": "Pack",
    "Pocket Port": "Chest", "Pocket Starboard": "Chest",
}


def normalized(data):
    norms = np.linalg.norm(data, axis=1, keepdims=True)
    if norms.min() < 1e-9:
        raise ValueError("Zero-length normal")
    return data / norms


def channels(action, phase):
    model.set_pose(action, phase)
    result = {}
    for key, node in JOINTS.items():
        x, y, z = node.location
        w, i, j, k = node.rotation_euler.to_quaternion()
        result[key] = ([x, z, -y], [i, k, -j, w])
    return result


def animation(scene, policy, cover):
    base = channels("rest", 0)
    for key, obj in JOINTS.items():
        scene.joint(key, obj.parent.name if obj.parent else None, base[key], MARKS.get(key))
    samples = []
    shared = set()
    for name, duration in [("Run", 0.4), ("Rest", 1.6)]:
        keys = [channels(name.lower(), step / STEPS) for step in range(STEPS)]
        keys.append(keys[0])
        for part in GROUP:
            if not all(key[part] == base[part] for key in keys):
                raise ValueError("Moving piece in occlusion group " + part)
        samples.append((name, np.linspace(0, duration, STEPS + 1), keys))
        # Preserve the channels the other clip could have changed. For the study
        # we can also include just the two feet, just the other nodes, or neither.
        for obj, value in base.items():
            if policy not in ("both", "feet" if obj.startswith("Boot ") else "upper"):
                continue
            for axis, path in enumerate(["translation", "rotation"]):
                if any(key[obj][axis] != value[axis] for key in keys):
                    shared.add((obj, path))
    for name, clock, keys in samples:
        scene.clip(name, clock, keys, shared)
    # A thumbnail between heel strikes. Pull the chest back 1.30 mm for the
    # display pose. No animation key or elapsed time changes with this choice.
    if cover != "rest":
        pose = channels("run", 10 / 24)
        if cover == "launch":
            pose["Chest"][0][0] = .00245
        for key, (translation, quaternion) in pose.items():
            node = scene.g["nodes"][scene.joints[key]]
            node.update(translation=translation, rotation=quaternion)
    channels("rest", 0)
    bpy.context.view_layer.update()


def read(rows, prop, size=3, kind=np.float32):
    data = np.empty(len(rows) * size, dtype=kind)
    rows.foreach_get(prop, data)
    return data.reshape(-1, size)


def transformed(a, matrix):
    return a @ matrix[:3, :3].T + matrix[:3, 3]


def pieces():
    deps = bpy.context.evaluated_depsgraph_get()
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        owner = obj.parent
        while owner and owner.name not in JOINTS:
            owner = owner.parent
        if not owner:
            raise ValueError(obj.name)
        node = obj.evaluated_get(deps)
        mesh = node.data
        mesh.calc_loop_triangles()
        key = node.active_material.name
        relative = np.array(owner.matrix_world.inverted() @ node.matrix_world)
        if not np.allclose(relative[:3, :3].T @ relative[:3, :3], np.eye(3), atol=1e-5):
            raise ValueError("Unbaked scale on " + obj.name)
        pos = read(mesh.vertices, "co").astype(np.float64)
        tint = mesh.color_attributes.get("Tint")
        colors = np.tile(COLORS[key][:3], (len(pos), 1))
        if tint is not None:
            colors *= read(tint.data, "color", size=4)[:, :3]
        loop = read(mesh.loop_triangles, "loops", kind=np.int32)
        point = read(mesh.loop_triangles, "vertices", kind=np.int32).ravel()
        norm = read(mesh.corner_normals, "vector")[loop.ravel()]
        if np.any(np.linalg.norm(norm, axis=1) < .5):
            raise ValueError("Missing normals on " + obj.name)
        # Keep bevel creases and weighted normals. Include the source point in the key.
        _, order, remap = np.unique(
            np.c_[point, np.rint(norm * 1e6).astype(np.int32)],
            axis=0, return_index=True, return_inverse=True,
        )
        ids = point[order]
        p = transformed(pos[ids], relative)
        n = normalized(norm[order] @ relative[:3, :3].T)
        yield owner.name, key, p, n, colors[ids], remap.reshape(-1, 3)


def hemisphere(points, normals, tree, rays):
    # Stratified cosine-weighted directions, spun around each local normal.
    seed = np.sin(points @ np.array([13.461, 23.677, 17.721])) * 37411.9
    spin = (seed % 1) * (2 * np.pi)
    base = np.eye(3)[np.argmin(np.abs(normals), axis=1)]
    horizontal = normalized(np.cross(base, normals))
    vertical = np.cross(normals, horizontal)
    starts = [Vector(v) for v in (points + .028 * normals)]
    obscured = np.zeros(len(points))
    for step in range(rays):
        rr = (step + .5) / rays
        angle = spin + step * 2.39996323
        dirs = np.sqrt(1.-rr) * normals + np.sqrt(rr) * (
            np.cos(angle)[:, None] * horizontal + np.sin(angle)[:, None] * vertical
        )
        for i, (start, direction) in enumerate(zip(starts, dirs)):
            distance = tree.ray_cast(start, Vector(direction), 6.)[3]
            if distance is not None:
                obscured[i] += (1 - distance / 6.) ** 1.5
    return 1. - .71 * obscured / rays


def ambient(segments, rays):
    # Bake occlusion only across parts that cannot move relative to one another.
    by_group = defaultdict(list)
    for part, pack in segments.items():
        key = GROUP.get(part, part)
        local = np.array(JOINTS[key].matrix_world.inverted() @ JOINTS[part].matrix_world)
        for material, (p, n, color, faces) in pack.items():
            by_group[key].append((1000 * transformed(p, local),
                                  normalized(n @ local[:3, :3].T), color, faces))
    for key, pieces in by_group.items():
        points = np.concatenate([p for p, _, _, _ in pieces])
        normals = np.concatenate([n for _, n, _, _ in pieces])
        offsets = np.cumsum([0] + [len(item[0]) for item in pieces])
        faces = np.concatenate([f + off for (_, _, _, f), off in zip(pieces, offsets)])
        tree = BVHTree.FromPolygons(points.tolist(), faces.tolist(), all_triangles=True)
        light = hemisphere(points, normals, tree, rays)
        for (_, _, c, _), offset in zip(pieces, offsets):
            c *= light[offset:offset + len(c), None]
        print("Ambient", key, len(points), round(float(np.mean(light)), 3), flush=True)


def pack(scene, rays):
    groups = defaultdict(lambda: defaultdict(list))
    fibers = defaultdict(list)
    for obj, mat, _, settings in WOOL:
        fibers[mat].append(settings[1])
    for part, material, p, n, c, f in pieces():
        groups[part][material].append((p, n, c, f))
    segments = defaultdict(dict)
    for part, arrangements in groups.items():
        for material, pieces_here in arrangements.items():
            p, n, c = (np.concatenate([piece[k] for piece in pieces_here]) for k in range(3))
            offsets = np.cumsum([0] + [len(piece[0]) for piece in pieces_here])
            f = np.concatenate([piece[3] + offset for piece, offset in zip(pieces_here, offsets)])
            if material not in scene.mats:
                m = P[material]
                lengths = fibers.get(material)
                scene.material(material, m.roughness, m.metallic,
                               float(np.mean(lengths)) if lengths else None)
            segments[part][material] = (p, n, c, f)
    if rays:
        ambient(segments, rays)
    for joint, values in segments.items():
        scene.shape(joint, [(k, (p @ BASIS.T, n @ BASIS.T, c, f))
                            for k, (p, n, c, f) in values.items()])


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--out", type=Path, required=True)
    args.add_argument("--rays", type=int, default=64)
    args.add_argument("--cover", choices=("launch", "run", "rest"), default="launch")
    args.add_argument("--tracks", choices=("both", "feet", "upper", "sparse"), default="both")
    options = args.parse_args(sys.argv[sys.argv.index("--") + 1:])
    if options.out.exists():
        raise FileExistsError(options.out)
    if not 0 <= options.rays <= 512:
        raise ValueError("Choose 0 through 512 rays")
    start = time.perf_counter()
    configure(13, 64, "CPU")
    model.make("full")
    scene = Toy()
    if options.cover != "rest" and options.tracks != "both":
        raise ValueError("Partial clips require the rest cover")
    animation(scene, options.tracks, options.cover)
    pack(scene, options.rays)
    data = scene.glb()
    options.out.parent.mkdir(exist_ok=True, parents=True)
    with options.out.open("xb") as f:
        f.write(data)
    print("Parts, primitives, vertices, triangles, bytes, duration")
    print(len(scene.g["meshes"]), scene.lines, scene.vertices, scene.triangles, len(data),
          round(time.perf_counter() - start, 2))


if __name__ == "__main__":
    main()
