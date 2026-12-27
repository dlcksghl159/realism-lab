"""Joinery, tiled back wall and small utensils for the morning window."""

import random
from core import rad, area, sky, matte, principled
from hardware import lathe, drum, lettering, wire, UP, FRONT, coating
from finish import block, ring, glass, thin_shadow
from counter import seated
from pottery import cup


def walls(m):
    rng = random.Random(2892)
    x0 = -465
    block("Splashback", (538, 853, 500), (2006, 56, 2240), m.plaster, 3)
    m.frame = coating(
        "Window lacquer", (0.008, 0.017, 0.013), (0.04, 0.053, 0.042), 0.453, 0.27, 0.198, 0.46
    )
    m.grout = matte("Grout", (0.168, 0.165, 0.134), 0.82)
    block("Pointing", (538, 820, 298), (2006, 14, 876), m.grout, 0.7)
    tiles = []
    for k in range(6):
        scale = rng.uniform(0.71, 1.19)
        tiles.append(
            coating(
                "Celadon tile",
                (0.021 * scale, 0.082 * scale, 0.064 * scale),
                (0.122 * scale, 0.222 * scale, 0.169 * scale),
                0.191,
                0,
                0.671,
                0.427,
            )
        )
    w, h = 149.0, 73.0
    for j in range(11):
        z = -71 + j * h
        x = x0
        for i in range(12):
            width = w * (0.5 if i == 0 and j % 2 else 1.0)
            block(
                "Tile",
                (x + width / 2, 812 + rng.uniform(-1.0, 0.91), z),
                (width - 2.8, 10.4, h - 2.8),
                rng.choice(tiles),
                2.97,
                (
                    rng.uniform(-0.009, 0.009),
                    rng.uniform(-0.007, 0.007),
                    rng.uniform(-0.008, 0.008),
                ),
                3,
            )
            x += width
    # A projecting frame catches the grazing light and gives the window depth.
    for x in (x0 - 12, x0 - 47):
        block("Jamb", (x, 800, 571), (29, 121, 2014), m.walnut, 3.0)
        block("Applied bead", (x, 738, 571), (24, 13, 2014), m.frame, 4.0)
    for x in (-761, -1020):
        block("Sash", (x, 809, 589), (23, 81, 1840), m.frame, 2.8)
    for z in (51, 391, 717, 1043):
        block("Transom", (-848, 805, z), (684, 89, 22), m.frame, 2.01)
    block("Sill", (-831, 741, -8), (744, 215, 34), m.walnut, 3.8)
    # Side lights cast across the counter through these two sets of real bars.
    for y in (-846, -403, 52, 540, 834):
        block("Mullion", (-807, y, 839), (74, 38, 2040), m.frame, 3.81)
        block("Bead", (-768, y, 839), (8, 44, 2040), m.frame, 2.73)
    for z in (87, 414, 738, 1062, 1386):
        block("Muntin", (-808, 0, z), (71, 1704, 22), m.frame, 2.61)
    block("Rear counter", (0, 660, -84), (2600, 279, 52), m.walnut, 3.1)
    block("Edge", (0, 515, -68), (2600, 21, 25), m.frame, 4.1)
    block("Shelf", (330, 694, 358), (1534, 218, 28), m.walnut, 3.8)
    block("Shelf nosing", (330, 584, 357), (1534, 4, 5), m.brass, 1.93)
    for x in (-398, -238, 255, 707):
        p = (x, 800, 0)
        drum("Shelf plate", p, 0, 12, 17, m.brass, 2.1, FRONT)
        drum("Downpipe", (x, 689, 0), -58, 715, 9.26, m.copper, 1.42, UP, steps=48)
        for z in (-58, 199, 330, 372):
            drum("Coupling", (x, 689, 0), z, z + 15, 13.4, m.rim, 1.84, UP, steps=48)
        wire(
            "Shelf brace",
            [[(x, 799, 256), (x, 788, 263), (x, 695, 333), (x, 641, 344)]],
            6.4,
            m.brass,
            bezier=True,
        )


