"""An original four-blade oscillation-test prop. No downloaded model or rig."""

import math
from math import sin, cos, tau

import bpy
from mathutils import Vector

from core import matte, obj, box, rad
from hardware import (
    UP,
    GUARD,
    ROTOR,
    PART,
    lathe,
    mesh,
    hoop,
    polar,
    metric,
    offset,
    wire,
    coating,
    drum,
    lettering,
)

Z = 263
HUB = (0, 0, Z)


def finishes():
    return dict(
        enamel=coating(
            "Petrol blue baked enamel",
            (0.012, 0.056, 0.051),
            (0.047, 0.165, 0.14),
            0.265,
            0.18,
            0.43,
            0.68,
            0.047,
        ),
        light=coating(
            "Oxidized jade",
            (0.037, 0.115, 0.099),
            (0.087, 0.229, 0.176),
            0.315,
            0.18,
            0.24,
            0.8,
            0.06,
        ),
        copper=coating(
            "Rolled blade stock",
            (0.284, 0.114, 0.039),
            (0.725, 0.448, 0.22),
            0.33,
            0.85,
            0.115,
            0.82,
            0.056,
        ),
        brass=coating(
            "Turned brass", (0.24, 0.093, 0.025), (0.72, 0.38, 0.11), 0.295, 0.91, 0.09, 0.61, 0.083
        ),
        nickel=coating(
            "Aged tin",
            (0.22, 0.195, 0.16),
            (0.56, 0.535, 0.47),
            0.265,
            0.89,
            grain=0.67,
            aging=0.064,
        ),
        dark=coating(
            "Blued wire",
            (0.023, 0.038, 0.034),
            (0.084, 0.118, 0.104),
            0.285,
            0.79,
            grain=0.65,
            aging=0.068,
        ),
        rubber=coating(
            "Vulcanized rubber", (0.006, 0.006, 0.005), (0.019, 0.022, 0.021), 0.7, 0.02, grain=1.8
        ),
        brown=coating(
            "Knurled phenolic", (0.015, 0.007, 0.006), (0.072, 0.027, 0.016), 0.34, 0.06, 0.09
        ),
        ink=matte("Bone lettering", (0.86, 0.65, 0.34), 0.35, 0.16),
        slot=matte("Recess", (0.003, 0.004, 0.003), 0.85),
    )


def bolt(p, location, angle=0, size=1.0, group=PART):
    drum(
        "Slotted cap",
        location,
        0,
        1.4 * size,
        2.75 * size,
        p["nickel"],
        0.6 * size,
        group=group,
        steps=32,
    )
    center = Vector(location) + Vector((0, -1.4 * size, 0))
    v = Vector(polar(2.0 * size, angle))
    wire(
        "Driver recess", [[center - v, center + v]], 0.26 * size, p["slot"], group=group, segments=1
    )


def blade_point(j, t, across):
    # A narrow root, a swept tip, curved shoulders and a cupped surface.
    width = 0.126 + 0.422 * sin(t * math.pi * 0.72)
    r = 17 + 123 * t - (10.8 * across**4 + 3.25 * across) * t**5
    swing = 0.49 * t**1.9 + 0.052 * sin(math.pi * t)
    theta = j * math.pi * 0.5 + swing + across * width
    y = (0.1 + 1.0 * t) * (16.1 * across + 5.9 * (1.0 - across * across)) + 1.4 * math.sin(t * tau)
    return polar(r, theta, y, Z)


