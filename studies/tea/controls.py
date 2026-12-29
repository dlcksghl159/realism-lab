"""Capture the prespecified celadon variants and project inspection regions."""

import json
from math import tau, cos, sin

import bpy
from bpy_extras.object_utils import world_to_camera_view
import kiln as k

VARIANTS = ["none", "uv", "shadow", "lip", "foam"]
VIEWS = ["macro", "glaze", "service"]
SEEDS = [113, 991]
W, H = 960, 540


def projections(scene):
    def at(u, v, h):
        obj = bpy.data.objects["Set"]
        coords = world_to_camera_view(
            scene, scene.camera, obj.matrix_world @ k.m((u, v, h))
        )
        return [round(W * coords.x, 4), round(H * (1 - coords.y), 4)]

    fruit, water, center = [], [], []
    for i in range(256):
        a = i * tau / 256
        r = (
            21.14
            + 0.65 * cos(3 * a)
            + 0.21 * sin(7 * a)
            + 0.21 * cos(11 * a)
            + 0.143 * sin(26 * a)
        )
        fruit.append(at(-6 + r * cos(a + 0.365), 4 + r * sin(a + 0.365), 44.38))
        water.append(at(41.1 * cos(a), 41.1 * sin(a), 44.38))
        center.append(at(20 * cos(a), 20 * sin(a), 11.7))
    return dict(fruit=fruit, water=water, center=center)


def capture(args, stage, subject, illuminate, camera):
    root = k.TEMP / ("repeat" if args.repeat else "controls")
    seeds = [4039, 6101] if args.repeat else SEEDS
    root.mkdir(exist_ok=True)
    args.width = W
    args.light = 18
    args.window = True
    args.set = args.flat = args.live = False
    args.garnish = "yuja"
    args.stop = 0
    args.samples = max(48, args.samples)
    data = dict(
        width=W,
        height=H,
        light=args.light,
        window=args.window,
        samples=args.samples,
        blender=bpy.app.version_string,
        device=args.device,
        seeds=seeds,
        variants=VARIANTS,
        views={},
    )
    for view in VIEWS:
        for variant in VARIANTS:
            args.view = view
            args.omit = variant
            scene = stage(args)
            subject(args)
            illuminate(args)
            camera(args)
            bpy.context.view_layer.update()
            positions = projections(scene)
            if view not in data["views"]:
                data["views"][view] = positions
            assert positions == data["views"][view]
            for seed in seeds:
                scene.cycles.seed = seed
                dest = root / f"{view}-{variant}-{seed}.png"
                scene.render.filepath = str(dest)
                print("TEA", dest.name, flush=True)
                bpy.ops.render.render(write_still=True)
    data["hardware"] = [
        d.name
        for d in bpy.context.preferences.addons["cycles"].preferences.devices
        if d.use
    ]
    (root / "metadata.json").write_text(
        json.dumps(data, indent=1) + "\n", encoding="utf8"
    )
    print("CUPS", len(VIEWS) * len(VARIANTS) * len(seeds))