def pantry(m):
    m.brown = glass("Umber", (0.532, 0.224, 0.068), 0.13, 1.47)
    thin_shadow(m.brown)
    m.honey = coating(
        "Oxide glaze", (0.133, 0.029, 0.009), (0.497, 0.142, 0.028), 0.238, 0, 0.57, 0.41
    )
    m.paper = coating("Stock", (0.384, 0.278, 0.149), (0.848, 0.716, 0.481), 0.76, 0, 0, 0.64)
    m.peat = coating("Letterpress", (0.011, 0.018, 0.011), (0.043, 0.068, 0.056), 0.65, 0, 0, 0.26)
    m.carafe = glass("Old bottle", (0.32, 0.47, 0.24), 0.164, 1.519)
    thin_shadow(m.carafe)


def bottle(m, pos, size, body, style=0):
    x, y, z = pos

    def section(points):
        return [(a * size, b * size) for a, b in points]

    lathe(
        "Bottle",
        pos,
        section(
            [
                (0, 32.1),
                (2, 35),
                (8, 36.28),
                (132, 36.05),
                (137, 35.74),
                (143, 33.87),
                (149, 30.66),
                (157, 21.18),
                (164, 16.92),
                (169, 15.44),
                (207, 14.49),
                (210, 16.75),
                (216.1, 16.83),
                (217.04, 16.01),
                (216.9, 12.74),
                (211, 12.0),
                (165, 12.8),
                (157, 15.58),
                (142, 31.32),
                (133, 33.42),
                (8.0, 33.48),
                (7.0, 32.4),
            ]
        ),
        body,
        UP,
        steps=64,
    )
    drum("Stopper", pos, 212 * size, 231 * size, 14.4 * size, m.walnut, 1.4, UP, steps=48)
    if style:
        lathe(
            "Wrapped label",
            pos,
            section([(34, 36.67), (105, 36.43)]),
            m.paper if style == 1 else m.peat,
            UP,
            steps=64,
            cap=False,
        )
        for i in (39, 99):
            ring(
                "Foil",
                pos,
                i * size,
                (36.59 if i < 50 else 36.51) * size,
                0.72 * size,
                m.brass,
                steps=64,
            )
        lettering(
            "Nº  0" + str(style + 1),
            (x, y - 36.66 * size, z + 70 * size),
            9 * size,
            m.ink if style == 1 else m.paper,
        )


def can(m, x, y, z, r, h, mat):
    p = x, y, z
    drum("Canister", p, 0, h, r, mat, 2.8, UP, steps=108)
    for t in (3, 8, h - 11, h - 14):
        ring("Band", p, t, r, 0.64, m.brass, steps=108)
    drum("Seal", p, h, h + 1, r - 1.2, m.iron, 0.4, UP)
    drum("Lid", p, h + 1, h + 13, r + 1.66, m.walnut, 2.3, UP)
    drum("Brass knob", p, h + 13, h + 25, 5, m.brass, 0.77, UP)
    drum("Cap", p, h + 21, h + 29, 12, m.rim, 3.0, UP)
    block("Label", (x, y - r - 0.51, z + h * 0.53), (43, 2.67, 28), m.brass, 1.2)
    block("Inlay", (x, y - r - 1.9, z + h * 0.53), (40, 0.57, 25), m.green, 0.2)
    lettering(
        "DARK" if mat == m.green else "HOUSE" if mat == m.cream else "DECAF",
        (x, y - r - 2.23, z + h * 0.53),
        6.81,
        m.dial,
        0.051,
        tracking=1.24,
    )


def items(m):
    pantry(m)
    for x, scale in ((-298, 1.33), (-177, 1.11), (-67, 1.23), (364, 0.92)):
        bottle(m, (x, 620, 372), scale, m.brown, 1)
    for i in range(2):
        cup(m, (38 + i * 106, 632, 372), m.white, 0.72, rad(118), flipped=True)
    can(m, -184, 616, -58, 51, 131, m.green)
    bottle(m, (-17, 677, -58), 1.32, m.brown, 1)
    bottle(m, (-82, 596, -58), 1.06, m.carafe, 2)
    bottle(m, (66, 633, -58), 0.935, m.brown)
    seated("metal_jug", 515, 277, 32, 0, 0.73)
    can(m, -178, 217, 0, 59.1, 167, m.green)
    can(m, -273, 317, 0, 63.8, 228, m.cream)
    can(m, -401, 235, 0, 54, 144, m.honey)
    seated("wooden_bowl_02", -451, 112, 36, 0, 1.02)
    seated("lemon", -452, 114, 73, 36, 0.97, tilt=61)
    seated("lemon", -497, 14, 17, 0, 0.94, tilt=88)
    seated("vintage_electric_kettle", -553, 414, 21, 0, 0.779)
    bottle(m, (392, 32, 0), 1.03, m.brown, 1)
    bottle(m, (481, 99, 0), 1.24, m.carafe, 2)


