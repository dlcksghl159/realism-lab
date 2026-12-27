"""Render a controlled rolling tire comparison with an original steel wheel and workshop."""

import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "cycles"), str(HERE.parent / "motion")]
from core import ROOT, aim, camera, model, reset, obj
from roll import Track
import garage
import rim


def build():
    initial = set(bpy.context.scene.objects)
    wheel = model("old_tyre")
    coords = [o.matrix_world @ v.co for o in wheel if o.type == "MESH" for v in o.data.vertices]
    trace = Track([(p.x, p.z) for p in coords])
    if abs(trace.radius - 0.30) > 0.0001:
        raise ValueError("Unexpected tire dimensions")
    rim.rim()
    group = obj("Axle", None)
    for ob in set(bpy.context.scene.objects) - initial - {group}:
        if ob.parent is None:
            ob.parent = group
    return group, trace


def pose(trace, t, mode, close):
    # One half-turn, from minus 90° to plus 90°. Horizontal motion is identical in each view.
    a = math.pi * (t - 0.5)
    x = trace.travel(a)
    contact, z = trace.contact(a)
    _, boxed = trace.contact(a, True)
    y = {"mesh": z, "box": boxed, "radius": trace.radius}[mode]
    if close:
        eye = (x + 0.42, -0.756, 0.109)
        target = (x + 0.024, 0, 0.097)
        focus = (x, -0.039, 0.043)
    else:
        eye = (x + 0.996 - 0.822 * t, -1.642 - 0.194 * t, 0.478 - 0.262 * t)
        target = (x + 0.036, 0, 0.356)
        focus = (x, -0.066, 0.276)
    return (
        (x, 0, y),
        a,
        eye,
        target,
        focus,
        dict(
            roll=a,
            center_x=x,
            touch_x=x + contact,
            exact=z,
            box=boxed,
            radius=trace.radius,
            height=y,
            gap=y - z,
        ),
    )


def shoot(args):
    scene = reset(args.width, args.samples, args.device)
    scene.render.fps = 30
    scene.render.use_persistent_data = True
    scene.render.use_motion_blur = False
    scene.render.dither_intensity = 0.0
    scene.cycles.use_animated_seed = False
    scene.cycles.max_bounces = 5
    scene.cycles.glossy_bounces = 3
    scene.render.image_settings.compression = 10
    scene.view_settings.exposure = -0.57
    garage.build()
    wheel, trace = build()
    close = args.shot == "contact"
    position, angle, eye, center, focus, meta = pose(trace, 0, "mesh", close)
    cam = camera(eye, center, 66 if close else 44, 5.6 if close else 3.2, focus)
    cam.data.sensor_width = 36
    count = 91
    for i in args.frames or range(count):
        if not 0 <= i < count:
            raise ValueError("Frame index")
        for mode in args.modes:
            dest = args.out / args.shot / mode
            dest.mkdir(parents=True, exist_ok=True)
            path = dest / f"{i:03d}.png"
            record = dest / f"{i:03d}.json"
            if args.resume and path.exists() and record.exists():
                if path.read_bytes().endswith(b"IEND\xaeB\x60\x82"):
                    continue
            position, angle, eye, center, focus, meta = pose(trace, i / (count - 1), mode, close)
            wheel.location = position
            wheel.rotation_euler[1] = angle
            aim(cam, eye, center)
            axis = (Vector(center) - Vector(eye)).normalized()
            cam.data.dof.focus_distance = (Vector(focus) - Vector(eye)).dot(axis)
            scene.render.filepath = str(path.resolve())
            bpy.ops.render.render(write_still=True)
            meta.update(
                frame=i,
                mode=mode,
                shot=args.shot,
                eye=eye,
                target=center,
                focus=focus,
                width=args.width,
                samples=args.samples,
            )
            record.write_bytes((json.dumps(meta, indent=2) + "\n").encode())
            print("WHEEL", mode, i, meta["gap"], flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--shot", choices=("track", "contact"), default="track")
    p.add_argument("--modes", nargs="+", choices=("mesh", "box", "radius"), default=["mesh", "box"])
    p.add_argument("--width", type=int, default=1600)
    p.add_argument("--samples", type=int, default=48)
    p.add_argument("--frames", type=int, nargs="+")
    p.add_argument("--device", choices=("CPU", "CUDA", "OPTIX"), default="CPU")
    p.add_argument("--out", type=Path, default=ROOT / ".local" / "ground" / "wheel")
    p.add_argument("--resume", action="store_true")
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    shoot(args)
