"""Morning shift. Six physical camera paths in an uninterrupted extraction.

Bake foam.py once. Use --frames for a preview, --range for a contiguous block,
--resume to check matching completed images before rendering.
"""

import argparse
import json
from math import sin, exp
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from shoot import compose
from finish import thin_shadow
from core import reset, ROOT, camera, aim, rad
from brew import update
from foam import FPS
from pottery import change_dye
from vapor import warm, shift

DEST = ROOT / ".local" / "illumination" / "film"
CUTS = (0, 90, 210, 315, 405, 525, 630)
LABELS = ("pressure", "counter", "pour", "crema", "table", "morning")
FACE = (0.084, -0.049, 0.295)
COFFEE = (0.099, 0.002, 0.094)


def smooth(a):
    return a * a * (3 - 2 * a)


def ease(a, b, t):
    return smooth(min(1, max(0, (t - a) / (b - a))))


def mix(a, b, s):
    return Vector(a).lerp(Vector(b), s)


def path(index, t):
    """Continuous endpoints. Each boundary is a real cut, never interpolated through the room."""
    s = 0.41 * t + 0.59 * smooth(t)
    if index == 0:
        eye = mix((-0.198, -0.475, 0.344), (-0.033, -0.413, 0.322), s)
        target = mix((0.055, -0.057, 0.289), (0.086, -0.051, 0.296), s)
        focus = mix((0.003, -0.076, 0.301), FACE, ease(0.01, 0.36, t))
        return eye, target, 90.0, 6.3, focus
    if index == 1:
        eye = mix((-0.244, -1.545, 0.511), (-0.021, -1.46, 0.569), s)
        target = mix((-0.043, 0.012, 0.159), (-0.026, 0.011, 0.165), s)
        return eye, target, 51.0, 2.95, mix(COFFEE, FACE, s)
    if index == 2:
        eye = mix((0.025, -0.533, 0.209), (-0.064, -0.476, 0.295), s)
        target = mix((0.097, -0.003, 0.11), (0.099, -0.001, 0.108), s)
        return eye, target, 77.0, 7.5, mix((0.099, 0.001, 0.143), COFFEE, ease(0.12, 0.93, t))
    if index == 3:
        eye = mix((-0.026, -0.217, 0.185), (0.044, -0.206, 0.24), s)
        target = mix((0.099, -0.002, 0.107), (0.099, -0.002, 0.097), s)
        return eye, target, 93.0, 11.6, COFFEE
    if index == 4:
        eye = mix((-0.32, -0.494, 0.473), (-0.021, -0.491, 0.557), s)
        target = mix((-0.223, -0.114, 0.037), (-0.106, -0.175, 0.04), s)
        focus = mix((-0.276, -0.076, 0.06), (-0.061, -0.19, 0.064), ease(0.11, 0.78, t))
        return eye, target, 53.0, 5.3, focus
    if index == 5:
        eye = mix((0.176, -1.425, 0.623), (-0.052, -1.505, 0.556), smooth(t))
        target = mix((-0.012, 0.005, 0.172), (-0.041, 0.019, 0.165), s)
        focus = mix((-0.061, -0.19, 0.064), (0.061, -0.086, 0.16), ease(0.02, 0.59, t))
        return eye, target, 52.0, 2.74, focus
    raise ValueError(index)


def hand(frame):
    t = (frame - 90) / FPS - 8.0
    pulse = 0.83 * sin(t * 17.53) + 0.223 * sin(30.6 * t)
    if frame >= 90:
        return rad(55.2 + pulse)
    x = (frame + 0.5) / 90.0
    onset = ease(0.058, 0.696, x)
    overshoot = max(x - 0.63, 0)
    deflection = 186.2 * onset + 7.6 * sin(34.0 * overshoot) * exp(-9.2 * overshoot)
    return rad(-131.0 + deflection + onset * pulse)


def animate(cam, needle, index):
    start, end = CUTS[index : index + 2]
    cam.animation_data_clear()
    needle.animation_data_clear()
    # Include a handle across each edge of the shot for the shutter interval.
    for f in range(start - 1, end + 1):
        eye, target, lens, stop, focus = path(index, (f + 0.5 - start) / (end - start))
        aim(cam, eye, target)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        needle.rotation_euler.y = hand(f)
        needle.keyframe_insert("rotation_euler", index=1, frame=f)
    cam.data.lens = lens
    cam.data.dof.aperture_fstop = stop


