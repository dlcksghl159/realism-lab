"""Small, deterministic scene helpers for the offline controls. Blender 4.5 LTS."""

import math
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / ".local" / "assets"


def reset(width, samples, device):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width * 9 / 16)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = False
    scene.cycles.samples = samples
    scene.cycles.seed = 113
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 7
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 12
    scene.cycles.sample_clamp_indirect = 10
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0
    if device != "CPU":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = device
        prefs.get_devices_for_type(device)
        for dev in prefs.devices:
            dev.use = dev.type == device
        if not any(dev.use for dev in prefs.devices):
            raise RuntimeError(f"No {device} device available, try --device CPU")
        scene.cycles.device = "GPU"
    return scene


def obj(name, data):
    o = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(o)
    return o


def aim(o, eye, target):
    o.location = eye
    o.rotation_euler = (Vector(target) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()


def camera(eye, target, focal, stop=None, focus=None):
    data = bpy.data.cameras.new("Capture")
    o = obj("View", data)
    data.lens = focal
    data.clip_start = 0.001
    data.clip_end = 300
    aim(o, eye, target)
    if stop is not None:
        data.dof.use_dof = True
        data.dof.aperture_fstop = stop
        data.dof.aperture_blades = 8
        axis = (Vector(target) - Vector(eye)).normalized()
        data.dof.focus_distance = (Vector(focus or target) - Vector(eye)).dot(axis)
    bpy.context.scene.camera = o
    return o


def area(name, eye, target, size, watts, rgb, height=None):
    l = bpy.data.lights.new(name, "AREA")
    l.shape = "RECTANGLE"
    l.size = size
    l.size_y = height or size
    l.energy = watts
    l.color = rgb
    o = obj(name, l)
    aim(o, eye, target)
    return o


def sky(item, strength, angle):
    world = bpy.data.worlds.new(item)
    bpy.context.scene.world = world
    world.use_nodes = True
    n = world.node_tree.nodes
    link = world.node_tree.links.new
    uv = n.new("ShaderNodeTexCoord")
    mapping = n.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value[2] = angle
    env = n.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(LIB / item / "sky.hdr"))
    link(uv.outputs["Generated"], mapping.inputs[0])
    link(mapping.outputs[0], env.inputs[0])
    link(env.outputs[0], n["Background"].inputs[0])
    n["Background"].inputs[1].default_value = strength


def principled(m):
    return next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")


def scalar(bs, name, value):
    socket = bs.inputs[name]
    tree = bs.id_data
    for link in list(socket.links):
        tree.links.remove(link)
    if value is not None:
        socket.default_value = value


def matte(name, rgb, roughness=0.6, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = principled(m)
    p.inputs["Base Color"].default_value = (*rgb, 1.0)
    p.inputs["Roughness"].default_value = roughness
    p.inputs["Metallic"].default_value = metal
    return m


def texture(m, path, uv, srgb=False):
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(str(path), check_existing=True)
    n.image.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    m.node_tree.links.new(uv, n.inputs["Vector"])
    return n.outputs["Color"]


def surface(item, normal=1.0, flat_rough=None, scale=1.0, shift=(0.0, 0.0)):
    m = matte(item, (0.4,) * 3)
    tree = m.node_tree
    p = principled(m)
    uv = tree.nodes.new("ShaderNodeTexCoord").outputs["UV"]
    mapping = tree.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale, scale, 1)
    mapping.inputs["Location"].default_value = (*shift, 0)
    link = tree.links.new
    link(uv, mapping.inputs[0])
    uv = mapping.outputs[0]
    folder = LIB / item
    link(texture(m, folder / "base.jpg", uv, True), p.inputs["Base Color"])
    if flat_rough is None:
        link(texture(m, folder / "rough.jpg", uv), p.inputs["Roughness"])
    else:
        p.inputs["Roughness"].default_value = flat_rough
    if normal:
        nm = tree.nodes.new("ShaderNodeNormalMap")
        nm.inputs[0].default_value = normal
        link(texture(m, folder / "normal.jpg", uv), nm.inputs["Color"])
        link(nm.outputs[0], p.inputs["Normal"])
    return m


def plane(name, center, diameter, mat, spin=0):
    bpy.ops.mesh.primitive_plane_add(size=diameter, location=center, rotation=(0, 0, spin))
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    return o


def box(name, center, size, mat, rotation=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=center, size=1)
    o = bpy.context.object
    o.name = name
    o.data.transform(Matrix.Diagonal(Vector((*size, 1))))
    o.rotation_euler = rotation
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("Edge", "BEVEL")
        b.width = bevel
        b.segments = 4
        b.harden_normals = True
    return o


def model(item, where=(0, 0, 0), scale=1.0, rotation=(0, 0, 0), keep=None):
    old = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(LIB / item / "model.gltf"))
    obs = sorted(set(bpy.data.objects) - old, key=lambda o: o.name)
    transform = (
        Matrix.Translation(Vector(where))
        @ Euler(rotation).to_matrix().to_4x4()
        @ Matrix.Scale(scale, 4)
    )
    for o in obs:
        if o.parent is None:
            o.matrix_world = transform @ o.matrix_world
        if o.type == "MESH" and keep and not keep(o.name):
            o.hide_render = True
    bpy.context.view_layer.update()
    return obs


def shaders(objects):
    mats = {m for o in objects if o.type == "MESH" for m in o.data.materials}
    return [principled(m) for m in sorted(mats, key=lambda s: s.name)]


def rad(x):
    return math.radians(x)
