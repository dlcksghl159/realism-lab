"""Render fan sources in Blender 4.5. Use the study commands from the repository root."""

import argparse
import hashlib
import json
import math
from pathlib import Path
import sys
import time

import bpy

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "cycles")]
from core import ROOT, reset, sky, camera, aim, area, matte, box, model, plane, surface, rad
from hardware import coating, SET
import fan

CASES = ("still", "pan", "spin", "both")
CYCLE = 72


def background():
    sky("artist_workshop", 0.16, rad(135))
    worktop = surface("wood_table_worn", 0.78, scale=3.85, shift=(0.22, 0.65))
    plane("Bench", (0, 0, 0), 2.5, worktop, rad(15))
    plaster = coating("Limewash", (0.036, 0.051, 0.052), (0.073, 0.091, 0.081), 0.86, 0, grain=2.2)
    walnut = surface("wood_table_worn", 1.0, scale=1.42, shift=(0.12, 0.46))
    box("Dry wall", (0, 0.98, 0.51), (3, 0.06, 2.1), plaster)
    box("Bench edge", (0, 0.71, 0.029), (2, 0.062, 0.061), walnut, bevel=0.004)
    box("Bench beading", (0, 0.676, 0.047), (2, 0.009, 0.008), walnut, bevel=0.003)
    for i in range(8):
        box("Wainscot", (-1.12 + i * 0.24, 0.907, 0.09), (0.236, 0.038, 0.27), walnut, bevel=0.003)
    box("Picture rail", (0, 0.884, 0.227), (3, 0.069, 0.021), walnut, bevel=0.004)
    model("book_encyclopedia_set_01", (-0.91, 0.447, 0), rotation=(0, 0, rad(9)))
    model("round_spectacles", (-0.213, -0.071, 0.0232), rotation=(0, 0, rad(-12)))
    # A framed window with muted frosted panes on the far side of the room.
    paint = coating(
        "Window paint", (0.043, 0.068, 0.072), (0.094, 0.137, 0.138), 0.53, 0.03, grain=1.8
    )
    glass = matte("Frosted panes", (0.12, 0.16, 0.18), 0.54)
    from core import principled

    for i in range(3):
        shade = glass.copy()
        bs = principled(shade)
        bs.inputs["Emission Color"].default_value = (0.55, 0.74, 1.0, 1.0)
        bs.inputs["Emission Strength"].default_value = 1.05 + i * 0.8
        nodes = shade.node_tree.nodes
        link = shade.node_tree.links.new
        haze = nodes.new("ShaderNodeTexNoise")
        haze.inputs["Scale"].default_value = 2.85
        haze.inputs["Detail"].default_value = 7
        link(nodes.new("ShaderNodeTexCoord").outputs["Object"], haze.inputs["Vector"])
        scale = nodes.new("ShaderNodeMapRange")
        link(haze.outputs["Fac"], scale.inputs[0])
        scale.inputs[1].default_value = 0.22
        scale.inputs[2].default_value = 0.77
        scale.inputs[3].default_value = 0.24
        scale.inputs[4].default_value = 1.2 + i * 0.98
        link(scale.outputs[0], bs.inputs["Emission Strength"])
        box("Glass", (-1.04 + 0.275 * i, 0.865, 0.593), (0.256, 0.009, 0.63), shade)
    for j in range(4):
        xx = -1.18 + 0.275 * j
        box("Mullion", (xx, 0.853, 0.589), (0.031, 0.066, 0.69), paint, bevel=0.003)
        box("Mullion accent", (xx, 0.82, 0.589), (0.015, 0.022, 0.69), paint, bevel=0.002)
    for k in (0.258, 0.387, 0.518, 0.684):
        box("Transom", (-0.764, 0.845, k), (0.86, 0.044, 0.016), paint, bevel=0.002)
    box("Sill", (-0.756, 0.82, 0.247), (0.91, 0.231, 0.032), walnut, bevel=0.003)
    fan.bench_tools()
    for o in bpy.context.scene.objects:
        if o.type in ("MESH", "CURVE", "FONT"):
            o.pass_index = SET
    # A late shaft of light, cooler skylight and reflected window strips.
    area(
        "Louver light", (-1.15, -0.5, 0.85), (0, 0.09, 0.23), 0.061, 78.0, (1.0, 0.742, 0.48), 0.055
    )
    area("Skylight", (0.68, -0.15, 0.82), (0, 0, 0.203), 0.43, 6.2, (0.47, 0.69, 1.0), 0.74)
    area("Kick", (-0.39, 0.63, 0.466), (0, 0, 0.24), 0.13, 18.2, (0.55, 0.73, 1.0), 0.52)
    area(
        "Vertical strip",
        (0.56, -0.55, 0.305),
        (0.005, 0, 0.206),
        0.055,
        2.15,
        (0.74, 0.89, 1.0),
        0.44,
    )
    area("Ceiling bounce", (0.0, -0.47, 0.955), (0, 0, 0.242), 0.68, 2.8, (1.0, 0.9, 0.83))
    # Broad slats interrupt the back wall and the far side of the bench.
    for i in range(6):
        box(
            "Louver",
            (-0.856, -0.314, 0.335 + i * 0.124),
            (0.024, 0.878, 0.048),
            walnut,
            (rad(-12), rad(-19), 0),
        )


