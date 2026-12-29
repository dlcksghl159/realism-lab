"""Verify Blender's actual evaluated mesh. Run with Blender 4.5 LTS in background."""

import json
import sys
from pathlib import Path
from types import SimpleNamespace

import bpy
import numpy as np
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TEMP = ROOT / ".local/tea/play"
TEMP.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(HERE))
from atelier import core, illuminate
from kiln import m


def xyz(point):
    return [point.x, point.z, -point.y]


def gltf(v):
    return Vector((v[0], -v[2], v[1]))


def choose(clip):
    for o in [*bpy.data.objects, *bpy.data.shape_keys]:
        data = o.animation_data
        if not data:
            continue
        take = next(
            s for t in data.nla_tracks for s in t.strips if s.action.name == clip
        )
        data.use_nla = False
        data.action = take.action
        data.action_slot = take.action_slot


def main():
    args = sys.argv[sys.argv.index("--") + 1 :]
    render = "--render" in args
    scene = core.reset(1280, 48, "OPTIX" if "--gpu" in args else "CPU")
    scene.render.fps = 60
    scene.frame_start = 0
    scene.frame_end = 181
    before = "--before" in args
    tag = "before" if before else "blender"
    path = ROOT / ("dist/yuja-before.glb" if before else "dist/yuja-house.glb")
    with path.open("rb") as src:
        src.seek(12)
        count = int.from_bytes(src.read(4), "little")
        src.seek(20)
        info = json.loads(src.read(count))
    lip = gltf(info["extras"]["lip"])
    incoming = bpy.ops.import_scene.gltf(
        filepath=str(path), import_pack_images=True, merge_vertices=False
    )
    assert incoming == {"FINISHED"}
    if render:
        scene.render.film_transparent = False
        core.sky("artist_workshop", 0.186, 2.18)
        illuminate(SimpleNamespace(light=19, window=False))
        # Narrow reflection card to trace the edge of the stream during the lift.
        core.area(
            "Pane",
            (0.034, 0.175, 0.191),
            (-0.03, 0.011, 0.118),
            0.029,
            0.641,
            (1, 0.852, 0.679),
            0.215,
        )
    objects = bpy.data.objects
    assert len([o for o in scene.objects if o.type == "MESH"]) == 17
    jet = objects["Jet"]
    keys = jet.data.shape_keys
    assert len(keys.key_blocks) == 9
    variations = ["Yuja slice", "Peel bubbles", "Chrysanthemum", "Peppermint"]
    actions = ["Pour Yuja", "Pour Mint", "Pour Bloom"]
    assert {a.name for a in bpy.data.actions} == set(actions)
    assert len(bpy.data.scenes) == 1
    flags = []
    for action in actions[::-1]:
        choose(action)
        scene.frame_set(81)
        flags.append([action] + [objects[k].scale.x > 0.5 for k in variations])
    report = {"engine": bpy.app.version_string, "flags": flags, "samples": []}
    graph = bpy.context.evaluated_depsgraph_get()
    stream = []
    angle = []
    for i in range(181):
        scene.frame_set(i)
        p = objects["Kettle"].matrix_world @ lip
        item = jet.evaluated_get(graph)
        points = np.empty(3 * len(item.data.vertices), dtype="f")
        item.data.vertices.foreach_get("co", points)
        xyzs = points.reshape((-1, 3))[:, [0, 2, 1]] * [1, 1, -1]
        stream.append(xyzs.astype("<f4"))
        if 81 <= i <= 111:
            body = points.reshape((34, 18, 3))[1:-1]
            rays = body - body.mean(axis=1, keepdims=True)
            rays /= np.linalg.norm(rays, axis=-1, keepdims=True)
            norms = np.empty_like(points)
            item.data.vertices.foreach_get("normal", norms)
            angle.append((rays * norms.reshape((34, 18, 3))[1:-1]).sum(axis=-1))
        report["samples"].append(
            {
                "lip": xyz(p),
                "height": objects["Yuja slice"].matrix_world.translation.z,
                "weights": [k.value for k in keys.key_blocks[1:]],
            }
        )
    dots = np.stack(angle)
    report["shading"] = {
        "frames": [81, 111],
        "tested": dots.size,
        "inward": int((dots < 0).sum()),
        "mean": round(float(dots.mean()), 6),
        "minimum": round(float(dots.min()), 6),
        "ring28at87": round(float(dots[6, 27].mean()), 6),
    }
    print("NORMALS", report["shading"], flush=True)
    (TEMP / (tag + ".json")).write_text(json.dumps(report), encoding="utf8")
    (TEMP / (tag + ".bin")).write_bytes(np.array(stream, dtype="<f4").tobytes())
    print("BLENDER CHECK", report["engine"], flags, np.array(stream).shape, flush=True)
    if render:
        for k, frame, eye, target, focus, focal in [
            ("Yuja", 180, (-92, -577, 407), (-50, 23, 63), (0, 5, 84), 51),
            ("Mint", 87, (-55, -612, 422), (-55, 23, 133), (-15, 17, 122), 43),
            ("Bloom", 155, (89, -167, 260), (0, 0, 78), (0, 0, 85), 67),
        ]:
            if before and k != "Mint":
                continue
            choose("Pour " + k)
            scene.frame_set(frame)
            core.camera(m(eye), m(target), focal, 10, m(focus))
            scene.render.filepath = str(
                TEMP / (("before-" if before else "import-") + k + ".png")
            )
            bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