def rotor(p):
    # Build the whole rotor in world coordinates. One pivot moves all its parts.
    root = obj("Rotor pivot", None)
    root.location = metric(HUB)
    bpy.context.view_layer.update()
    for j in range(4):
        rows = 35
        cols = 25
        pts = []
        faces = []
        for i in range(rows):
            t = i / (rows - 1)
            for k in range(cols):
                pts.append(blade_point(j, t, 2 * k / (cols - 1) - 1))
                n = i * cols + k
                if i and k:
                    faces.append((n - cols - 1, n - 1, n, n - cols))
        shell = mesh("Spun vane", pts, faces, p["copper"], ROTOR)
        solid = shell.modifiers.new("Stamped gauge", "SOLIDIFY")
        solid.thickness = 0.00125
        solid.offset = 0.0
        edge = shell.modifiers.new("Rolled edge", "BEVEL")
        edge.width = 0.00052
        edge.limit_method = "ANGLE"
        edge.segments = 3
        # Reinforcing ribs run out from the riveted root.
        ribs = []
        for f in (-0.34, 0.34):
            ribs.append(
                [offset(blade_point(j, 0.12 + 0.55 * i / 22, f), (0, -0.34, 0)) for i in range(23)]
            )
        wire("Die crease", ribs, 0.96, p["copper"], ROTOR)
        for t, x in ((0.175, -0.33), (0.175, 0.33), (0.238, 0)):
            pt = offset(blade_point(j, t, x), (0, -1.36, 0))
            drum("Swaged rivet", pt, -1, 1, 2.61, p["nickel"], 0.61, group=ROTOR, steps=32)
    lathe(
        "Locknut",
        HUB,
        [
            (-21, 10),
            (-8, 13),
            (-6, 28),
            (-5, 31),
            (8, 31),
            (10, 29),
            (11, 23),
            (15, 22),
            (22, 19),
            (26, 9),
            (26, 1),
        ],
        p["brass"],
        group=ROTOR,
    )
    drum("Spindle", HUB, -69, -14, 6, p["nickel"], group=ROTOR)
    for item in list(bpy.context.scene.objects):
        if item.pass_index == ROTOR:
            item.parent = root
            item.matrix_parent_inverse = root.matrix_world.inverted()
    return root


def guard(p):
    for y in (-29, 29):
        hoop("Cage rail", (0, y, Z), 153, 2.25, p["enamel"], GUARD)
        hoop("Fine bright rim", (0, y, Z), 149.5, 1.02, p["nickel"], GUARD)
    hoop("Equatorial wire", (0, 0, Z), 155, 1.28, p["dark"], GUARD)
    for sign in (-1, 1):
        paths = []
        for j in range(48):
            path = []
            for i in range(25):
                t = i / 24
                r = (30 + 123 * t) if sign < 0 else (57 + 96 * t)
                a = tau * j / 48 + 0.182 * sin(t * math.pi) + 0.22 * t * (1 if sign < 0 else -1)
                y = sign * (30 + 31 * max(0.0, 1.0 - t * t) ** 0.58)
                path.append(polar(r, a, y, Z))
            paths.append(path)
        wire("Guard spokes", paths, 0.93 if sign < 0 else 0.81, p["dark"], GUARD)
        for i, t in enumerate([0.24, 0.54, 0.78, 0.914]):
            r = (30 + 123 * t) if sign < 0 else (57 + 96 * t)
            y = sign * (31.3 + 31 * (1.0 - t * t) ** 0.58)
            hoop(
                "Concentric stay",
                (0, y, Z),
                r,
                1.21 if i == 1 else 0.88,
                p["enamel"] if i != 1 else p["nickel"],
                GUARD,
            )
    # Bends connect both halves. Brass clips hold the split rims.
    paths = []
    for j in range(24):
        a = tau * (j + 0.33) / 24
        path = [
            polar(r, a, y, Z)
            for r, y in [(151, -32), (154, -30), (156, -25), (156, 25), (154, 30), (151, 32)]
        ]
        paths.append(path)
        if j % 4 == 0:
            pts = [
                polar(r, a + d, y, Z)
                for d in (-0.029, 0.029)
                for r, y in [
                    (147, -31),
                    (148, -33),
                    (155, -33),
                    (157, -31),
                    (157, 31),
                    (155, 33),
                    (147, 33),
                ]
            ]
            clip = mesh(
                "Folded latch",
                pts,
                [(i, i + 1, i + 8, i + 7) for i in range(6)],
                p["brass"],
                GUARD,
                False,
            )
            clip.modifiers.new("Pressed brass", "SOLIDIFY").thickness = 0.00084
            bolt(p, polar(151, a, -33, Z), a + 1.1, 0.8, GUARD)
    wire("Bent ties", paths, 1.24, p["dark"], GUARD, bezier=True)
    lathe(
        "Medallion",
        HUB,
        [(54, 26), (56, 34), (59, 38), (64, 38), (67, 36), (68, 34), (68, 2)],
        p["enamel"],
        group=GUARD,
    )
    hoop("Medallion rim", (0, -66, Z), 36.55, 1.78, p["brass"], GUARD)
    hoop("Badge keyline", (0, -68.2, Z), 31.15, 0.42, p["brass"], GUARD)
    drum("Badge inset", HUB, 67, 68.3, 29.6, p["dark"], group=GUARD)
    lettering("A I R", (0, -68.66, Z + 4.8), 18.2, p["ink"], 0.21, group=GUARD)
    lettering("R L    /    0 4", (0, -68.66, Z - 8.4), 4.8, p["ink"], 0.12, group=GUARD)
    for x in (-8, 8):
        wire(
            "Mark",
            [[(-13.0, -68.66, Z + x * 1.81), (13.0, -68.66, Z + x * 1.81)]],
            0.32,
            p["brass"],
            GUARD,
        )
    for j in range(4):
        bolt(p, polar(33.0, math.pi / 4 + j * math.pi * 0.5, -68, Z), j * 0.38, 0.52, GUARD)


