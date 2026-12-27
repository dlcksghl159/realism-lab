"""Thin leaves against a warm, low sun. Fixed plants and camera for each material test."""

from math import pi, sin
from random import Random

import bpy
from mathutils import Euler, Matrix, Vector

from core import LIB, area, camera, model, obj, plane, rad, shaders, sky, surface, aim


def thin_sheet(bs, fraction):
    # Mix in colored transmission only inside the existing cutout.
    # A Translucent node alone would fill the transparent parts of the cards.
    tree = bs.id_data
    link = tree.links.new
    out = next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL")
    leaf = tree.nodes.new("ShaderNodeBsdfTranslucent")
    base = bs.inputs["Base Color"].links[0].from_socket
    link(base, leaf.inputs["Color"])
    if bs.inputs["Normal"].is_linked:
        link(bs.inputs["Normal"].links[0].from_socket, leaf.inputs["Normal"])
    blend = tree.nodes.new("ShaderNodeMixShader")
    factor = tree.nodes.new("ShaderNodeMath")
    factor.operation = "MULTIPLY"
    factor.inputs[1].default_value = fraction
    alpha = bs.inputs["Alpha"]
    if alpha.is_linked:
        link(alpha.links[0].from_socket, factor.inputs[0])
    else:
        factor.inputs[0].default_value = alpha.default_value
    link(factor.outputs[0], blend.inputs[0])
    link(out.inputs[0].links[0].from_socket, blend.inputs[1])
    link(leaf.outputs[0], blend.inputs[2])
    link(blend.outputs[0], out.inputs[0])


def attach_alpha(bs, name):
    # These pinned JPEG variants ship a separate PNG mask on the asset page.
    tree = bs.id_data
    mask = tree.nodes.new("ShaderNodeTexImage")
    mask.image = bpy.data.images.load(str(LIB / name / "alpha.png"), check_existing=True)
    mask.image.colorspace_settings.name = "Non-Color"
    cut = tree.nodes.new("ShaderNodeMath")
    cut.operation = "GREATER_THAN"
    cut.inputs[1].default_value = 0.5
    tree.links.new(mask.outputs["Color"], cut.inputs[0])
    tree.links.new(cut.outputs[0], bs.inputs["Alpha"])


def library(name, transmission=0, mask=True):
    obs = model(name)
    for o in obs:
        o.hide_render = True
    if (LIB / name / "alpha.png").exists():
        for bs in shaders(obs):
            if mask:
                attach_alpha(bs, name)
            if transmission:
                thin_sheet(bs, transmission)
    return [o for o in obs if o.type == "MESH"]


def drop(src, x, y, z, s, spin, tilt=0):
    ob = obj(src.name, src.data)
    # Preserve the authored Z datum. Recenter only XY, as the sources are collections.
    world = src.matrix_world
    corners = [world @ Vector(v) for v in src.bound_box]
    mid = sum(corners, Vector()) / len(corners)
    mid.z = 0
    ob.matrix_world = (
        Matrix.Translation(Vector((x, y, z)))
        @ Euler((tilt, 0, spin)).to_matrix().to_4x4()
        @ Matrix.Scale(s, 4)
        @ Matrix.Translation(-mid)
        @ world
    )
    return ob


def build(mode):
    rng = Random(642)
    strength = {"raw": 0.0, "opaque": 0.0, "thin": 0.43, "excess": 0.94}[mode]
    sky("forest_grove", 0.58, rad(117))
    plane("Leaf litter", (0, 0, -0.009), 12.0, surface("forest_ground_05", 1.0, scale=6.0), rad(14))
    model("tree_stump_01", (0.38, 0.48, -0.02), 1.08, (0, 0, rad(155)))
    rocks = library("rock_moss_set_01")
    ferns = library("fern_02", strength, mask=mode != "raw")
    grass = library("grass_medium_01", strength, mask=mode != "raw")
    flowers = library("dandelion_01", strength, mask=mode != "raw")
    moss = library("moss_01", strength * 0.4, mask=mode != "raw")
    camera((0.25, -1.275, 0.315), (-0.026, 0.036, 0.163), 50, 6.3, (0.015, -0.116, 0.173))
    for x, y, s in [
        (-0.42, 0.35, 0.12),
        (0.55, -0.34, 0.16),
        (-0.31, -0.5, 0.075),
        (-0.88, 0.49, 0.30),
        (-0.8, -0.12, 0.21),
    ]:
        drop(rng.choice(rocks), x, y, -0.046, s, rng.random() * 3)
    for x, y, s, rot in [
        (-0.162, -0.038, 0.87, 0.41),
        (-0.27, 0.43, 0.85, 1.5),
        (0.29, -0.35, 0.51, -1.1),
        (-0.62, 0.04, 1.08, 0.8),
        (0.74, 0.06, 0.92, 1.4),
        (0.11, 0.80, 1.14, 0),
        (-0.52, -0.57, 0.72, 2.1),
        (-0.8, 0.81, 1.3, 0.26),
    ]:
        drop(ferns[1], x, y, -0.01, s, rot)
    for i in range(215):
        x = rng.uniform(-1.62, 1.62)
        y = rng.uniform(-0.66, 2)
        if -0.19 < x < 0.35 and -0.60 < y < 0.15:
            continue
        drop(rng.choice(grass), x, y, -0.013, rng.uniform(0.35, 1.21), rng.random() * 2 * pi)
    for i in range(31):
        x, y = rng.uniform(-2.5, 2.5), rng.uniform(0.88, 3)
        drop(rng.choice(ferns), x, y, -0.01, rng.uniform(0.7, 1.7), rng.random() * 2 * pi)
    for i in range(16):
        drop(
            rng.choice(rocks),
            rng.uniform(-3, 3),
            rng.uniform(1.5, 4),
            -0.054,
            rng.uniform(0.25, 1.3),
            rng.random() * 2 * pi,
        )
    for x, y, s in [
        (0.122, -0.155, 1.29),
        (0.217, -0.116, 0.98),
        (-0.34, -0.2, 0.66),
        (-0.44, 0.08, 0.82),
    ]:
        drop(flowers[0], x, y, -0.012, s, 0.0)
    for i in range(860):
        x, y = rng.uniform(-0.48, 0.50), rng.uniform(-0.42, 0.02)
        if sin(22 * x + 7 * y) + sin(37 * y) < -0.04:
            drop(rng.choice(moss), x, y, -0.011, rng.uniform(0.72, 1.66), rng.random() * 2 * pi)
    # Branches overhead cast dappled shadows without a baked screen-space mask.
    for i in range(7):
        drop(
            rng.choice(ferns),
            rng.uniform(-1.3, 1.25),
            rng.uniform(1.4, 2.75),
            rng.uniform(0.86, 1.4),
            rng.uniform(1.0, 1.6),
            rng.random() * 2 * pi,
        )
    light = bpy.data.lights.new("Afternoon", "SUN")
    light.energy = 12.5
    light.color = (1.0, 0.82, 0.56)
    light.angle = rad(2.3)
    aim(obj("Afternoon", light), (-0.92, 2.14, 1.12), (0, 0, 0))
    area("Cool sky", (0.4, -0.65, 1.6), (0, 0, 0), 1.5, 23.0, (0.44, 0.71, 1.0))
