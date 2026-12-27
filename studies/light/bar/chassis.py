"""Sheet metal, perimeter rolls and drip grate for the espresso machine."""

from math import pi
import bpy

from core import obj
from hardware import wire, drum, lettering, metric, UP, SIDE
from finish import block, softbox, solid
from machine import panel, group_head, screw


def chassis(m):
    for x in (-118, 118):
        for y in (-164, 178):
            drum("Suction foot", (x, y, 0), 0, 12, 19.6, m.rubber, 1.4, UP)
            drum("Foot cup", (x, y, 0), 7, 15, 18.7, m.iron, 0.58, UP)
    solid("Lower plinth", (0, 9, 0), 312, 435, 33, 12, 41, 7, m.green)
    solid("Bright piping", (0, 9, 0), 313, 435.9, 33.45, 17, 19.5, 1.2, m.brass)
    solid("Lower skirt", (0, 9, 0), 311, 434, 33, 38, 44, 2.7, m.steel)
    solid("Black drain", (0, -103, 0), 267, 170, 20, 43, 46.5, 1.65, m.iron)
    # Separate real rods. A texture would leave an unbroken specular strip.
    for i in (-78, -28, 28, 78):
        block("Rail bearer", (i, -103, 47.5), (3.2, 158, 2), m.rubber, 0.61)
    for j in range(24):
        y = -181.2 + j * 6.8
        r = 123 + (6 - min(6, max(0, abs(y + 103) - 67)))
        drum("Tray rod", (0, y, 50), -r, r, 1.71, m.steel, 0.42, SIDE, steps=16)
    # Lower housing starts at the back edge of the tray.
    softbox(
        "Casting",
        (0, 105, 0),
        305,
        236,
        32,
        [(43.5, 9), (45.0, 5.5), (49, 1.69), (57.0, 0.0), (230, 0.0), (240, 1.45), (252, 8)],
        m.green,
    )
    block("Splash screen", (0, -13.53, 140), (209, 4.5, 172), m.sheet, 2.2)
    block("Recess", (0, -16.2, 146), (192, 2, 142), m.iron, 0.95)
    for j in range(-13, 14):
        block("Pressed fluting", (j * 6.8, -17.24, 143), (3.7, 1.2, 122), m.milled, 0.55)
    for sign in (-1, 1):
        for z in (66, 214):
            screw((97 * sign, -15.77, z), m, z * 0.1, 2.42)
        for k in range(12):
            y = 39 + k * 11.4
            block("Side louver", (sign * 152.53, y, 182), (0.37, 5.37, 54), m.black, 0.18)
            block("Hem", (sign * 152.88, y + 2.65, 182), (1.03, 1.48, 55), m.green, 0.44)
        # Vertical porcelain supports under the overhang.
        solid("Shoulder", (sign * 123, 20, 0), 38, 53, 15, 47, 246, 5, m.green)
        block("Trim", (sign * 123, -6.52, 139), (3.4, 2, 177), m.brass, 0.9)
    solid("Under hood", (0, 42, 0), 304, 349, 33, 231, 246, 4, m.iron)
    solid("Group plate", (0, -89, 0), 276, 87, 18, 230.85, 235, 2, m.sheet)
    softbox(
        "Folded upper shell",
        (0, 44, 0),
        316,
        364,
        33,
        [
            (235, 8),
            (236, 5.3),
            (238, 2.45),
            (241.2, 0.64),
            (246, 0),
            (333, 0),
            (338, 0.39),
            (342.53, 1.8),
            (345.8, 4),
            (348.6, 8.53),
            (350.1, 14.1),
            (350.47, 18),
        ],
        m.cream,
    )
    solid("Bright lower belt", (0, 44, 0), 317.3, 365.25, 33.56, 241, 245, 1.89, m.rim)
    solid("Top seal", (0, 44, 0), 315.65, 363.65, 33, 338, 341, 1.27, m.green)
    solid("Top brightwork", (0, 44, 0), 314.8, 362.87, 33, 341.12, 343.48, 1.16, m.brass)
    solid("Cup warmer", (0, 48, 0), 276, 316, 23, 350.35, 353.17, 1.17, m.milled)
    for k in range(-8, 9):
        block("Top slot", (k * 13.1, 58, 353.18), (3.23, 215, 0.07), m.black, 0.03)
    for sign in (-1, 1):
        x = sign * 129
        for y in (-85, 56, 182):
            drum("Rail pin", (x, y, 0), 352.4, 373.45, 3.47, m.rim, 0.74, UP, steps=32)
        path = [(x, -91, 372.5), (x, 182, 372.5)]
        wire("Cup guard", [path], 2.23, m.steel, segments=4)
    wire("Cup guard", [[(-129, 182, 372.5), (129, 182, 372.5)]], 2.23, m.steel, segments=4)
    # Nameplates on both cheeks face outward.
    for sign in (-1, 1):
        x = sign * 158.0
        block("Cartouche", (x, 41, 293), (2.25, 121, 41), m.brass, 1.09)
        block("Enamel inlay", (x + sign * 1.36, 41, 293), (1.07, 116, 36), m.green, 0.5)
        a = (pi / 2, 0, sign * pi / 2)
        lettering("BAR  05", (x + sign * 2.3, 41, 298), 15.2, m.dial, 0.083, a, tracking=1.31)
        lettering("R E A L I S M   L A B", (x + sign * 2.34, 41, 284), 4.2, m.dial, 0.07, a)
    wire(
        "Cord",
        [
            [
                (66, 220, 72),
                (66, 262, 72),
                (93, 311, 18),
                (189, 322, 3.6),
                (317, 373, 3.6),
                (419, 468, 3.6),
            ]
        ],
        3.5,
        m.rubber,
        segments=3,
        bezier=True,
    )


def machine(m, p=(0, 0, 0), yaw=0.0):
    before = set(bpy.context.scene.objects)
    chassis(m)
    needle = panel(m)
    spout = group_head(m)
    root = obj("Bar 05", None)
    root.location = metric(p)
    root.rotation_euler[2] = yaw
    for o in set(bpy.context.scene.objects) - before - {root}:
        if o.parent is None:
            o.parent = root
    bpy.context.view_layer.update()
    return root, needle, spout
