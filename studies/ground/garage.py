"""The workshop for the separate rolling-tire illustration. Blender 4.5 LTS."""

from math import sin, cos, pi, tau
import random

import bpy

from core import model, plane, box, surface, area, principled, matte, sky, rad
from hardware import drum, wire, coating, UP


def seated(item, x, y, angle=0, spin=0, level=0.0):
    """Place evaluated geometry on the support it actually rests on, at the exported scale."""
    nodes = model(item, (x, y, 0), rotation=(rad(spin), 0, rad(angle)))
    low = min(
        (node.matrix_world @ v.co).z
        for node in nodes
        if node.type == "MESH"
        for v in node.data.vertices
    )
    for node in nodes:
        if node.parent is None:
            node.location.z += level - low
    bpy.context.view_layer.update()
    return nodes


def slab():
    m = surface("concrete_floor_worn_001", 0.89, scale=4.0, shift=(0.16, 0.36))
    sh = principled(m)
    nodes = m.node_tree.nodes
    link = m.node_tree.links.new
    # Worn marking in the slab material keeps even the tire's smallest gap measurable.
    co = nodes.new("ShaderNodeTexCoord").outputs["Object"]

    def field(scale, detail=4):
        t = nodes.new("ShaderNodeTexNoise")
        link(co, t.inputs[0])
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = detail
        return t.outputs["Fac"]

    def mathnode(op, a, b=0):
        n = nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if hasattr(v, "node"):
                link(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n.outputs[0]

    sep = nodes.new("ShaderNodeSeparateXYZ")
    link(co, sep.inputs[0])
    coarse = field(4.0, 5)
    fine = field(157.0, 5)
    ragged = mathnode("MULTIPLY", 0.013, field(49, 4))
    edge = mathnode("ABSOLUTE", mathnode("ADD", mathnode("ADD", sep.outputs["Y"], 0.296), ragged))
    mark = mathnode("LESS_THAN", edge, 0.034)
    grit = mathnode("ADD", mathnode("MULTIPLY", 0.32, coarse), mathnode("MULTIPLY", 0.68, fine))
    coverage = mathnode("MULTIPLY", mark, mathnode("GREATER_THAN", grit, 0.46))
    paint = nodes.new("ShaderNodeMixRGB")
    link(mathnode("MULTIPLY", coverage, 0.75), paint.inputs[0])
    link(sh.inputs["Base Color"].links[0].from_socket, paint.inputs[1])
    paint.inputs[2].default_value = (0.47, 0.239, 0.026, 1)
    matte_mix = nodes.new("ShaderNodeMixRGB")
    matte_mix.blend_type = "MULTIPLY"
    link(mathnode("MULTIPLY", coarse, 0.84), matte_mix.inputs[0])
    link(paint.outputs[0], matte_mix.inputs[1])
    matte_mix.inputs[2].default_value = (0.56, 0.49, 0.44, 1)
    link(matte_mix.outputs[0], sh.inputs["Base Color"])
    rough = sh.inputs["Roughness"].links[0].from_socket
    factor = mathnode("ADD", 0.26, mathnode("MULTIPLY", 0.72, field(1.92, 6)))
    link(mathnode("MAXIMUM", 0.25, mathnode("MULTIPLY", rough, factor)), sh.inputs["Roughness"])
    plane("Floor", (0, 0, 0), 12, m)


def shell():
    brick = surface("concrete_block_wall_03", 0.82, scale=5.5, shift=(0.13, 0.19))
    blue = coating(
        "Storm blue",
        (0.016, 0.053, 0.06),
        (0.099, 0.199, 0.193),
        0.46,
        0.23,
        0.16,
        grain=1.9,
        aging=0.12,
    )
    beam = coating(
        "Red oxide",
        (0.098, 0.021, 0.013),
        (0.317, 0.064, 0.026),
        0.57,
        0.31,
        0.09,
        grain=1.5,
        aging=0.079,
    )
    zinc = coating(
        "Galvanized pipes", (0.139, 0.134, 0.108), (0.337, 0.348, 0.332), 0.337, 0.82, grain=0.7
    )
    wood = surface("wood_table_worn", 0.7, scale=1.33)
    coal = matte("Cast steel", (0.036, 0.041, 0.034), 0.43, 0.72)
    gasket = matte("Rubber pads", (0.012, 0.009, 0.007), 0.62)
    wall = plane("Blocks", (0, 3.47, 1.5), 10, brick)
    wall.rotation_euler.x = pi / 2
    box("Lower wall", (0, 3.434, 0.424), (9, 0.029, 0.848), blue, bevel=0.005)
    box("Dado", (0, 3.406, 0.841), (9, 0.042, 0.025), coal, bevel=0.003)
    box("Toe", (0, 3.393, 0.042), (9, 0.071, 0.093), coal, bevel=0.006)
    for i in range(7):
        x = -3.74 + 1.27 * i
        box("Upright", (x, 3.302, 1.754), (0.114, 0.137, 3.5), beam, bevel=0.009)
        box("Footplate", (x, 3.302, 0.025), (0.208, 0.202, 0.05), coal, bevel=0.007)
        for j in (-1, 1):
            drum("Foot fastener", (x * 1000 + j * 76, 3239, 28), 0, 34, 11, zinc, 2, UP, steps=6)
    for i in range(3):
        z = 1.15 + i * 0.083
        wire("Conduit", [[(-4200, 3335, z * 1000), (4200, 3335, z * 1000)]], 15, zinc)
        for k in range(8):
            drum(
                "Sleeve",
                (-3640 + k * 1070, 3335, z * 1000),
                0,
                42,
                21,
                coal,
                2,
                (1, 0, 0),
                steps=20,
            )
    for x in (-2.36, 2.63):
        wire("Standpipe", [[(1000 * x, 3240, 0), (1000 * x, 3240, 2930)]], 32, beam)
        for z in (110, 535, 840, 1450):
            drum("Joint", (1000 * x, 3240, z), 0, 42, 44, zinc, 2, UP, steps=32)
    # Workbench across the back, including the things that hold its mass.
    for x in (-1.92, -0.18):
        for y in (2.42, 3.01):
            box("Foot", (x, y, 0.008), (0.084, 0.084, 0.016), gasket, bevel=0.002)
            box("Square steel post", (x, y, 0.424), (0.071, 0.071, 0.82), beam, bevel=0.004)
    box("Shelf", (-1.05, 2.72, 0.21), (1.84, 0.701, 0.059), coal, bevel=0.004)
    box("Top frame", (-1.05, 2.72, 0.8), (1.982, 0.76, 0.11), beam, bevel=0.004)
    # Board UVs are generated by box primitives.
    box("Worktop", (-1.05, 2.72, 0.879), (2.042, 0.811, 0.062), wood, bevel=0.005)
    seated("metal_tool_chest", -1.52, 2.67, -4, level=0.91)
    seated("small_oil_can_01", -0.478, 2.58, -24, level=0.91)
    seated("metal_jerrycan", -1.50, 2.72, 18, level=0.2395)
    seated("metal_toolbox", -1.108, 2.68, -8, level=0.2395)
    seated("tool_cart", 1.388, 2.512, -13)
    seated("metal_stool_03", -0.246, 1.78, -19)
    seated("korean_fire_extinguisher_01", -2.2, 1.55, -31)
    seated("barrel_03", -3.29, 2.23, -14)
    seated("barrel_03", 2.74, 2.76, 31)
    seated("tire_pump", -1.478, 1.80, 11)
    seated("old_tyre", 1.888, 1.32, 4, 90)
    seated("old_tyre", 1.91, 1.328, -9, 90, level=0.165)
    seated("old_tyre", 1.866, 1.32, 9, 90, level=0.330)
    # The tire rolls down the open center. Nothing in the wheel route is displaced.
    seated("ratchet_wrench", -0.745, -0.363, -76, 90)
    seated("combination_wrench", 0.72, -0.406, 64)
    seated("small_oil_can_01", 1.041, 0.58, -27)
    seated("metal_toolbox", -1.202, 0.763, -11)

    def fastener(x, y, r):
        drum("Loose washer", (x, y, 0), 0, 3, r + 3, zinc, 0.55, UP, steps=32)
        drum("Loose nut", (x, y, 3), 0, 9, r, coal, 0.42, UP, steps=6)
        drum("Recess", (x, y, 12), 0, 0.14, r * 0.46, gasket, 0.02, UP, steps=17)

    for x, y in [(-493, -352), (-522, -391), (526, -348), (475, -366), (457, -399)]:
        fastener(x, y, 10.7)
    wire(
        "Air line",
        [
            [
                (-2600, 1310, 9),
                (-1740, 995, 9),
                (-1630, 569, 9),
                (-1245, 392, 9),
                (-733, 472, 9),
                (-470, 793, 9),
                (-621, 1029, 9),
                (-847, 873, 9),
                (-828, 729, 9),
            ]
        ],
        9,
        beam,
        bezier=True,
        segments=4,
    )
    drum("Air chuck", (-828, 729, 9), -1, 44, 9, zinc, 0.7, (0.16, -0.99, 0), steps=22)
    drum("Collar", (-828, 729, 9), 43, 68, 6, coal, 0.5, (0.16, -0.99, 0), steps=18)
    # Scattered scale at the edges of the lane. Keep the support strip clear.
    rng = random.Random(4171)
    flecks = [
        coating("Flaked paint", (0.192, 0.086, 0.013), (0.523, 0.286, 0.052), 0.61, 0.21),
        matte("Scale", (0.043, 0.033, 0.022), 0.74, 0.27),
        matte("Grit", (0.024, 0.022, 0.019), 0.76, 0.11),
    ]
    for finish in flecks:
        pts = []
        faces = []
        for _ in range(180):
            x = rng.uniform(-1.26, 1.2)
            y = rng.choice((rng.uniform(-0.64, -0.172), rng.uniform(0.153, 0.6)))
            if finish == flecks[0]:
                y = rng.gauss(-0.301, 0.038)
            r = 0.38 + 3.64 * rng.random() ** 4
            if abs(y) < 0.138:
                continue
            base = len(pts)
            pts.append((1000 * x, 1000 * y, 0.29 * r))
            for j in range(6):
                t = tau * j / 6
                pts.append(
                    (1000 * x + r * cos(t), 1000 * y + r * rng.uniform(0.26, 0.92) * sin(t), 0.024)
                )
            for j in range(6):
                faces.append((base, base + 1 + j, base + 1 + (j + 1) % 6))
        from hardware import mesh

        mesh("Floor fragments", pts, faces, finish, smooth=False)
    # Side glazing behind the work area.
    pane = matte("Ribbed frosted glass", (0.089, 0.141, 0.136), 0.419)
    light = principled(pane)
    light.inputs["Emission Color"].default_value = (0.46, 0.709, 1, 1)
    light.inputs["Emission Strength"].default_value = 3.1
    for i in range(7):
        xx = -1.4 + i * 0.39
        for j in range(3):
            box("Factory window", (xx, 3.348, 1.685 + 0.486 * j), (0.369, 0.027, 0.465), pane)
        box("Mullion", (xx - 0.195, 3.315, 2.17), (0.023, 0.046, 1.48), coal, bevel=0.003)


def lights():
    sky("machine_shop_02", 0.172, rad(132))
    # Strong, warm side window. A cooler roof and the open door supply the remaining light.
    area("West door", (-2.50, -1.47, 1.74), (0, 0, 0.31), 0.265, 930, (1, 0.711, 0.496), 0.464)
    area(
        "North window",
        (1.376, 1.28, 1.62),
        (0.098, 0.038, 0.25),
        0.718,
        279,
        (0.484, 0.714, 1),
        0.90,
    )
    area("Strip light", (0.2, -1.5, 1.66), (0.21, 0.11, 0.3), 1.52, 16.4, (0.817, 0.938, 1), 0.12)
    area("Bench fill", (-1.39, 1.44, 2.6), (-1.28, 2.72, 0.93), 0.8, 41, (1, 0.703, 0.438), 0.415)
    area("Sign reflection", (1.193, -0.54, 0.72), (0, 0, 0.25), 0.075, 17.8, (1, 0.725, 0.36), 0.84)
    # Shadow breaks are cast by actual window bars.
    steel = matte("Jambs", (0.018, 0.02, 0.017), 0.69, 0.4)
    for j in range(7):
        box("Bar", (-1.82, -1.26 + 0.527 * j, 1.37), (0.074, 0.073, 3.15), steel)
    for j in range(5):
        box("Lintel", (-1.82, -0.55, 0.612 + 0.588 * j), (0.084, 3.57, 0.067), steel)


def build():
    slab()
    shell()
    lights()
