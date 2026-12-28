"""Neutral turntable inspection for Moonwinder components in Blender 4.5."""

import argparse
from pathlib import Path
import sys
from math import radians
import bpy
from mathutils import Vector


def setup(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 7
    if args.gpu:
        pref = bpy.context.preferences.addons["cycles"].preferences
        pref.compute_device_type = args.gpu
        pref.get_devices()
        for dev in pref.devices:
            dev.use = dev.type == args.gpu
        scene.cycles.device = "GPU"
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = args.exposure
    scene.world = bpy.data.worlds.new("Storefront")
    scene.world.use_nodes = True
    nodes = scene.world.node_tree.nodes
    bg = nodes.get("Background")
    bg.inputs["Color"].default_value = (0.35, 0.42, 0.48, 1)
    bg.inputs["Strength"].default_value = 0.18

    scene.render.fps = 60
    bpy.ops.import_scene.gltf(filepath=str(args.model.resolve()), merge_vertices=False)
    factor = args.size * 0.01
    centre = Vector((args.x, args.y, args.height_at)) * factor

    def look(o):
        o.rotation_euler = (centre - o.location).to_track_quat("-Z", "Y").to_euler()

    def panel(name, at, xy, power, col, shape="RECTANGLE"):
        light = bpy.data.lights.new(name, "AREA")
        light.shape = shape
        light.size = xy[0] * factor
        if shape == "RECTANGLE":
            light.size_y = xy[1] * factor
        light.energy = power * (factor / 0.01) ** 2
        light.color = col
        o = bpy.data.objects.new(name, light)
        scene.collection.objects.link(o)
        o.location = Vector(at) * factor
        look(o)

    panel("Paper", (2, 6.8, 6.5), (6.3, 3.8), 0.158, (1, 0.76, 0.48))
    panel("East", (-4.9, -3.4, 4.2), (2, 6.3), 0.19, (0.46, 0.744, 1))
    panel("Kicker", (3.3, -4.2, 1.15), (0.52, 4.86), 0.067, (1, 0.47, 0.113))
    panel("Ceiling", (1.1, -0.8, 8.8), (1.9, 6.1), 0.049, (0.85, 0.98, 1))
    panel("Card", (-3.0, 5.7, 2.0), (4.0, 1.7), 0.023, (0.79, 0.88, 1))
    if not args.float:
        bpy.ops.mesh.primitive_plane_add(size=150 * factor)
        plane = bpy.context.object
        mat = bpy.data.materials.new("Charcoal")
        mat.use_nodes = True
        basic = mat.node_tree.nodes.get("Principled BSDF")
        basic.inputs["Base Color"].default_value = (0.053, 0.047, 0.043, 1)
        basic.inputs["Roughness"].default_value = 0.352
        plane.data.materials.append(mat)
    cam = bpy.data.cameras.new("Macro")
    o = bpy.data.objects.new("Macro", cam)
    scene.collection.objects.link(o)
    scene.camera = o
    cam.clip_start = 0.001 * factor
    cam.clip_end = 300 * factor
    cam.lens = args.lens
    cam.dof.use_dof = args.fstop > 0
    cam.dof.aperture_fstop = args.fstop if args.fstop else 12
    cam.dof.aperture_blades = 8
    cam.dof.aperture_rotation = 0.13
    if args.open:
        for key, sign in [("WingL", -1), ("WingR", 1)]:
            w = bpy.data.objects[key]
            # Raise the outer edge then fan the covers to the sides.
            w.rotation_mode = "XYZ"
            w.rotation_euler.y = radians(-32) * sign
            w.rotation_euler.z = radians(48) * sign
            w.location.z += args.rise * factor
        if "Lift" in bpy.data.objects:
            bpy.data.objects["Lift"].location.z += args.rise * factor
    scene.frame_set(args.frame)
    for i, shot in enumerate(args.view):
        label, x, y, z = shot.split(",")
        o.location = centre + Vector((float(x), float(y), float(z))) * factor
        cam.dof.focus_distance = (o.location - centre).length + factor * args.pull
        look(o)
        if args.strip:
            scene.frame_start, scene.frame_end = args.strip
            scene.render.filepath = str(
                (args.model.parent / (args.prefix + label + "-####.png")).resolve()
            )
            scene.render.use_persistent_data = True
            bpy.ops.render.render(animation=True)
        else:
            scene.render.filepath = str(
                (args.model.parent / (args.prefix + label + ".png")).resolve()
            )
            bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("model", type=Path)
    p.add_argument(
        "view", nargs="+", help="label,x,y,z with Blender axes, cm relative to target"
    )
    p.add_argument("--prefix", default="")
    p.add_argument("--size", default=1.0, type=float)
    p.add_argument("--samples", default=16, type=int)
    p.add_argument("--exposure", default=0, type=float)
    p.add_argument("--width", default=1100, type=int)
    p.add_argument("--height", default=800, type=int)
    p.add_argument("--height-at", default=1.04, type=float)
    p.add_argument("--x", default=0.0, type=float)
    p.add_argument("--y", default=0.0, type=float)
    p.add_argument("--lens", default=83, type=float)
    p.add_argument("--fstop", default=0, type=float)
    p.add_argument("--pull", default=0, type=float)
    p.add_argument("--strip", type=int, nargs=2)
    p.add_argument("--frame", default=0, type=int)
    p.add_argument("--gpu", default="", choices=("", "CUDA", "HIP", "METAL", "OPTIX"))
    p.add_argument("--rise", default=0.72, type=float)
    p.add_argument("--open", action="store_true")
    p.add_argument("--float", action="store_true")
    setup(p.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
