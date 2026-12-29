"""Derive stable, dimensionless surface coordinates from the grip's tube layout."""

import numpy as np
import bpy

from blender_normals import node


def coordinates(mesh):
    runs = []
    for side in (-1, 1):

        def tube(width, steps, radius, length, phase, skin):
            u = np.linspace(0, 2 * np.pi, width + 1)
            z = np.linspace(0, length, steps + 1) + phase
            a, b = np.meshgrid(u, z)
            x = radius * np.cos(a)
            y = radius * np.sin(a)
            # Slope and spacing vary across a ridge. Both ring ends agree.
            b += 0.205 * np.sin(2 * a + 0.48 * b) + 0.28 * np.cos(a - b * 0.2)
            b *= 1 + 0.107 * np.sin(b * 0.47) / (1 + b * 0.04)
            runs.append(np.stack((x, y, b, np.full_like(a, skin)), 2).reshape(-1, 4))

        tube(13, 22, 1.77, 17.3, 2.5 + side, 1)
        for i in range(4):
            tube(10, 33, 0.94, (16.4, 19.7, 15.6, 18.2)[i], 5 + i * 7.1 + side, 1)
            tube(9, 15, 0.51, 4.7, i * 11, 0)
    p = np.vstack(runs)
    assert p.shape == (len(mesh.vertices), 4)
    for name, kind, attr, value in [
        ("Rings", "FLOAT_VECTOR", "vector", p[:, :3]),
        ("Skin", "FLOAT", "value", p[:, 3]),
    ]:
        mesh.attributes.new(name=name, type=kind, domain="POINT").data.foreach_set(
            attr, value.astype("f").ravel()
        )


def feet():
    coordinates(bpy.data.objects["Feet"].data)
    t = bpy.data.materials["Tarsi"].node_tree
    link = t.links.new
    shader = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    base = shader.inputs["Base Color"].links[0].from_socket
    base.node.location = (-820, 430)
    axis = node(t, "ShaderNodeAttribute", -1980, -65)
    axis.attribute_name = "Rings"
    skin = node(t, "ShaderNodeAttribute", -1290, -345)
    skin.attribute_name = "Skin"
    split = node(t, "ShaderNodeSeparateXYZ", -1760, 60)
    link(axis.outputs["Vector"], split.inputs[0])
    noise = node(t, "ShaderNodeTexNoise", -1760, -106)
    noise.inputs["Scale"].default_value = 4.8
    noise.inputs["Detail"].default_value = 2.65
    link(axis.outputs["Vector"], noise.inputs[0])
    low = node(t, "ShaderNodeTexNoise", -1750, 395)
    low.inputs["Scale"].default_value = 0.66
    low.inputs["Detail"].default_value = 2
    link(axis.outputs["Vector"], low.inputs[0])

    def math(x, y, op, *values):
        target = node(t, "ShaderNodeMath", x, y)
        target.operation = op
        for socket, value in zip(target.inputs, values):
            if isinstance(value, (int, float)):
                socket.default_value = value
            else:
                link(value, socket)
        return target.outputs[0]

    phase = math(-1510, 75, "MULTIPLY_ADD", noise.outputs[0], 0.493, split.outputs[2])
    ridge = math(-1300, 75, "FRACT", phase)
    tint = node(t, "ShaderNodeValToRGB", -1090, 65)
    link(ridge, tint.inputs[0])
    ramp = tint.color_ramp
    ramp.interpolation = "EASE"
    ramp.elements[0].color = (0.163, 0.163, 0.163, 1)
    ramp.elements[1].color = ramp.elements[0].color
    for at, light in ((0.1, 0.66), (0.38, 0.83), (0.81, 0.99), (0.948, 0.69)):
        ramp.elements.new(at).color = (light, light, light, 1)
    var = math(-1260, 329, "MULTIPLY_ADD", low.outputs[0], 1.15, 0.293)
    amt = math(-749, 66, "MULTIPLY", tint.outputs[0], var)
    corals = node(t, "ShaderNodeMixRGB", -552, 112)
    for i, rgb in enumerate(((0.375, 0.237, 0.247, 1), (1, 1.14, 1.89, 1))):
        corals.inputs[i + 1].default_value = rgb
    link(amt, corals.inputs[0])
    multiply = node(t, "ShaderNodeMixRGB", -273, 282)
    multiply.blend_type = "MULTIPLY"
    link(skin.outputs["Fac"], multiply.inputs[0])
    link(base, multiply.inputs[1])
    link(corals.outputs[0], multiply.inputs[2])
    link(multiply.outputs[0], shader.inputs["Base Color"])
    form = math(-737, -188, "MULTIPLY", skin.outputs["Fac"], tint.outputs[0])
    relief = math(-512, -214, "MULTIPLY_ADD", noise.outputs[0], 0.715, form)
    bump = node(t, "ShaderNodeBump", -277, -172)
    link(relief, bump.inputs["Height"])
    bump.inputs["Strength"].default_value = 0.66
    bump.inputs["Distance"].default_value = 0.000095
    link(bump.outputs["Normal"], shader.inputs["Normal"])
    rough = math(-510, -495, "MULTIPLY_ADD", low.outputs[0], -0.26, 0.617)
    link(rough, shader.inputs["Roughness"])


def bill():
    t = bpy.data.materials["Bill"].node_tree
    shader = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    tex = next(n for n in t.nodes if n.type == "TEX_IMAGE")
    bump = node(t, "ShaderNodeBump", -332, -127)
    bump.inputs["Distance"].default_value = 0.00034
    bump.inputs["Strength"].default_value = 0.585
    t.links.new(tex.outputs["Color"], bump.inputs["Height"])
    t.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    shine = node(t, "ShaderNodeMapRange", -556, -303)
    shine.inputs["From Min"].default_value = 0.22
    shine.inputs["From Max"].default_value = 0.87
    shine.inputs["To Min"].default_value = 0.64
    shine.inputs["To Max"].default_value = 0.24
    t.links.new(tex.outputs["Color"], shine.inputs[0])
    t.links.new(shine.outputs[0], shader.inputs["Roughness"])
