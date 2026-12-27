"""Fast inspection of the machine without the rest of the room."""

from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path[:0] = [str(here), str(here.parents[1] / "cycles"), str(here.parents[1] / "motion")]

import bpy
from core import ROOT, camera, reset, sky, area, rad
from finish import block, palette
from chassis import machine

device = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "CPU"
s = reset(1280, 28, device)
s.view_settings.exposure = -0.4
m = palette()
table = block("Counter", (0, 0, -26), (3200, 1680, 52), m.wood, 4)
root, needle, spout = machine(m, (75, 87, 0), rad(-17))
sky("comfy_cafe", 0.54, rad(147))
area("Door", (-0.8, -0.54, 0.92), (0, 0, 0.114), 0.4, 88, (1, 0.758, 0.52), 0.84)
area("Reflection", (0.7, -0.12, 0.54), (0.04, -0.045, 0.1), 0.18, 37, (0.65, 0.78, 1), 0.59)
camera((0.07, -1.20, 0.482), (0.02, 0.018, 0.187), 54, 6.7, (0.04, -0.04, 0.221))
mode = sys.argv[-1]
if mode in ("absent", "bypass", "solid", "mnee", "thin", "reference"):
    crystal = next(ob for ob in s.objects if ob.name == "Crystal")
    crystal.hide_render = mode == "absent"
    crystal.visible_shadow = mode != "bypass"
    cam = s.camera
    cam.data.lens = 88
    cam.data.dof.aperture_fstop = 11
    from core import aim
    from mathutils import Vector

    center = root.matrix_world @ Vector((0, -0.153, 0.295))
    eye = center + Vector((-0.063, -0.391, 0.042))
    aim(cam, eye, center)
    cam.data.dof.focus_distance = (eye - center).length
    s.render.resolution_x = 832
    s.render.resolution_y = 468
    s.cycles.samples = 56
    if mode == "thin":
        from finish import thin_shadow

        thin_shadow(m.glass)
    if mode == "mnee":
        for light in bpy.data.lights:
            light.cycles.is_caustics_light = True
        crystal.cycles.is_caustics_caster = True
        for ob in s.objects:
            if ob.type in ("MESH", "CURVE", "FONT") and ob != crystal:
                ob.cycles.is_caustics_receiver = True
    if mode == "reference":
        s.cycles.caustics_refractive = True
        s.cycles.samples = 1536
        s.cycles.use_denoising = False
        s.cycles.sample_clamp_indirect = 0
        s.cycles.blur_glossy = 0
else:
    mode = "sketch"
s.render.filepath = str(ROOT / ".local" / "illumination" / "bar" / (mode + ".png"))
print("LAB items", len(s.objects), flush=True)
bpy.ops.render.render(write_still=True)
