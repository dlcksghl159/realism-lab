"""Render co-located instrument crops and a probe-free receiver at held-out directions."""

import argparse
import json
from math import cos, sin
from pathlib import Path
import sys
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from shoot import compose, view
from core import reset, ROOT, camera, aim, rad
from brew import update
from pottery import change_dye
from core import matte

FOLDER = ROOT / ".local" / "illumination" / "window"
SIZES = {"sharp": 1.0, "broad": 32.0}
AZ = (-45, -21, 3, 27)
EL = (20, 32, 44, 56)
QUADRANT = [(a, e) for e in EL for a in AZ] + [(a + 12, e + 6) for e in EL[:3] for a in AZ[:3]]


def instruments():
    p = (0.014, -0.246, 0.193)
    cam = camera((p[0], -0.762, p[2]), p, 70.0)
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 0.108
    bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=96, radius=0.054, location=p)
    ball = bpy.context.object
    ball.name = "Meter"
    for face in ball.data.polygons:
        face.use_smooth = True
    gray = matte("Neutral diffuse", (0.18, 0.18, 0.18), 0.8)
    tree = gray.node_tree
    bs = tree.nodes.new("ShaderNodeBsdfDiffuse")
    bs.inputs["Color"].default_value = (0.18, 0.18, 0.18, 1.0)
    bs.inputs["Roughness"].default_value = 0.0
    tree.links.new(
        bs.outputs[0], next(o for o in tree.nodes if o.type == "OUTPUT_MATERIAL").inputs[0]
    )
    chrome = matte("Neutral polished", (0.92, 0.92, 0.92), 0.153, 1.0)
    ball.data.materials.append(gray)
    return cam, ball, {"gray": gray, "chrome": chrome}


def run(args):
    scene = reset(1152, 96, args.device)
    scene.view_settings.exposure = -0.83
    scene.render.use_persistent_data = True
    opt = scene.render.image_settings
    opt.file_format = "OPEN_EXR"
    opt.color_mode = "RGB"
    opt.color_depth = "32"
    opt.exr_codec = "ZIP"
    scene.cycles.use_animated_seed = False
    scene.cycles.sample_clamp_indirect = 0.0
    m, root, needle, spout = compose()
    update(m, needle, 0.0)
    change_dye(240)
    plate = view("wide")
    meter, ball, surfaces = instruments()
    sun = bpy.data.objects["Nine thirty"]
    for pass_name in args.passes:
        measuring = pass_name in surfaces
        scene.camera = meter if measuring else plate
        ball.hide_render = not measuring
        if measuring:
            ball.data.materials[0] = surfaces[pass_name]
        scene.cycles.use_denoising = not measuring
        scene.cycles.samples = 384 if measuring else 96
        scene.cycles.seed = 18427 if pass_name == "repeat" else 11537
        scene.render.resolution_x = 192 if measuring else 1152
        scene.render.resolution_y = 192 if measuring else 648
        for kind in args.sizes:
            sun.data.angle = rad(SIZES[kind])
            for i in args.indices:
                if i < 16 and pass_name == "repeat":
                    continue
                azi, elev = QUADRANT[i]
                a, e = rad(azi), rad(elev)
                ray = Vector((-cos(a) * cos(e), sin(a) * cos(e), sin(e)))
                aim(sun, ray, (0.0, 0.0, 0.0))
                target = FOLDER / kind / f"{i:02}"
                target.mkdir(parents=True, exist_ok=True)
                frame = target / (pass_name + ".exr")
                side = frame.with_suffix(".json")
                data = dict(
                    azimuth=azi,
                    elevation=elev,
                    index=i,
                    source=kind,
                    angle=SIZES[kind],
                    image=pass_name,
                    denoise=scene.cycles.use_denoising,
                    samples=scene.cycles.samples,
                    seed=scene.cycles.seed,
                    clamp=scene.cycles.sample_clamp_indirect,
                )
                b = (json.dumps(data, indent=2) + "\n").encode()
                if args.resume and frame.exists() and side.exists() and side.read_bytes() == b:
                    continue
                scene.render.filepath = str(frame)
                bpy.ops.render.render(write_still=True)
                side.write_bytes(b)
                print("WINDOW", pass_name, kind, i, flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument(
        "--passes",
        nargs="+",
        default=["gray", "chrome", "scene", "repeat"],
        choices=["gray", "chrome", "scene", "repeat"],
    )
    p.add_argument("--sizes", nargs="+", default=list(SIZES), choices=list(SIZES))
    p.add_argument("--indices", type=int, nargs="+", default=list(range(25)), choices=range(25))
    p.add_argument("--resume", action="store_true")
    run(p.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