def transform(case, frame):
    phase = math.tau * frame / CYCLE
    moving = case in ("pan", "both")
    u = math.sin(phase) if moving else 0
    v = 1.0 - math.cos(phase) if moving else 0
    eye = (0.334 + 0.141 * u, -1.042 + 0.043 * u + 0.018 * v, 0.435 + 0.034 * v)
    aim_at = (0.023 + 0.019 * u, 0.0, 0.246 + 0.006 * v)
    angle = phase if case in ("spin", "both") else 0
    return eye, aim_at, angle


def to_list(mat):
    return [list(row) for row in mat]


def capture(options):
    s = reset(options.width, options.samples, options.device)
    s.render.fps = 30
    s.render.use_motion_blur = False
    s.render.use_persistent_data = True
    s.render.dither_intensity = 0.0
    s.cycles.use_animated_seed = False
    s.cycles.pixel_filter_type = "BOX"
    s.cycles.filter_width = 1.0
    s.cycles.max_bounces = 5
    s.cycles.glossy_bounces = 3
    layer = s.view_layers[0]
    layer.name = "Fan"
    layer.use_pass_object_index = not options.preview
    layer.use_pass_position = not options.preview
    layer.use_pass_z = not options.preview
    background()
    rotor = fan.build()
    for part in bpy.context.scene.objects:
        if part.type in ("MESH", "CURVE", "FONT") and part.pass_index == 0:
            part.pass_index = 1
    cam = camera(*transform("still", 0)[:2], 57)
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.sensor_width = 36.0
    s.view_settings.exposure = -0.42
    for case in options.cases:
        directory = options.out / case
        directory.mkdir(exist_ok=True, parents=True)
        for frame in range(options.first, min(CYCLE, options.first + options.count)):
            if frame and case == "still":
                continue
            label = f"{frame:03d}"
            rec = directory / (label + ".json")
            rgb = directory / (label + ".png")
            geo = directory / (label + ".exr")
            if (
                options.resume
                and rec.is_file()
                and rgb.is_file()
                and (geo.is_file() or options.preview)
            ):
                old = json.loads(rec.read_bytes())
                if (
                    old["width"] != options.width
                    or old["samples"] != options.samples
                    or old["preview"] != options.preview
                ):
                    raise RuntimeError("Start a fresh folder for another capture setup")
                continue
            eye, center, angle = transform(case, frame)
            aim(cam, eye, center)
            rotor.rotation_euler[1] = angle
            bpy.context.view_layer.update()
            deps = bpy.context.evaluated_depsgraph_get()
            w, h = s.render.resolution_x, s.render.resolution_y
            projection = cam.calc_matrix_camera(deps, x=w, y=h, scale_x=1, scale_y=1)
            info = dict(
                case=case,
                frame=frame,
                width=w,
                height=h,
                angle=angle,
                rate=s.render.fps,
                camera=to_list(cam.matrix_world),
                rotor=to_list(rotor.matrix_world),
                projection=to_list(projection),
                exposure=s.view_settings.exposure,
                transform=s.view_settings.view_transform,
                look=s.view_settings.look,
                seed=s.cycles.seed,
                samples=s.cycles.samples,
                preview=options.preview,
            )
            t = time.perf_counter()
            settings = s.render.image_settings
            if not options.preview:
                settings.file_format = "OPEN_EXR_MULTILAYER"
                settings.color_depth = "32"
                settings.exr_codec = "ZIP"
                s.render.filepath = str(geo.resolve())
            bpy.ops.render.render(write_still=not options.preview)
            settings.file_format = "PNG"
            settings.color_mode = "RGB"
            settings.color_depth = "8"
            settings.compression = 15
            bpy.data.images["Render Result"].save_render(str(rgb.resolve()), scene=s)
            info["sha256"] = hashlib.sha256(rgb.read_bytes()).hexdigest()
            if not options.preview:
                info["exr_sha256"] = hashlib.sha256(geo.read_bytes()).hexdigest()
            rec.write_text(json.dumps(info, indent=2) + "\n", encoding="utf8")
            print("FRAME", case, frame, round(time.perf_counter() - t, 2), "s", flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--cases", nargs="+", choices=CASES, default=CASES)
    p.add_argument("--device", default="CPU", choices=("CPU", "CUDA", "OPTIX"))
    p.add_argument("--width", type=int, default=1920)
    p.add_argument("--samples", type=int, default=32)
    p.add_argument("--first", type=int, default=0)
    p.add_argument("--count", type=int, default=CYCLE)
    p.add_argument("--out", type=Path, default=ROOT / ".local" / "motion" / "captures")
    p.add_argument("--resume", action="store_true")
    p.add_argument("--preview", action="store_true")
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    if args.preview and args.out == p.get_default("out"):
        p.error("Pass --out for previews")
    capture(args)
