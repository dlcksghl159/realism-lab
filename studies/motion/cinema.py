"""Two short lens studies for the film. No image in these shots enters the experiment."""

import argparse
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from capture import background, fan
from core import camera, reset, aim, ROOT

FPS = 30
OUT = ROOT / ".local" / "motion" / "lens"
LENGTH = {"macro": 60, "wide": 90}


def pose(shot, t):
    t = 0.24 * t + 0.76 * (3 - 2 * t) * t * t
    if shot == "macro":
        # Move across the stamped center badge. The blade rotates behind a real wire.
        eye = (0.214 - 0.185 * t, -0.312 - 0.054 * t, 0.331 + 0.016 * t)
        center = (0.018 - 0.036 * t, -0.064, 0.263 + 0.004 * math.sin(math.pi * t))
        focus = (0.022 - 0.027 * t, -0.068, 0.264)
    else:
        eye = (0.61 - 0.42 * t, -1.064 - 0.178 * t, 0.502 - 0.116 * t)
        center = (0.038 - 0.056 * t, 0.02, 0.221 - 0.007 * t)
        focus = (0, -0.068, 0.263)
    return eye, center, focus


def render(args, shot):
    scene = reset(args.width, args.samples, args.device)
    scene.render.fps = FPS
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.38 if shot == "wide" else 0.3
    scene.render.use_persistent_data = True
    scene.cycles.use_animated_seed = False
    scene.cycles.max_bounces = 5
    scene.cycles.glossy_bounces = 3
    scene.render.image_settings.compression = 12
    scene.view_settings.exposure = -0.58
    background()
    rotor = fan.build()
    eye, center, f = pose(shot, 0.0)
    focal, stop = (77, 7.1) if shot == "macro" else (50, 3.2)
    cam = camera(eye, center, focal, stop, f)
    scene.frame_start = 1
    scene.frame_end = LENGTH[shot]
    count = LENGTH[shot]
    for i in range(-2, count + 2):
        t = i / (count - 1)
        eye, center, focus = pose(shot, t)
        aim(cam, eye, center)
        axis = (Vector(center) - Vector(eye)).normalized()
        cam.data.dof.focus_distance = (Vector(focus) - Vector(eye)).dot(axis)
        rotor.rotation_euler[1] = math.tau * (i / 72 + 0.037)
        for block, attr in (
            (rotor, "rotation_euler"),
            (cam, "location"),
            (cam, "rotation_euler"),
            (cam.data, "dof.focus_distance"),
        ):
            block.keyframe_insert(data_path=attr, frame=i + 1)
    for block in (rotor, cam, cam.data):
        for curve in block.animation_data.action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation = "LINEAR"
    directory = args.out / shot
    directory.mkdir(exist_ok=True, parents=True)
    for i in args.frames if args.frames else range(count):
        path = directory / f"{i:03d}.png"
        if args.resume and path.is_file() and path.read_bytes().endswith(b"IEND\xaeB\x60\x82"):
            continue
        if not 0 <= i < count:
            raise ValueError("Frame outside the shot")
        scene.frame_set(i + 1)
        scene.render.filepath = str(path.resolve())
        bpy.ops.render.render(write_still=True)
        print("SHOT", shot, i, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU", choices=("CPU", "CUDA", "OPTIX"))
    p.add_argument("--shots", nargs="+", default=tuple(LENGTH), choices=tuple(LENGTH))
    p.add_argument("--width", type=int, default=1600)
    p.add_argument("--samples", type=int, default=64)
    p.add_argument("--out", type=Path, default=OUT)
    p.add_argument("--frames", type=int, nargs="+")
    p.add_argument("--resume", action="store_true")
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    for shot in args.shots:
        render(args, shot)