def motor(p):
    lathe(
        "Enamel motor",
        HUB,
        [
            (-181, 17),
            (-177, 29),
            (-171, 40),
            (-166, 46),
            (-157, 53),
            (-150, 55),
            (-132, 55.2),
            (-124, 55),
            (-121, 52),
            (-83, 52),
            (-82, 55),
            (-68, 55),
            (-62, 54),
            (-56, 48),
            (-53, 43),
            (-52, 36),
            (-52, 17),
            (-45, 17),
            (-43, 13),
        ],
        p["enamel"],
    )
    for i in (70, 74, 125, 151):
        hoop("Motor molding", (0, i, Z), 55.1, 1.1, p["light"] if i in (70, 125) else p["brass"])
    for i in range(32):
        a = i * tau / 32
        box(
            "Air inlet",
            metric(polar(52.2, a, 102, Z)),
            (0.0018, 0.030, 0.0052),
            p["slot"],
            (0, -a, 0),
            0.0008,
        )
    for j in range(8):
        a = j * tau / 8
        pts = [polar(r, a, y, Z) for r, y in [(47, 72), (58, 72), (75, 60), (119, 25), (151, 28)]]
        wire("Rear mounting stay", [pts], 2.7, p["enamel"], bezier=True)
    for sign in (-1, 1):
        axis = (sign, 0, 0)
        c = (0, 118, Z)
        drum("Tilt axis", c, 46, 80, 15, p["brass"], 1.7, axis)
        drum("Locking washer", c, 68, 76, 18, p["enamel"], 1.3, axis)
        drum("Pivot knob", c, 77, 88, 13, p["brown"], 2, axis, steps=16)
        wire(
            "Support",
            [
                [
                    [sign * x, y, h]
                    for x, y, h in [
                        (69, 117, 270),
                        (69, 117, 208),
                        (58, 114, 175),
                        (22, 107, 160),
                        (0, 107, 160),
                    ]
                ]
            ],
            9.5,
            p["enamel"],
            bezier=True,
        )
    drum("Pin socket", (0, 137, Z), 53, 60, 11, p["nickel"], 1.1, UP)
    drum("Oscillation pin", (0, 137, Z), 60, 71, 4, p["nickel"], 0.32, UP)
    drum("Oscillation cap", (0, 137, Z), 70, 82, 9, p["brown"], 2.8, UP)


def pedestal(p):
    pivot = (0, 68, 0)
    for j in range(5):
        a = j * tau / 5
        drum("Foot", (81 * cos(a), 68 + 81 * sin(a), 0), 0, 6, 11, p["rubber"], 1.0, UP)
    lathe(
        "Stamped foot",
        pivot,
        [
            (4, 89),
            (5, 94),
            (7, 96),
            (11, 96.3),
            (15, 95),
            (18, 89),
            (21, 89),
            (22, 92),
            (26, 92),
            (32, 88),
            (37, 79),
            (41, 65),
            (43, 50),
            (43, 2),
        ],
        p["enamel"],
        UP,
    )
    drum("Base bead", pivot, 17, 20, 90.1, p["brass"], 0.9, UP)
    lathe(
        "Column",
        (0, 107, 0),
        [
            (32, 43),
            (43, 43),
            (47, 41),
            (52, 36),
            (75, 31),
            (86, 25),
            (105, 20),
            (141, 18),
            (143, 21),
            (152, 22),
            (157, 20),
            (164, 13),
            (164, 2),
        ],
        p["light"],
        UP,
    )
    drum("Collar", (0, 107, 0), 81, 85, 27, p["brass"], 1, UP)
    drum("Pivot ring", (0, 107, 0), 131, 137, 20, p["brass"], 1, UP)
    # Mechanical speed selector on an inset plate.
    center = (0, 33, 0)
    drum("Selector brass", center, 41.6, 44.6, 27, p["brass"], 0.88, UP)
    drum("Selector dial", center, 44, 44.86, 25, p["dark"], 0.35, UP)
    for j, label in enumerate("0123"):
        a = rad(204 + j * 43)
        lettering(
            label,
            (21 * cos(a), 33 + 21 * sin(a), 44.9),
            5.7,
            p["ink"],
            0.06,
            (0, 0, a + math.pi * 0.5),
        )
    for i in range(23):
        a = rad(179 + i * 8)
        wire(
            "Index mark",
            [[(15 * cos(a), 33 + 15 * sin(a), 45), (17 * cos(a), 33 + 17 * sin(a), 45)]],
            0.29,
            p["brass"],
        )
    drum("Knob", center, 44.6, 58, 13, p["brown"], 1, UP, steps=18)
    box(
        "Pointer",
        (-0.005, 0.024, 0.0583),
        (0.002, 0.006, 0.0009),
        p["ink"],
        (0, 0, rad(-27)),
        0.0003,
    )
    # The rubber lead exits the base and sags onto the tabletop.
    lead = [
        (77, 112, 22),
        (129, 143, 6),
        (206, 94, 3.8),
        (295, 12, 3.8),
        (363, 61, 3.8),
        (294, 138, 3.8),
        (327, 222, 3.8),
        (553, 268, 3.8),
        (870, 335, 3.8),
    ]
    wire("Fabric power lead", [lead], 3.8, p["rubber"], bezier=True, segments=5)
    drum("Strain relief", (79, 113, 22), 0, 21, 6.8, p["rubber"], 1.3, (0.87, 0.42, -0.27))


