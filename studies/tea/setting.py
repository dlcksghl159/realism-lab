"""Physical set for the tea room. Positions are millimeters in the shared scene."""

from math import cos, sin, tau, pi, sqrt, exp
from mathutils import Vector
import kiln as k
from kiln import M, core
import botanical
import garden
import potter
from toolshed import hose, contour

REST = 10.4
POT = (-168, 125, 0)


def materials():
    M["silk"] = core.matte("Persimmon cloth", (0.332, 0.049, 0.019), 0.673)
    M["thread"] = core.matte("Bright thread", (0.69, 0.361, 0.126), 0.664)
    M["seam"] = core.matte("Deep thread", (0.115, 0.027, 0.014), 0.77)
    M["midnight"] = core.matte("Ink porcelain", (0.008, 0.025, 0.027), 0.19)
    M["vermilion"] = core.matte("Seal red", (0.427, 0.049, 0.017), 0.238)
    M["pewter"] = core.matte("Burnished spoon", (0.659, 0.392, 0.161), 0.294, 0.96)
    M["patina"] = core.matte("Aged brass", (0.294, 0.128, 0.046), 0.324, 0.89)
    M["pearl"] = core.matte("Shell", (0.734, 0.661, 0.466), 0.237)
    M["powder"] = core.matte("Black tea", (0.024, 0.009, 0.004), 0.656)
    M["tint"] = core.matte("Light tea", (0.103, 0.046, 0.019), 0.497)
    botanical.crisp("midnight", 37, 0.28, 0.178)
    botanical.crisp("pewter", 157, 0.17, 0.45)
    botanical.crisp("patina", 94, 0.281, 0.29)
    if not k.SIMPLE:
        p = core.principled(M["silk"])
        tree = p.id_data
        coord = tree.nodes.new("ShaderNodeTexCoord").outputs["UV"]
        relief = core.texture(
            M["silk"], core.LIB / "waffle_pique_cotton/normal.jpg", coord
        )
        nm = tree.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.92
        tree.links.new(relief, nm.inputs["Color"])
        tree.links.new(nm.outputs[0], p.inputs["Normal"])
        p.inputs["Sheen Weight"].default_value = 0.175
        p.inputs["Sheen Tint"].default_value = (0.886, 0.372, 0.131, 1.0)
        p = core.principled(M["wood"])
        tint = p.id_data.nodes.new("ShaderNodeMixRGB")
        tint.blend_type = "MULTIPLY"
        tint.inputs[0].default_value = 1.0
        tint.inputs[2].default_value = (0.571, 0.442, 0.342, 1.0)
        p.id_data.links.new(p.inputs["Base Color"].links[0].from_socket, tint.inputs[1])
        p.id_data.links.new(tint.outputs[0], p.inputs["Base Color"])
        p.inputs["Coat Weight"].default_value = 0.4
        p.inputs["Coat Roughness"].default_value = 0.26
        p = core.principled(M["table"])
        # The control camera chose a broad grain. Restore approximately 550 mm here.
        mapping = next(t for t in p.id_data.nodes if t.type == "MAPPING")
        mapping.inputs["Scale"].default_value = (2.1818, 2.1818, 1)
        tint = p.id_data.nodes.new("ShaderNodeMixRGB")
        tint.blend_type = "MULTIPLY"
        tint.inputs[0].default_value = 1.0
        tint.inputs[2].default_value = (0.592, 0.537, 0.432, 1.0)
        p.id_data.links.new(p.inputs["Base Color"].links[0].from_socket, tint.inputs[1])
        p.id_data.links.new(tint.outputs[0], p.inputs["Base Color"])


def tray():
    profile = [
        (0, 1.7),
        (80, 1.7),
        (89, 1.13),
        (89.5, 0.48),
        (90.54, 0),
        (97.64, 0),
        (99.63, 0.39),
        (101.85, 1.28),
        (104.8, 3.21),
        (107.16, 5.07),
        (108.3, 6.71),
        (108.73, 7.93),
        (109.08, 11.82),
        (109.82, 12.54),
        (110, 13.3),
        (109.93, 14.06),
        (109.62, 14.7),
        (108.95, 15.29),
        (107.96, 15.61),
        (106.96, 15.56),
        (106.32, 15.2),
        (105.41, 14.4),
        (104.26, 12.2),
        (103.16, 10.57),
        (101.9, 9.88),
        (100.02, 9.3),
        (96.4, 9.06),
        (90.07, 9.02),
        (85.31, 9.17),
        (85.11, 9.49),
        (84.33, 9.51),
        (84.13, 9.21),
        (76.16, 9.21),
        (0, 9.21),
    ]
    return k.ring(
        "Turned walnut",
        profile,
        ["wood", "gold", "patina"],
        spin=0.48,
        sides=224,
        segments=112,
        uv=lambda x, y, z, u, i: (0.71 + x / 695 + z / 1380, 0.27 + y / 695 + z / 1380),
        assign=lambda i: 1 if i in (13, 18, 29) else 2 if i == 11 else 0,
    )


