"""Walnut workbench with a double rail, rule, tenons and inset scale markers."""

import numpy as np
from foundry import (
    T,
    H,
    X,
    Y,
    Z,
    Forge,
    TOP,
    EBONY,
    WENGE,
    SANDAL,
    DULL,
    WALNUT,
    BRASS,
    BRONZE,
    LIGHT,
    GOLD,
    NAVY,
    INK,
    VELLUM,
    VERMILION,
    STEEL,
    BLACK,
    rot,
)


def auditorium(s):
    # Route geometry and the flat support meet at exactly y=0.
    # Features that should never impede a foot are part of the inlaid material.
    p = np.array([[-48.0, 0, -34], [-48, 0, 34], [48, 0, 34], [48, 0, -34]])
    s.surface(p, Y, [[0, 1, 2], [0, 2, 3]], TOP, p[:, [0, 2]] / [57.0, 42.0] + [0.105, 0.362])
    with s.component("Skirt", [0, 0, 0]):
        s.solid(112, 81, -5.28, 4.68, EBONY, 0.84, step=5, repeat=54, segments=3)
        s.solid(112.5, 81.5, -2.41, 1.23, SANDAL, 0.31, step=5, repeat=48, segments=3)
        s.solid(112.9, 81.9, -2.98, 0.47, BRONZE, 0.12, step=5)
        s.solid(109, 78, -6.28, 2.08, WENGE, 0.25, step=4, repeat=31)
        s.solid(110, 79, -1.38, 1.26, WENGE, 0.34, step=4, repeat=49)
        s.border(108.5, 77.5, -0.12, 3.64, 0.42, SANDAL, 0.093)
        s.border(110, 79, 0.07, 0.87, 0.31, BRASS, 0.096)
        s.border(109, 78, 0.23, 0.52, 0.31, EBONY, 0.135)
        s.border(108, 77, 0.287, 0.072, 0.04, GOLD)
        s.border(98.5, 70.5, -0.12, 1.25, 0.43, INK, 0.09)
        for w, d, h, y, mat in [
            (1.0, 0.3, 0.23, 0.27, BRONZE),
            (0.73, 0.11, 0.41, 0.35, WENGE),
            (0.53, 0.11, 0.25, 0.73, EBONY),
            (0.35, 0.13, 0.1, 0.94, GOLD),
        ]:
            s.border(96 + 2 * w, 68 + 2 * w, y, d, h, mat, 0.05)
        # Join the walking boundary to the raised trim.
        s.border(97.2, 69.2, 0.0, 0.6, 0.77, EBONY, 0.057)
        s.border(96.5, 68.5, 0.728, 0.24, 0.182, BRASS, 0.077)
        s.border(97.19, 69.19, 0.789, 0.144, 0.156, BRONZE, 0.042)
        for x in (-43, 43):
            for z in (-30.0, 30.0):
                s.box([x, -19, z], [7, 27, 7], WENGE, 0.67, 2, step=3, repeat=28)
                s.box([x, -9, z], [8.1, 8, 8.1], SANDAL, 0.37, step=2)
                s.box([x, -12, z], [8.39, 1.01, 8.39], BRONZE, 0.24, step=2)
        for i in (-1, 0, 1):
            s.box([34 * i, -9, 38], [33.5, 6.78, 1.36], SANDAL, 0.26, 2, step=2, repeat=32)
            s.box([34 * i, -9, 38.61], [32, 5.52, 0.58], WENGE, 0.25, step=2, repeat=28)
            for q in (-1, 1):
                s.disc([34 * i + 3.7 * q, -9.0, 39.33], 0.78, 1.08, BRONZE, 20, Z, 0.086)
                s.disc([34 * i + 3.7 * q, -9.0, 40.09], 0.345, 1.38, GOLD, 12, Z)
            s.rod([34 * i - 4.4, -9, 40.8], [34 * i + 4.4, -9, 40.8], 0.54, BRASS, 14, 0.18)
        for side in [-1, 1]:
            for x in range(-45, 46, 9):
                s.screw([x, 0.336, side * 37.82], 0.225, Y, STEEL, x * -0.24, 12)
            for z in range(-28, 29, 8):
                s.screw([53.43 * side, 0.32, z], 0.223, Y, BRONZE, z * 0.6, 10)
            for sign in [-1, 1]:
                p = [51 * side, 0.34, sign * 36]
                s.box(p, [4.8, 0.191, 3.52], DULL, 0.067)
                s.screw([p[0], 0.445, p[2]], 0.431, Y, BRONZE, 0.572, 20)
                for i in (-1, 1):
                    s.stud(np.array(p) + 1.68 * X * i + Y * 0.1, 0.182)
    with s.component("Rule", [0, 0.32, 36.53]):
        s.solid(93.8, 1.83, 0, 0.089, DULL, 0.038)
        for j in range(-460, 461):
            w = 0.020 if j % 10 else 0.048
            d = 0.53 if j % 5 else 0.92 if j % 10 else 1.27
            # Fine marks share the metal sheet, short enough for the underside to disappear.
            s.box([j * 0.1, 0.092, d * 0.5 - 0.862], [w, 0.012, d], NAVY, sides=[2])
        for j in range(-45, 46, 5):
            s.rivet([j, 0.1, 0.597], 0.128, GOLD, n=8)