def paint(s, m, needle, cam, index, frame):
    pos = (frame + 0.5 - CUTS[index]) / (CUTS[index + 1] - CUTS[index])
    eye, target, lens, stop, focus = path(index, pos)
    time = (frame - 90) / FPS - 8.0
    update(m, needle, max(-8.0, time), index > 0)
    if index > 0:
        change_dye(frame - 90)
    shift(m, time)
    s.frame_set(frame)
    cam.data.dof.focus_distance = (Vector(focus) - eye).dot((target - eye).normalized())
    bpy.context.view_layer.update()
    assert (cam.location - eye).length < 1.0e-6
    return dict(
        frame=frame,
        shot=LABELS[index],
        eye=list(eye),
        target=list(target),
        focus=list(focus),
        stop=stop,
        lens=lens,
        angle=hand(frame),
        dye=frame - 90 if index else None,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument("--width", type=int, default=1920)
    p.add_argument("--samples", type=int, default=160)
    p.add_argument("--minimum", type=int, default=24)
    p.add_argument("--threshold", type=float, default=0.016)
    p.add_argument("--range", type=int, nargs=2, default=[0, 630])
    p.add_argument("--frames", type=int, nargs="+")
    p.add_argument("--resume", action="store_true")
    p.add_argument("--still", action="store_true")
    p.add_argument(
        "--seat",
        action=argparse.BooleanOptionalAction,
        default=None,
        help="Conform printed marks to their carriers (on by default for master)",
    )
    p.add_argument(
        "--opening",
        choices=("thin", "clear", "path"),
        default="thin",
        help="Dial treatment for shot zero",
    )
    p.add_argument("--name", default="master")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    assert a.name.replace("-", "").replace("_", "").isalnum()
    frames = set(a.frames if a.frames else range(*a.range))
    if not frames or min(frames) < 0 or max(frames) >= 630:
        raise ValueError("Expected frames from 0 through 629")
    s = reset(a.width, a.samples, a.device)
    s.view_settings.exposure = -0.83
    # A retained Cycles scene can reuse old generated pixels after an image update.
    s.render.use_persistent_data = False
    s.render.fps = FPS
    s.render.use_motion_blur = not a.still
    s.render.motion_blur_shutter = 0.364
    s.cycles.use_animated_seed = False
    s.cycles.use_adaptive_sampling = a.threshold > 0 and a.samples > a.minimum
    s.cycles.adaptive_min_samples = min(a.samples, a.minimum)
    s.cycles.adaptive_threshold = a.threshold
    m, root, needle, spout = compose(thin=False)
    seated = a.seat if a.seat is not None else a.name == "master"
    if seated:
        from mount import seat

        seat(1, strict=True)
    proxy = m.glass.copy()
    thin_shadow(proxy)
    crystal = bpy.data.objects["Crystal"]
    warm(m, root)
    cam = camera((0.06, -1.4, 0.52), (0.0, 0.0, 0.149), 51.0, 3.2)
    folder = DEST / a.name
    folder.mkdir(parents=True, exist_ok=True)
    for index in range(len(LABELS)):
        active = sorted(frames.intersection(range(CUTS[index], CUTS[index + 1])))
        if not active:
            continue
        # Compare the display and linear-light choices on the opening move.
        method = a.opening if index == 0 else "thin"
        s.cycles.caustics_refractive = method != "thin"
        s.cycles.sample_clamp_indirect = 0 if method == "clear" else 10
        s.cycles.blur_glossy = 0 if method == "clear" else 1
        crystal.data.materials[0] = proxy if method == "thin" else m.glass
        animate(cam, needle, index)
        for f in active:
            state = paint(s, m, needle, cam, index, f)
            settings = dict(
                **state,
                cache=False,
                crystal=method,
                width=a.width,
                samples=a.samples,
                min_samples=a.minimum,
                adaptive=a.threshold,
                shutter=s.render.motion_blur_shutter if not a.still else 0.0,
            )
            if seated:
                settings["seated"] = True
            body = (json.dumps(settings, indent=2) + "\n").encode()
            target = folder / f"bar-{f:04}.png"
            side = target.with_suffix(".json")
            if a.resume and target.is_file() and side.is_file() and side.read_bytes() == body:
                if target.read_bytes().endswith(b"IEND\xaeB\x60\x82"):
                    continue
            s.render.filepath = str(target)
            bpy.ops.render.render(write_still=True)
            side.write_bytes(body)
            print("BAR", index, f, flush=True)


if __name__ == "__main__":
    main()