def wrap():
    parent = k.GROUP
    k.GROUP = k.group("Bojagi", (0, 0, 9.27), 0.289)
    h = 70.0
    n = 32 if k.LIVE else 90

    def pt(x, y):
        f = (max(0.0, max(abs(x), abs(y)) - 43) / 27.0) ** 2
        ripple = (
            0.43 * sin(x * 0.37 + y * 0.22)
            + 0.18 * cos(y * 0.92 + x * 0.43)
            + 0.33 * sin(y * 0.115 + x * 0.079)
        )
        t = sqrt(x * x + y * y)
        rim = max(0, t - 96.0) * 0.126 + 0.316 * exp(-(((t - 84.51) / 1.4) ** 2))
        z = (
            1.13
            + rim
            + f * (1.05 + ripple)
            + 0.14 * exp(-(((max(abs(x), abs(y)) - 67.8) / 0.71) ** 2))
        )
        return (x + 0.38 * sin(0.221 * y) * f, y + 0.47 * cos(0.17 * x) * f, z)

    patch = garden.Patch()
    patch.add(lambda t, v: pt((2 * t - 1) * h, v * h), n, n)
    obj = patch.make("Linen", ["silk"], (0, 0, 0), 0)
    # Patch UVs put the long fibers across the table.
    for cell in obj.data.uv_layers[0].data:
        cell.uv *= 1.75
    for side in (-1, 1):
        for swap in [True, False]:

            def point(t, r):
                return Vector(pt(t, r * side) if not swap else pt(r * side, t))

            outline = [point(h * (-1 + 2 * i / n), h) for i in range(n + 1)]
            faces = []
            verts = []
            for j, p in enumerate(outline):
                verts.extend([p, (p.x, p.y, max(0.396, p.z - 1.08))])
                if j:
                    faces.append((2 * j - 2, 2 * j - 1, 2 * j + 1, 2 * j))
            k.mesh("Fold", verts, faces, "seam")
            for d, c, r in [
                (69.7, "seam", 0.27),
                (67.52, "thread", 0.174),
                (64.92, "thread", 0.091),
            ]:
                route = [
                    point(t, d) for t in [-h + 2 * h * i / n for i in range(n + 1)]
                ]
                hose(
                    "Embroidery",
                    route,
                    r,
                    c,
                    reference=(0, 0, 1),
                    sides=4 if k.LIVE else 7,
                )
            if not k.LIVE:
                for i in range(48):
                    t = -67.5 + 2.84 * i
                    hose(
                        "Hem stitch",
                        [
                            point(t + j * 0.52, 66.01)
                            + Vector((0, 0, 0.16 * sin(pi * j / 3) - 0.059))
                            for j in range(4)
                        ],
                        0.098,
                        "thread",
                        reference=(0, 0, 1),
                        sides=5,
                    )
    k.GROUP = parent