def build():
    palette = finishes()
    pivot = rotor(palette)
    guard(palette)
    motor(palette)
    pedestal(palette)
    return pivot


def bench_tools():
    p = finishes()
    ivory = coating(
        "Ivory bobbin", (0.31, 0.214, 0.109), (0.56, 0.424, 0.237), 0.53, 0.025, grain=1.3
    )
    varnish = coating(
        "Lacquered magnet wire",
        (0.115, 0.019, 0.008),
        (0.37, 0.062, 0.016),
        0.28,
        0.71,
        0.15,
        grain=0.45,
    )
    center = (244, 267, 0)

    def spool(profile, material):
        lathe("Spool", center, profile, material, UP)

    spool(
        [
            (0, 34),
            (1, 36),
            (5, 36),
            (6, 34),
            (6, 19),
            (106, 19),
            (106, 34),
            (107, 36),
            (111, 36),
            (112, 34),
            (112, 4),
        ],
        ivory,
    )
    drum("Bore", center, 111.7, 112.02, 8, p["slot"], axis=UP)
    drum("Windings", center, 6, 106, 29, varnish, axis=UP)
    rows = []
    for i in range(128):
        radius = 29 + 0.27 * sin(i * 0.46)
        rows.append(
            [
                (
                    244 + radius * cos(a * tau / 64),
                    267 + radius * sin(a * tau / 64),
                    6.4 + i * 0.778 + 0.18 * sin(a * tau / 64 + i * 0.22),
                )
                for a in range(64)
            ]
        )
    wire("Winding ridges", rows, 0.426, varnish, closed=True, segments=0)
    wire(
        "Loose turn",
        [
            [
                (269, 252, 73),
                (244, 238, 71),
                (195, 259, 42),
                (172, 277, 3.4),
                (207, 318, 0.8),
                (234, 322, 1.5),
                (276, 326, 4.5),
            ]
        ],
        0.49,
        varnish,
        bezier=True,
    )
    for i in range(3):
        box(
            "Fuse box",
            (0.365 - 0.010 * i, 0.337 + 0.014 * i, 0.0115 + i * 0.023),
            (0.082, 0.064, 0.023),
            ivory,
            (0, 0, 0.17 - i * 0.175),
            0.0016,
        )
        box(
            "Printed band",
            (0.365 - 0.010 * i, 0.337 + 0.014 * i, 0.0115 + i * 0.023),
            (0.027, 0.0646, 0.0234),
            p["light"],
            (0, 0, 0.17 - i * 0.175),
            0.00058,
        )
    for i in range(4):
        a = rad(i * 46 + 29)
        center = (190 + 21 * sin(a), 205 + 25 * cos(a), 0)
        drum("Washer", center, 0, 1.85, 5.6, p["brass"], 0.3, axis=UP, steps=32)
        drum("Bore", center, 1.85, 1.94, 2.42, p["slot"], 0.02, axis=UP, steps=24)
