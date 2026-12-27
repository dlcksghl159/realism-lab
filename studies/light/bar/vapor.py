"""Thin scattering volumes in the film. Procedural density, not a thermal simulation."""

import bpy
from math import sin, cos
from finish import block


def plume(name, pos, dims, density, parent=None):
    medium = bpy.data.materials.new(name)
    medium.use_nodes = True
    medium.cycles.volume_step_rate = 2.7
    nt = medium.node_tree
    nt.nodes.clear()
    add = nt.nodes.new
    link = nt.links.new
    target = add("ShaderNodeOutputMaterial")

    def assign(inp, value):
        if isinstance(value, (tuple, float, int)):
            inp.default_value = value
        else:
            link(value, inp)

    def op(code, a, b, clip=False):
        node = add("ShaderNodeMath")
        node.operation = code
        node.use_clamp = clip
        assign(node.inputs[0], a)
        assign(node.inputs[1], b)
        return node.outputs[0]

    def vop(code, a, b):
        node = add("ShaderNodeVectorMath")
        node.operation = code
        assign(node.inputs[0], a)
        assign(node.inputs[1], b)
        return node.outputs[0]

    def noise(a, s, detail):
        n = add("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = s
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = 0.551
        assign(n.inputs[0], a)
        return n

    mapping = add("ShaderNodeMapping")
    xyz = add("ShaderNodeTexCoord").outputs["Generated"]
    link(xyz, mapping.inputs["Vector"])
    adv = mapping.inputs["Location"]
    field = mapping.outputs[0]
    # Broad rolling motion deforms a thinner density sheet.
    displacement = vop("SUBTRACT", noise(field, 3.1, 1.8).outputs["Color"], (0.5, 0.5, 0.5))
    shift = vop("MULTIPLY", displacement, (0.54, 0.64, 0.26))
    q = vop("ADD", xyz, shift)
    p = vop("SUBTRACT", q, (0.5, 0.5, 0.0))
    parts = add("ShaderNodeSeparateXYZ")
    link(p, parts.inputs[0])
    x, y, _ = parts.outputs
    raw = add("ShaderNodeSeparateXYZ")
    link(xyz, raw.inputs[0])
    z = raw.outputs["Z"]
    d2 = op("ADD", op("MULTIPLY", x, x), op("MULTIPLY", y, y))
    fall = op("POWER", op("SUBTRACT", 1.0, op("MULTIPLY", d2, 10.0), True), 2.25)
    edge = op("MULTIPLY", op("MULTIPLY", z, 16.0, True), op("SUBTRACT", 1.0, z, True))
    edge = op("MULTIPLY", edge, edge)
    field = vop("ADD", field, shift)
    fine = noise(vop("MULTIPLY", field, (1.0, 1.32, 0.61)), 7.6, 2.1).outputs[0]
    wave = op("ABSOLUTE", op("SUBTRACT", fine, 0.55), 0.0)
    bands = op("SUBTRACT", 1.0, op("MULTIPLY", wave, 20.7), True)
    filled = op("MULTIPLY", op("MULTIPLY", bands, edge), op("MULTIPLY", fall, density))
    scatter = add("ShaderNodeVolumeScatter")
    scatter.inputs["Color"].default_value = (0.971, 0.98, 1.0, 1.0)
    scatter.inputs["Anisotropy"].default_value = 0.27
    link(filled, scatter.inputs["Density"])
    link(scatter.outputs[0], target.inputs["Volume"])
    o = block(name, pos, dims, medium)
    o.parent = parent
    return adv


def warm(m, root):
    m.wisps = [
        plume("Heat at extraction", (0, -99, 143), (134, 106, 103), 16.7, root),
        plume("Heat above cup", (-61, -190, 143), (187, 171, 158), 10.3),
    ]


def shift(m, t):
    for j, control in enumerate(m.wisps):
        clock = t * (1.0 - 0.13 * j)
        control.default_value = (
            0.613 * j - 0.087 * clock + 0.013 * cos(5 * clock),
            0.016 * sin(3 * clock),
            -0.68 * clock,
        )