def jar(center):
    parent = k.GROUP
    k.GROUP = k.group("Tea caddy", center, 0.084)
    p = [
        (0, 2),
        (37, 2),
        (38, 0),
        (41, 0),
        (42, 0.5),
        (43, 4),
        (46, 8),
        (47, 12),
        (47.5, 18),
        *((47.5, h) for h in (21.4, 24, 36, 48, 53, 78, 91.5, 93.8, 98.7)),
        (47.5, 101),
        (46.9, 106),
        (46, 109),
        (44.93, 111.35),
        (41.45, 115.7),
        (37.9, 117.8),
        (35.1, 118.4),
        (35, 137),
        (0, 137),
    ]

    def flute(a, r, z, i):
        v = min(1, max(0, (r - 32) / 16)) * min(1, z / 12.0)
        return r + min(1, v) * (1 - (0.5 + 0.5 * cos(a * 28)) ** 4) * 0.63, z

    k.ring(
        "Fluted tea caddy",
        p,
        ["midnight", "gold", "patina"],
        sides=336,
        segments=140,
        deform=flute,
        assign=lambda i: 1 if i in (4, 6, 22) else 2 if i in (5, 21) else 0,
    )
    k.ring(
        "Caddy lid",
        [
            (0, 118.4),
            (35, 118.4),
            (36.4, 118.9),
            (37.4, 119.7),
            (37.8, 121.2),
            (37.8, 132.51),
            (38.3, 133.4),
            (38.56, 134.62),
            (38, 135.01),
            (37.95, 137.74),
            (37.15, 139.29),
            (35.13, 140.09),
            (32.96, 140.38),
            (30, 141.6),
            (0, 141.7),
        ],
        ["dark", "gold", "midnight"],
        assign=lambda i: 1 if i in [2, 6, 7, 11] else 2 if i in [3, 4, 5] else 0,
    )
    contour("Caddy border", (0, 0, 0), 48.127, 96.33, 0.51, "gold", 152, 6)
    contour("Caddy border", (0, 0, 0), 48.181, 94.67, 0.146, "gold", 152, 6)
    contour("Caddy border", (0, 0, 0), 48.131, 20.11, 0.348, "gold", 152, 6)
    contour("Caddy border", (0, 0, 0), 48.10, 18, 0.72, "gold", 152, 6)
    k.ring(
        "Cartouche",
        [
            (0, 0),
            (14.33, 0),
            (14.47, 0.23),
            (14.45, 1.31),
            (14.14, 1.67),
            (12.61, 1.67),
            (12.47, 1.4),
            (0, 1.4),
        ],
        ["patina", "gold", "midnight"],
        (0, -47.3, 64),
        (0.5 * pi, 0, 0),
        sides=97,
        segments=32,
        assign=lambda j: 0 if j < 3 else 1 if j <= 5 else 2,
    )
    for i in range(5):
        a = tau * i / 5
        k.sphere(
            "Crest",
            (sin(a) * 5.0, -48.62, 64 + cos(a) * 5.0),
            (2.72, 0.69, 4.66),
            "gold",
            (0, a, 0),
            16,
        )
    k.sphere("Center", (0, -49, 64), (2.24, 0.64, 2.24), "vermilion", precision=18)
    k.GROUP = parent


def bowl():
    parent = k.GROUP
    k.GROUP = k.group("Fruit boat", (-164, -53, 0), -0.23)
    prof = [
        (0, 1.52),
        (29.43, 1.52),
        (31, 0),
        (34, 0),
        (36, 1.38),
        (38.1, 3),
        (42, 5.8),
        (46.2, 10),
        (49.46, 15),
        (51.6, 19.7),
        (52, 21.02),
        (51.78, 21.91),
        (51.31, 22.25),
        (50.37, 22.08),
        (49.83, 21.56),
        (49.41, 20.33),
        (47.48, 15.83),
        (44.3, 11.34),
        (41.21, 8.54),
        (37.43, 6.01),
        (34.27, 4.47),
        (27.3, 3.37),
        (0, 3.37),
    ]
    dish = k.ring(
        "Brass bowl",
        prof,
        ["patina", "pewter", "gold"],
        sides=160,
        segments=64,
        assign=lambda i: 2 if 10 <= i <= 13 or i == 6 else 1 if i >= 14 else 0,
    )
    items = []
    for i, z in enumerate([9, 11, 14, 17]):
        items.append(
            botanical.slice_fruit(
                (-17.1 - i * 0.16, -11.2 + i * 7.29, z),
                (-0.068 - i * 0.003, 0.106 + i * 0.007, -0.046 + i * 0.064),
            )
        )
    items.extend(
        [
            garden.flower((18, 26, 11), (0.184, -0.163, 1.224), 0.48, 49),
            garden.flower((22, 7, 11), (0.061, -0.206, 0.12), 0.641, 173),
            garden.flower((11, -29, 11.1), (-0.248, -0.112, 1), 0.43, 519),
            garden.mint((21, -12, 11), -0.01, 133, 0.674),
        ]
    )
    from fit import settle

    settle(dish, items)
    k.GROUP = parent


def setting(args):
    import fit

    fit.DIAGNOSTIC = args.fit
    core.plane("Tea table", (0, 0, 0), 1.2, M["table"], -0.17)
    materials()
    tray()
    wrap()
    k.GROUP = k.group("Service", (0, 0, REST))
    k.pedestal()
    k.GROUP = k.group("Set", (0, 0, 28.9), -0.02)
    k.cup()
    k.liquor(args.garnish)
    botanical.in_cup(args.garnish)
    garden.infusion(args.garnish)
    k.GROUP = None
    obj = potter.kettle()
    obj.location = k.m(POT)
    jar((103, 160, 0))
    bowl()
    import silver

    silver.spoon()