def sunshine(name, eye, target, energy, angle, rgb):
    from core import obj, aim
    import bpy

    light = obj(name, bpy.data.lights.new(name, "SUN"))
    aim(light, eye, target)
    light.data.color = rgb
    light.data.energy = energy
    light.data.angle = rad(angle)
    return light


def leaves(item, x, y, yaw, z, scale):
    """The referenced JPEG has no alpha. Bind the separate leaf coverage map."""
    import bpy
    from core import LIB, texture

    before = set(bpy.data.materials)
    seated(item, x, y, yaw, z, scale)
    (leaf,) = [v for v in set(bpy.data.materials) - before if "leaves" in v.name.lower()]
    nt = leaf.node_tree
    link = nt.links.new
    p = principled(leaf)
    tex = nt.nodes.new("ShaderNodeTexCoord")
    alpha = texture(leaf, LIB / item / "alpha.png", tex.outputs["UV"])
    link(alpha, p.inputs["Alpha"])
    transmission = nt.nodes.new("ShaderNodeBsdfTranslucent")
    link(p.inputs["Base Color"].links[0].from_socket, transmission.inputs[0])
    mix = nt.nodes.new("ShaderNodeMixShader")
    # Use the same outline for transmitted and returned light.
    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix2 = nt.nodes.new("ShaderNodeMixShader")
    link(alpha, mix2.inputs[0])
    link(trans.outputs[0], mix2.inputs[1])
    link(transmission.outputs[0], mix2.inputs[2])
    mix.inputs[0].default_value = 0.31
    link(p.outputs[0], mix.inputs[1])
    link(mix2.outputs[0], mix.inputs[2])
    output = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    link(mix.outputs[0], output.inputs[0])


def street(m):
    # A warm return and out-of-focus casement outside.
    outside = matte("Sun on render", (0.816, 0.741, 0.512), 0.85)
    shader = principled(outside)
    shader.inputs["Emission Color"].default_value = (0.83, 0.97, 1.0, 1.0)
    shader.inputs["Emission Strength"].default_value = 3.8
    block("Opposite wall", (-1370, 3290, 411), (4300, 120, 4310), outside, 16)
    for x in (-1630, -410):
        block("Opposite window", (x, 3217, 300), (747, 84, 1469), m.frame, 17)
        block("Court window rail", (x, 3168, 300), (773, 45, 47), m.cream, 4)
        block("Court window rail", (x, 3168, 300), (31, 45, 1504), m.cream, 4)
    block("Window stand", (-654, 654, -85), (302, 182, 48), m.wood, 3)
    leaves("potted_plant_02", -663, 651, 38, -61, 0.592)
    leaves("potted_plant_01", -965, 1380, 212, -608, 1.113)
    seated("potted_plant_04", -580, -316, 28, 0, 1.08)


def morning():
    sky("comfy_cafe", 0.18, rad(147))
    target = (0.0, -0.038, 0.145)
    sunshine("Nine thirty", (-1.32, -0.214, 0.962), target, 33.7, 1.48, (1, 0.713, 0.395))
    area("North sky", (-1.15, -0.088, 0.81), target, 1.82, 23, (0.56, 0.72, 1), 1.56)
    area("Street", (-0.675, 1.225, 0.65), target, 0.71, 37, (0.685, 0.851, 1), 1.26)
    area("Cloud", (0.728, -0.31, 0.68), (0.04, -0.045, 0.1), 0.37, 5, (0.638, 0.8, 1), 0.81)
    area("Lintel", (-0.325, -0.942, 1.206), target, 0.45, 12, (1, 0.631, 0.331), 0.586)
