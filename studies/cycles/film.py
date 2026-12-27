"""Matched camera paths for the short film. Blender --background --factory-startup."""

import argparse
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import desk
import grove
import street
from core import ROOT, aim, reset


def view(scene, name, t):
    camera = scene.camera
    # A smooth dolly, not an image crop. Every frame recomputes optics and occlusion.
    a = t - 0.5
    if name == "desk":
        eye = (0.115 - 0.184 * a, -0.328 - 0.083 * a, 0.157 - 0.070 * a)
        center = (-0.009 - 0.006 * a, -0.029, 0.038)
        focus = (-0.009 + 0.086 * a, -0.050 + 0.012 * a, 0.045)
    elif name == "grove":
        eye = (0.25 - 0.51 * a, -1.275 - 0.023 * a, 0.315 + 0.115 * a)
        center = (-0.026 + 0.09 * a, 0.036, 0.163)
        focus = (0.015 + 0.18 * a, -0.116, 0.173)
    else:
        eye = (0.046 + 0.265 * a, -1.85 + 0.127 * a, 0.427 - 0.195 * a)
        center = (0.035 - 0.1 * a, 0.15, 0.316)
        focus = (-0.42, 0.074, 0.36)
    aim(camera, eye, center)
    axis = (Vector(center) - Vector(eye)).normalized()
    camera.data.dof.focus_distance = (Vector(focus) - Vector(eye)).dot(axis)


if __name__ == "__main__":
    builds = {
        "desk": (desk.build, ("flat", "mapped", "no-normal")),
        "grove": (grove.build, ("raw", "opaque", "thin")),
        "street": (street.build, ("dry", "damp", "pools", "ripples")),
    }
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--scene", required=True, choices=builds)
    p.add_argument("--mode", nargs="+", required=True)
    p.add_argument("--frames", type=int, default=144)
    p.add_argument("--step", type=int, default=1)
    p.add_argument("--first", type=int, default=0)
    p.add_argument("--stop", type=int)
    p.add_argument("--width", type=int, default=1600)
    p.add_argument("--samples", type=int, default=48)
    p.add_argument("--device", default="CPU")
    p.add_argument("--out", type=Path, default=ROOT / ".local" / "film")
    p.add_argument(
        "--resume", action="store_true", help="Skip existing files. Keep all parameters identical."
    )
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    build, modes = builds[args.scene]
    for mode in args.mode:
        if mode not in modes:
            p.error(f"{args.scene} takes {modes}")
        folder = args.out / (args.scene + "-" + mode)
        folder.mkdir(exist_ok=True, parents=True)
        scene = reset(args.width, args.samples, args.device)
        scene.render.fps = 24
        scene.render.use_persistent_data = True
        build(mode)
        for o in scene.objects:
            if o.name.startswith("Shutter"):
                o.visible_camera = False
        for i in range(args.first, args.stop or args.frames, args.step):
            file = folder / f"{i:04d}.png"
            if args.resume and file.exists():
                continue
            scene.frame_set(i + 1)
            view(scene, args.scene, i / (args.frames - 1))
            if args.scene == "street" and mode == "ripples":
                street.impact_map(i / scene.render.fps)
            scene.render.filepath = str(file.resolve())
            bpy.ops.render.render(write_still=True)
            print("Frame", args.scene, mode, i, flush=True)
