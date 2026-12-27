"""Matched bench renders for the glazed dial. Blender 4.5 LTS."""

import argparse
from pathlib import Path
import json
import math
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / "cycles"), str(HERE.parents[1] / "motion")]
from core import ROOT, camera, reset, sky, area, aim, rad
from finish import block, palette, thin_shadow
from chassis import machine

POSES = {"left": -35, "center": 0, "right": 35}
LIGHTS = {
    "broad": ((0.247, -0.674, 0.665), 0.37, 0.353, 16.8, (0.713, 0.863, 1)),
    "small": ((-0.264, -0.578, 0.551), 0.091, 0.123, 12.6, (1, 0.782, 0.611)),
    "grazing": ((-0.52, -0.313, 0.396), 0.143, 0.242, 19.5, (1, 0.811, 0.576)),
}
CONDITIONS = ("solid", "absent", "bypass", "thin", "path", "refa", "refb")
CENTER = (0.0, -0.1489, 0.295)
LENS = 83.0
SENSOR = 36.0


def render(device, views, conditions, resume, precision=False, fresh=False):
    scene = reset(640, 64, device)
    scene.view_settings.exposure = -0.4
    scene.render.use_persistent_data = not fresh
    scene.render.dither_intensity = 0
    scene.cycles.use_animated_seed = False
    scene.cycles.max_bounces = 10
    scene.cycles.transmission_bounces = 8
    scene.cycles.sample_clamp_indirect = 0
    scene.cycles.blur_glossy = 0
    m = palette()
    block("Counter", (0, 0, -26), (3200, 1680, 52), m.wood, 4)
    machine(m)
    sky("comfy_cafe", 0.24, rad(147))
    proxy = m.glass.copy()
    thin_shadow(proxy)
    lens = bpy.data.objects["Crystal"]
    cam = camera((0, -0.53, 0.33), CENTER, LENS)
    cam.data.sensor_width = SENSOR
    cam.data.sensor_fit = "HORIZONTAL"
    emitters = {k: area(k, e, CENTER, w, p, c, h) for k, (e, w, h, p, c) in LIGHTS.items()}
    for v in views:
        theta = math.radians(POSES[v])
        eye = Vector(CENTER) + Vector((math.sin(theta) * 0.37, -math.cos(theta) * 0.37, 0.032))
        aim(cam, eye, CENTER)
        for light in LIGHTS:
            for k, o in emitters.items():
                o.hide_render = k != light
            dest = (
                ROOT
                / ".local"
                / "illumination"
                / ("verify-dial" if fresh else "dial")
                / f"{v}-{light}"
            )
            dest.mkdir(exist_ok=True, parents=True)
            jobs = [(c, {"refa": 2197, "refb": 6793}.get(c, 411), c, 1024) for c in conditions]
            if precision:
                jobs = [
                    (c, s, c + "-" + str(s), 16384)
                    for s in (718, 1501, 3427, 5199)
                    for c in ("bypass", "thin", "path")
                ]
                jobs += [("refa", 8017, "deep-a", 16384), ("refb", 9539, "deep-b", 16384)]
            for condition, seed, stem, spp in jobs:
                ref = condition in ("refa", "refb")
                scene.cycles.seed = seed
                scene.cycles.use_denoising = not ref
                scene.cycles.samples = spp if ref else 64
                scene.cycles.caustics_refractive = ref or condition == "path"
                lens.hide_render = condition == "absent"
                lens.visible_shadow = condition != "bypass"
                lens.data.materials[0] = proxy if condition == "thin" else m.glass
                png = dest / (stem + ".png")
                side = dest / (stem + ".json")
                settings = dict(
                    view=v,
                    light=light,
                    eye=list(eye),
                    target=CENTER,
                    lens=LENS,
                    sensor=SENSOR,
                    condition=condition,
                    samples=scene.cycles.samples,
                    denoise=scene.cycles.use_denoising,
                    seed=scene.cycles.seed,
                    enabled=scene.cycles.caustics_refractive,
                    hidden=lens.hide_render,
                    shadow=lens.visible_shadow,
                    thin=lens.data.materials[0] == proxy,
                )
                body = (json.dumps(settings, indent=2) + "\n").encode()
                if resume and png.exists() and side.exists() and side.read_bytes() == body:
                    if png.read_bytes().endswith(b"IEND\xaeB\x60\x82"):
                        continue
                scene.render.filepath = str(png)
                bpy.ops.render.render(write_still=True)
                side.write_bytes(body)
                print("DIAL", v, light, stem, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", choices=["CPU", "OPTIX", "CUDA"], default="CPU")
    p.add_argument("--views", nargs="+", choices=list(POSES), default=list(POSES))
    p.add_argument("--conditions", nargs="+", choices=list(CONDITIONS), default=list(CONDITIONS))
    p.add_argument("--fresh", action="store_true", help="Repeat without retaining the Cycles scene")
    p.add_argument("--precision", action="store_true")
    p.add_argument("--resume", action="store_true")
    a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    render(a.device, a.views, a.conditions, a.resume, a.precision, a.fresh)
