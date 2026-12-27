"""Bar 05, an original rounded countertop espresso machine. All geometry is modeled in millimetres."""

import math
from math import sin, cos, tau
from mathutils import Vector

from core import obj, matte, principled
from hardware import metric, UP, FRONT, drum, lathe, lettering, wire, mesh, offset
from finish import block, ring


def screw(p, m, angle=0.0, r=3.4):
    drum("Slotted screw", p, 0, 1.55, r, m.steel, 0.6, FRONT, steps=32)
    block(
        "Screw kerf",
        offset(p, (0, -1.53, 0)),
        (r * 1.45, 0.12, r * 0.197),
        m.iron,
        0.052,
        (0, angle, 0),
    )


def gauge(m):
    p = (0, -137, 295)
    drum("Gauge seat", p, 0, 4, 37, m.rubber, 1.5)
    drum("Turned escutcheon", p, 3, 10, 35.8, m.rim, 0.7)
    ring("Fine knurl", p, 9.5, 34.4, 0.52, m.brass, FRONT)
    drum("Gauge shade", p, 9.5, 11, 33.5, m.black, 0.55)
    drum("Recessed face", p, 10.9, 11.9, 31.55, m.dial, 0.55)
    ring("Printed minute ring", p, 11.945, 29.87, 0.132, m.ink, FRONT)
    for k in range(61):
        a = math.radians(221 - 262 * k / 60)
        major = k % 10 == 0
        col = m.red if k >= 50 else m.ink

        def pt(r, depth=12):
            return offset(p, (cos(a) * r, -depth, sin(a) * r))

        wire(
            "Pressure graduation",
            [[pt(22.5 if major else 24 if k % 5 == 0 else 25.4), pt(27.4)]],
            0.365 if major else 0.153,
            col,
            segments=1,
        )
        if major:
            lettering(str(k // 5), pt(19.0, 11.99), 5.15, col, depth=0.04)
    for start, end, hue in ((0, 40, m.ink), (40, 51, m.green), (51, 60, m.red)):
        line = []
        for i in range(start * 4, end * 4 + 1):
            a = math.radians(221 - 262 * i / 240)
            line.append(offset(p, (28.9 * cos(a), -12, 28.9 * sin(a))))
        wire("Safety bands", [line], 0.38, hue, segments=2)
    lettering("BAR", offset(p, (0, -12, 10.8)), 3.9, m.ink, 0.06, tracking=1.23)
    lettering("R L", offset(p, (0, -12, -14.6)), 4.8, m.ink, 0.06)
    lettering("0   —   12", offset(p, (0, -12, -20.1)), 2.61, m.ink, 0.04)
    # A separate origin permits animating the measured deflection without moving the case.
    needle = obj("Manometer pivot", None)
    needle.location = metric(offset(p, (0, -13.12, 0)))
    item = mesh(
        "Pressure hand",
        [(0, 0, 26), (-1.3, 0, 0.8), (-0.68, 0, -7), (0, 0, -9), (0.68, 0, -7), (1.3, 0, 0.8)],
        [(0, 1, 2, 3, 4, 5)],
        m.red,
        smooth=False,
    )
    item.parent = needle
    thick = item.modifiers.new("Pressed hand", "SOLIDIFY")
    thick.thickness = 0.00044
    needle.rotation_euler[1] = math.radians(49.0)
    drum("Gauge center pin", p, 12.0, 14.6, 2.8, m.brass, 0.46)
    drum("Gauge center jewel", p, 14.6, 15.15, 1.45, m.iron, 0.18)
    lathe(
        "Crystal",
        p,
        [
            (16.5, 32.7),
            (16.86, 33.12),
            (17.42, 33),
            (17.79, 32.5),
            (17.96, 29),
            (18.34, 19),
            (18.49, 10),
        ],
        m.glass,
    )
    ring("Crystal retainer", p, 16.3, 32.75, 1.53, m.steel, FRONT)
    lathe(
        "Lip",
        p,
        [
            (9.3, 35),
            (10.0, 35.65),
            (13.6, 35.65),
            (14.5, 35.2),
            (16.0, 33.9),
            (15.8, 32.85),
            (10.16, 32.35),
            (9.3, 35),
        ],
        m.rim,
        FRONT,
        steps=144,
        cap=False,
    )
    return needle


def steam_knob(m):
    p = (-104, -137, 294)
    drum("Valve seat", p, 0, 2.8, 24, m.brass, 0.87)
    drum("Packing nut", p, 2.8, 12, 13, m.milled, 0.4, steps=6)
    drum("Steam spindle", p, 12, 28, 8, m.steel, 0.7)
    lathe(
        "Carved wheel",
        p,
        [
            (21.0, 11),
            (24, 14.8),
            (29, 21),
            (33, 23),
            (41, 23),
            (44, 21.7),
            (46.2, 19),
            (47.0, 14),
            (47.0, 8),
        ],
        m.walnut,
        steps=108,
    )
    for j in range(18):
        a = tau * j / 18
        drum(
            "Finger flute",
            offset(p, (21.45 * cos(a), 0, 21.45 * sin(a))),
            30.8,
            43,
            2.92,
            m.walnut,
            1.44,
            steps=16,
        )
    drum("Cap gasket", p, 46.4, 47.6, 10.3, m.black, 0.42)
    drum("Steam cap", p, 47.5, 49, 9.5, m.rim, 0.32)
    lettering("S", offset(p, (0, -49.27, 0.4)), 10, m.black, 0.08)
    lettering("STEAM", offset(p, (0, -2.2, 32.2)), 5.9, m.ink, 0.07, tracking=1.2)
    # Articulated stainless tube, rubber sleeve and a tapered milk tip.
    mount = (-118, -94, 235)
    drum("Steam fitting", mount, -14, 0, 10, m.rim, 0.95, UP)
    drum("Ball joint", mount, -24, -12, 8.7, m.steel, 2.6, UP)
    line = [
        (-118, -94, 213),
        (-118, -95, 202),
        (-124, -113, 189),
        (-131, -143, 174),
        (-139, -164, 161),
        (-149, -176, 141),
        (-174, -185, 96),
        (-178, -186, 85),
    ]
    wire("Stainless wand", [line], 4.2, m.steel, segments=5, bezier=True)
    wire("Heat sleeve", [line[2:5]], 7.8, m.rubber, segments=5, bezier=True)
    end = Vector(line[-1])
    n = (end - Vector(line[-2])).normalized()
    lathe(
        "Wand tip", end, [(-3, 4), (0, 5), (4, 5.5), (6, 5.5), (11.4, 3.95), (12, 3.1)], m.milled, n
    )
    drum("Steam orifice", end, 11.98, 12.3, 1.42, m.black, 0.12, n)


def panel(m):
    gauge_node = gauge(m)
    steam_knob(m)
    for j, (x, z) in enumerate(((91, 306), (119, 306))):
        p = (x, -137, z)
        drum("Toggle seat", p, 0, 6, 10.5, m.brass, 0.92)
        drum("Switch nut", p, 6, 9, 7.5, m.milled, 0.38, steps=6)
        drum("Pivot recess", p, 8.6, 11, 5.75, m.black, 0.76)
        n = Vector((0, -1, 0.59 if j else -0.59)).normalized()
        q = offset(p, (0, -9.7, 0))
        lathe(
            "Toggle lever",
            q,
            [(0, 3.71), (4, 2.28), (15, 2.67), (19, 3.74), (22, 3.44), (24, 0.4)],
            m.steel,
            n,
        )
        lettering(
            ("BREW", "HEAT")[j], offset(p, (0, -1.26, 18.6)), 4.4, m.ink, 0.059, tracking=1.25
        )
        q = offset(p, (0, 0, -32))
        drum("Pilot light rim", q, 0, 2.7, 6.42, m.iron, 0.6)
        lens = matte("Pilot jewel", (0.408, 0.029, 0.009) if j else (0.012, 0.166, 0.089), 0.187)
        sh = principled(lens)
        sh.inputs["Emission Color"].default_value = (
            (1, 0.147, 0.009, 1) if j else (0.01, 1, 0.38, 1)
        )
        sh.inputs["Emission Strength"].default_value = 2.53 if j else 0.71
        lathe(
            "Curved indicator",
            q,
            [(2.6, 4.88), (3, 4.9), (4.6, 4.6), (6.25, 3.5), (6.7, 2.1), (7.0, 0.8)],
            lens,
        )
    for side in (-1, 1):
        for h in (257, 333):
            screw((side * 139, -138, h), m, h * 0.42, 2.96)
    # Inlaid stripes continue around the raised front housing.
    for sign in (-1, 1):
        for j in range(3):
            block("Pinstripe", (sign * 64, -138.06, 298 - j * 5.6), (34, 0.33, 1.29), m.brass, 0.16)
    return gauge_node


def group_head(m):
    p = (0, -99, 235)
    drum("Boiler gasket", p, -7.4, 2, 55.2, m.rubber, 1.4, UP)
    lathe(
        "Brew group",
        p,
        [
            (-44, 37.6),
            (-43, 43),
            (-40.2, 47.2),
            (-34.5, 48),
            (-33, 46),
            (-30, 46),
            (-29, 47.7),
            (-16.3, 50),
            (-12, 51.8),
            (-7.3, 52),
            (-6.1, 50),
        ],
        m.steel,
        UP,
    )
    ring("Chrome rim", p, -34, 47.4, 1.32, m.brass)
    drum("Basket seal", p, -49, -42, 41.8, m.rubber, 1.0, UP)
    lathe(
        "Portafilter",
        p,
        [(-76, 17.4), (-73.3, 28), (-69.8, 34), (-62, 38), (-51, 40.5), (-48.4, 41), (-46.0, 40.7)],
        m.milled,
        UP,
    )
    ring("Bayonet lip", p, -48.4, 41, 1.11, m.steel)
    drum("Spout nut", p, -84, -74, 12.18, m.brass, 0.54, UP, steps=6)
    lathe("Spout", p, [(-92, 4.6), (-91.64, 5.32), (-88, 5.6), (-83, 9)], m.steel, UP)
    drum("Spout bore", p, -92.1, -92, 3.94, m.black, 0.04, UP)
    h = Vector((0, -99, 179))
    direction = Vector((0.847, -0.529, 0.061)).normalized()
    lathe(
        "Socket",
        h,
        [
            (32, 11.8),
            (40, 12.85),
            (44, 13.08),
            (47.26, 11.23),
            (61.6, 11),
            (65, 14.41),
            (68.0, 14.41),
        ],
        m.steel,
        direction,
    )
    drum("Bakelite spacer", h, 68, 71, 13.75, m.black, 0.49, direction)
    lathe(
        "Walnut handle",
        h,
        [
            (71.0, 13.8),
            (72, 15.67),
            (74, 16.13),
            (77, 15.96),
            (88, 14.89),
            (108, 14.73),
            (126, 15.58),
            (163.83, 18.34),
            (177, 18.95),
            (185, 18.01),
            (191, 16.14),
            (195, 12.62),
            (197.15, 7.35),
            (197.8, 4),
        ],
        m.walnut,
        direction,
    )
    for t, r in ((77.0, 15.87), (79.3, 15.61), (174, 18.97)):
        ring("Brass wire inlay", h, t, r, 0.61, m.brass, direction, steps=64)
    drum("Handle brass end", h, 197.2, 198.21, 6.23, m.brass, 0.34, direction)
    return (0.0, -99.0, 142.9)
