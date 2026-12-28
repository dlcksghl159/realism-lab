"""Relight the exact Farwater silhouettes in a studio. Blender 4.5 LTS, no model edits."""

import argparse
import json
import math
from pathlib import Path
import struct
import sys
import bpy
from mathutils import Vector
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from screen import ART, ROOT, axes

PRESETS = [
    ("Battery", 20, 22, 4.0),
    ("Skipper", 340, -2, 1.5),
    ("Lifeboat", 65, 22, 1.5),
]
OUTPUT = ROOT / ".local/watch/props"


def geometry(name):
    raw = (ART / (name + ".glb")).read_bytes()
    length = struct.unpack_from("<I", raw, 12)[0]
    spec = json.loads(raw[20 : 20 + length])
    primitive = spec["meshes"][0]["primitives"][0]

    def read(i, n):
        a = spec["accessors"][i]
        view = spec["bufferViews"][a["bufferView"]]
        offset = length + 28 + a.get("byteOffset", 0) + view.get("byteOffset", 0)
        dtype = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
        return np.frombuffer(raw, dtype, n * a["count"], offset).reshape(-1, n).copy()

    fields = primitive["attributes"]
    return (
        read(fields["POSITION"], 3).astype("d"),
        read(fields["NORMAL"], 3),
        read(fields["COLOR_0"], 4) / 65535.0,
        read(fields["TEXCOORD_0"], 2),
        read(fields["TEXCOORD_1"], 2),
        read(primitive["indices"], 1).reshape(-1, 3),
    )


def surface(number):
    mat = bpy.data.materials.new(f"Kind {number}")
    mat.use_nodes = True
    graph = mat.node_tree
    nodes = graph.nodes
    connect = graph.links.new
    bsdf = nodes.get("Principled BSDF")

    def data(name):
        attr = nodes.new("ShaderNodeAttribute")
        attr.attribute_name = name
        return attr

    color = data("paint")
    connect(color.outputs["Color"], bsdf.inputs["Base Color"])
    rough = data("finish")
    bsdf.inputs["Metallic"].default_value = {1: 0.91, 4: 0.7, 6: 0.18, 10: 0.6}.get(
        number, 0.02
    )
    bsdf.inputs["Coat Weight"].default_value = {
        0: 0.42,
        1: 0.18,
        4: 0.87,
        5: 0.65,
        10: 0.22,
    }.get(number, 0.04)
    bsdf.inputs["Coat Roughness"].default_value = 0.16 if number in (0, 4, 5) else 0.3
    if number == 3:
        bsdf.inputs["Sheen Weight"].default_value = 0.26
    if number in (5, 6):
        connect(color.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.85 if number == 5 else 0.17
    if number == 7:
        image = nodes.new("ShaderNodeTexImage")
        image.image = bpy.data.images.load(str(ART / "type.png"), check_existing=True)
        image.image.colorspace_settings.name = "Non-Color"
        connect(image.outputs[0], bsdf.inputs["Alpha"])
    # Grain and coating do not displace vertices.
    coord = nodes.new("ShaderNodeTexCoord")
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 245 if number in (0, 1, 2) else 360
    noise.inputs["Detail"].default_value = 2.4
    noise.inputs["Roughness"].default_value = 0.63
    connect(coord.outputs["Object"], noise.inputs["Vector"])
    adjust = nodes.new("ShaderNodeMath")
    adjust.operation = "MULTIPLY_ADD"
    connect(noise.outputs[0], adjust.inputs[0])
    adjust.inputs[1].default_value = 0.52
    adjust.inputs[2].default_value = -0.295
    combine = nodes.new("ShaderNodeMath")
    combine.operation = "ADD"
    connect(rough.outputs["Fac"], combine.inputs[0])
    connect(adjust.outputs[0], combine.inputs[1])
    connect(combine.outputs[0], bsdf.inputs["Roughness"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.001
    bump.inputs["Strength"].default_value = {
        0: 0.28,
        1: 0.17,
        2: 0.33,
        3: 0.61,
        4: 0.03,
        10: 0.3,
    }.get(number, 0.12)
    connect(noise.outputs["Fac"], bump.inputs["Height"])
    connect(bump.outputs[0], bsdf.inputs["Normal"])
    return mat


def fixture(name, yaw, pitch, distance):
    pos, norm, color, uv, surface_map, faces = geometry(name)
    frame = np.array(axes(yaw, pitch))
    centre = (pos.min(0) + pos.max(0)) / 2
    diagonal = np.linalg.norm(np.ptp(pos, axis=0))
    # Preserve the physical camera. Flip normalized study U during overlay to
    # keep the models right-handed, including readable lettering.
    basis = frame[[0, 2, 1]].copy()
    basis[0] *= -1
    xyz = ((pos - centre) @ basis.T) / diagonal
    projected = xyz[:, [0, 2]] / (xyz[:, 1:2] + distance)
    span = abs(projected).max() * 2.05
    lo, hi = projected.min(0) / span, projected.max(0) / span
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(xyz.tolist(), [], faces.tolist())
    mesh.update()
    mesh.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
    mesh.normals_split_custom_set_from_vertices((norm @ basis.T).tolist())
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    pigments = mesh.color_attributes.new(
        name="paint", type="FLOAT_COLOR", domain="POINT"
    )
    pigments.data.foreach_set("color", np.array(color, "f").ravel())
    rough = mesh.attributes.new(name="finish", type="FLOAT", domain="POINT")
    rough.data.foreach_set("value", np.array((surface_map[:, 0] % 1) / 0.875, "f"))
    index = np.floor(surface_map[:, 0]).astype(int)
    kinds = np.unique(index)
    for kind in kinds:
        mesh.materials.append(surface(int(kind)))
    mesh.polygons.foreach_set(
        "material_index", np.searchsorted(kinds, index[faces[:, 0]]).astype("i")
    )
    mapping = mesh.uv_layers.new(name="uv")
    uv[:, 1] = 1 - uv[:, 1]
    mapping.data.foreach_set("uv", np.ascontiguousarray(uv[faces.ravel()], "f").ravel())
    mesh.update()
    return float(span), [
        float(0.5 + lo[0]),
        float(0.5 - hi[1]),
        float(hi[0] - lo[0]),
        float(hi[1] - lo[1]),
    ]


def light(label, location, energy, color, width, height):
    item = bpy.data.lights.new(label, "AREA")
    item.shape = "RECTANGLE"
    item.size = width
    item.size_y = height
    item.color = color
    item.energy = energy
    obj = bpy.data.objects.new(label, item)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (-Vector(location)).to_track_quat("-Z", "Y").to_euler()


def stage(name, yaw, pitch, distance, args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.max_bounces = 6
    scene.cycles.transparent_max_bounces = 6
    scene.render.film_transparent = True
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = args.size
    scene.render.resolution_y = args.size
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    if args.gpu:
        cycles = bpy.context.preferences.addons["cycles"].preferences
        cycles.compute_device_type = args.gpu
        cycles.get_devices()
        for d in cycles.devices:
            d.use = d.type == args.gpu
        if not any(d.use for d in cycles.devices):
            raise ValueError("Requested GPU unavailable")
        scene.cycles.device = "GPU"
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.color = (0.071, 0.091, 0.106)
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    span, bounds = fixture(name, yaw, pitch, distance)
    light("Key", (-1.22, -1.25, 1.52), 84, (1, 0.80, 0.55), 1.12, 0.66)
    light("Wall", (1.17, -0.74, 0.18), 41, (0.45, 0.72, 1), 0.25, 1.82)
    light("Strip", (1.18, 0.64, 1.35), 159, (0.64, 0.9, 1), 0.26, 1.68)
    light("Low", (-0.38, -1, -1), 14, (0.35, 0.63, 0.9), 1.1, 0.5)
    light("Edge", (-0.83, 0.74, 0.3), 19, (1, 0.51, 0.19), 0.11, 1.42)
    cam = bpy.data.cameras.new("Measure")
    cam.lens = cam.sensor_width / span
    current = bpy.data.objects.new("Portrait", cam)
    bpy.context.collection.objects.link(current)
    current.location = (0, -distance, 0)
    current.rotation_euler = (math.pi / 2, 0, 0)
    scene.camera = current
    scene.render.filepath = str(OUTPUT / (name + ".png"))
    bpy.ops.render.render(write_still=True)
    (OUTPUT / (name + ".json")).write_bytes(
        (json.dumps([name, yaw, pitch, distance, bounds]) + "\n").encode()
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--samples", type=int, default=96)
    parser.add_argument("--size", type=int, default=1024)
    parser.add_argument("--gpu", choices=("CUDA", "OPTIX", "HIP", "METAL"))
    parser.add_argument("--only")
    args = parser.parse_args(
        sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    )
    OUTPUT.mkdir(exist_ok=True, parents=True)
    for values in PRESETS:
        if not args.only or values[0] == args.only:
            stage(*values, args)
