"""Original clockwork jewel beetle in three mesh budgets."""

import numpy as np

from bench import (
    BLUE,
    BRASS,
    BRONZE,
    CARBON,
    FIRE,
    GOLD,
    H,
    IVORY,
    JADER,
    LIGHT,
    OPAL,
    RUBY,
    STEEL,
    T,
    WORN,
    X,
    Y,
    Z,
    Bench,
    angles,
    bezier,
    norm,
    orient,
    ring,
    rot,
    style,
)
from casework import covers
from limbs import build_legs, mounts

ENAMEL = style("11344a", 2, 0.179)
INK = style("101823", 2, 0.28)
PUPIL = style("073d46", 2, 0.13)
WHITE = style("ffefd4", 4, 0.255)


def face(s):
    d = s.detail
    n = [12, 22, 36][d]
    # The lower brass half-mask, nose and polished crest.
    s.oval([0, 1.018, -1.908], [0.798, 0.518, 0.574], ENAMEL, n, 8 + 4 * d, rot(x=0.204), 0.836)
    s.oval([0, 0.867, -2.081], [0.729, 0.307, 0.434], BRASS, n, 8 + 3 * d, exponent=0.853)
    s.oval([0, 0.895, -2.219], [0.58, 0.232, 0.32], CARBON, n, 8 + 3 * d)
    s.oval([0, 1.096, -2.201], [0.289, 0.315, 0.343], JADER, n, 8 + 4 * d, rot(x=0.358))
    s.tube(
        bezier(
            [0, 1.517, -1.94],
            [0, 1.396, -2.395],
            [0, 1.32, -2.556],
            [0, 0.992, -2.548],
            9 + d * 6,
        ),
        0.039,
        GOLD,
        6 + 2 * d,
    )
    for side, tag in [(-1, "L"), (1, "R")]:
        x = X * side
        axis = norm(0.585 * x + 0.224 * Y - Z)
        with s.frame([0.481 * side, 1.123, -2.224], orient(axis)):
            s.oval([0, 0, 0], [0.359, 0.332, 0.359], WORN, n, 8 + 5 * d)
            s.lathe(
                [0, 0, 0],
                [
                    (-0.03, 0.334),
                    (0.06, 0.378),
                    (0.091, 0.386),
                    (0.117, 0.359),
                    (0.185, 0.364),
                    (0.21, 0.342),
                    (0.214, 0.282),
                ],
                GOLD,
                n,
            )
            s.disc([0, 0.201, 0], 0.325, 0.064, BLUE, n, b=0.011)
            s.oval(Y * 0.217, [0.295, 0.132, 0.295], PUPIL, n, 7 + 4 * d)
            s.loop(Y * 0.233, 0.302, 0.021, Y, LIGHT, n, 5 + 2 * d)
            s.oval(Y * 0.289, [0.221, 0.081, 0.221], OPAL, n, 6 + 5 * d)
            s.oval(Y * 0.341, [0.131, 0.048, 0.142], INK, n, 6 + 4 * d)
            s.oval([-0.043, 0.381, -0.039], [0.034, 0.012, 0.035], WHITE, 9 + 4 * d, 6)
            if d:
                s.loop(Y * 0.111, 0.361, 0.012, Y, BRONZE, n, 6)
                for a in angles(12)[:-1]:
                    s.rivet(ring(a, 0.329, 0.212), 0.013, BRONZE, n=8)
        # The jaw forks fold down under the eyes.
        for y, z, r in [(0.774, -2.238, 0.094), (0.716, -2.153, 0.063)]:
            s.tube(
                bezier(
                    [0.414 * side, y, z],
                    [0.307 * side, y - 0.135, z - 0.35],
                    [0.299 * side, y - 0.107, z - 0.49],
                    [0.105 * side, y - 0.053, z - 0.561],
                    11,
                ),
                r * np.linspace(1.22, 0.14, 11),
                BRASS,
                7 + d * 2,
            )
        s.oval([side * 0.56, 0.789, -2.258], [0.145, 0.154, 0.146], GOLD, n // 2 + 3, 7)
        s.screw([side * 0.658, 0.763, -2.358], 0.075, axis=axis, n=9 + d * 3)
        a = np.array([0.583 * side, 1.35, -2.015])
        s.oval(a, [0.122, 0.131, 0.128], BRONZE, n, 7 + d * 2)
        with s.component("Feel" + tag, a):
            # Segmented feeler with alternating blued and bright fittings.
            path = bezier(
                [0, 0, 0],
                [0.371 * side, 0.641, -0.114],
                [0.793 * side, 0.725, -0.76],
                [0.875 * side, 0.631, -1.081],
                13,
            )
            for j in range(0, 12, 2):
                s.rod(
                    path[j],
                    path[j + 2],
                    0.051 - j * 0.00285,
                    BRASS if j < 3 else BLUE,
                    6 + d * 3,
                )
                s.oval(path[j], [0.061 - j * 0.003] * 3, GOLD, 7 + d * 3, 5)
            with s.frame(path[-1], orient(path[-1] - path[-2])):
                s.oval([0, 0, 0], [0.085, 0.158, 0.085], GOLD, n, 7 + d * 2)
                s.oval(Y * 0.089, [0.079, 0.136, 0.079], OPAL, n, 6 + d * 4)
                s.loop(Y * 0.051, 0.08, 0.013, Y, BLUE, 9 + d * 4, 5)


def dial(s):
    d = s.detail
    n = [24, 40, 80][d]
    # The watch itself faces slightly forwards.
    with s.frame([0, 1.748, -1.141], rot(x=-0.211)):
        s.disc([0, 0, 0], 0.616, 0.218, WORN, n, b=0.035)
        s.washer(Y * 0.081, 0.627, 0.489, 0.168, GOLD, n, b=0.025)
        s.washer(Y * 0.158, 0.595, 0.554, 0.028, BLUE, n)
        s.disc(Y * 0.132, 0.525, 0.064, IVORY, n, b=0.009)
        s.disc(Y * 0.164, 0.442, 0.008, INK, n)
        s.loop(Y * 0.169, 0.442, 0.011, Y, GOLD, n, 5 + d)
        s.disc(Y * 0.169, 0.277, 0.012, ENAMEL, n)
        for i in range(12 if d == 0 else 60):
            step = 5 * i if d == 0 else i
            a = step * T / 60
            big = step % 15 == 0
            mid = step % 5 == 0
            with s.frame(rotation=rot(y=a)):
                if mid:
                    s.box(
                        [0.379, 0.175, 0],
                        [0.107 if big else 0.077, 0.02, 0.046 if big else 0.025],
                        LIGHT,
                    )
                if d:
                    s.box(
                        [0.471, 0.167, 0],
                        [0.053 if mid else 0.031, 0.009, 0.016 if mid else 0.007],
                        WORN,
                    )
                if big:
                    s.rivet([0.57, 0.171, 0], 0.025, IVORY, n=9)
        if d:
            s.loop(Y * 0.18, 0.276, 0.007, Y, BRASS, n, 6)
            for i in range(13):
                a = i * T / 13
                s.rivet(ring(a, 0.213, 0.176), 0.011, LIGHT, n=8)
        # Different lengths for the two hands plus a ruby cap.
        for key, y, length, off, mat in [
            ("Minute", 0.208, 0.411, 0.492, OPAL),
            ("Hour", 0.188, 0.251, -0.865, GOLD),
        ]:
            with s.component(key, Y * y, rot(y=H + off)):
                s.box([length * 0.36, 0, 0], [length * 1.11, 0.016, 0.03], mat, 0.005 * d)
                s.oval(
                    X * (length * 0.79),
                    [0.207 * length, 0.014, 0.031],
                    mat,
                    10 + 3 * d,
                    4 + 2 * d,
                )
                s.rivet(-X * (length * 0.2), 0.041, BRASS, n=9 + d * 2)
        s.coin(Y * 0.21, 0.065, 0.057, RUBY, 14 + 4 * d)


def cuirass(s, taper):
    d = s.detail
    n = [18, 36, 56][d]
    # A collar wraps over the upper leg bearings. The dial overlaps the centre.
    at = [0, 1.122, -1.109]
    with s.frame(at, rot(x=-0.079)):
        s.oval([0, 0, 0], [1.038, 0.698, 0.672], JADER, n, 10 + 5 * d, exponent=0.757)
        s.oval([0, -0.122, 0], [1.069, 0.431, 0.714], ENAMEL, n, 10 + 4 * d, exponent=0.821)
        for y, w, depth, r, mat in [
            (-0.174, 1.075, 0.713, 0.041, BRASS),
            (0.124, 1.05, 0.636, 0.033, LIGHT),
        ]:
            a = angles(n)
            s.tube(
                np.stack(
                    (np.cos(a) * w, y + np.sin(a * 2) * 0.008, -np.sin(a) * depth), axis=1
                ),
                r,
                mat,
                6 + 2 * d,
                ref=Y,
                closed=True,
            )
        for side in (-1, 1):
            a = bezier(
                [0.471 * side, 0.318, -0.52],
                [0.857 * side, 0.562, -0.442],
                [1.132 * side, 0.292, 0.17],
                [0.632 * side, 0.351, 0.572],
                10 + 5 * d,
            )
            s.tube(a, 0.033, GOLD, 6 + d * 2)
            axis = norm([side * 0.68, 0.817, -0.041])
            with s.frame([0.792 * side, 0.467, -0.096], orient(axis)):
                s.oval([0, 0, 0], [0.215, 0.074, 0.277], BLUE, n, 6 + d * 4)
                s.coin([0, 0.054, 0], 0.174, 0.077, RUBY, 12 + d * 7)
                if d:
                    for a in angles(8)[:-1]:
                        s.rivet(ring(a, 0.135, 0.114), 0.013, LIGHT, n=8)
    dial(s)
    # The underside is broken into overlapping dark, plated sections.
    s.oval([0, 0.762, 0.117], [0.834, 0.427, 1.891], CARBON, n, 9 + 3 * d)
    for k in range(6):
        a = k / 5
        w = 1.145 - 0.534 * a**3 - (0.168 if taper and k == 0 else 0.0)
        with s.frame([0, 0.859 - 0.013 * k, -0.117 + 0.39 * k], rot(x=-0.019 * k)):
            s.oval([0, 0, 0], [w, 0.447 - a * 0.106, 0.431], WORN, n, 7 + d * 4, exponent=0.739)
            s.oval(
                [0, 0, 0.095],
                [w * 0.99, 0.451 - a * 0.098, 0.343],
                BRONZE,
                n,
                7 + d * 4,
                exponent=0.76,
            )
    s.coin([0, 0.788, 2.223], 0.211, 0.105, FIRE, n, axis=Z)
    for side in (-1, 1):
        s.disc([side * 0.371, 0.793, 2.118], 0.116, 0.097, BRASS, n // 2 + 2, axis=Z, b=0.014)
        s.screw([side * 0.371, 0.793, 2.17], 0.081, Z, n=10 + d * 3, phase=side * 0.216)


def works(s):
    d = s.detail
    n = [14, 20, 32][d]
    s.oval([0, 1.031, 0.728], [1.108, 0.369, 1.424], INK, n, 7 + d * 4)
    # Three wheels share the module. Centres are spaced by the pitch radii.
    z = 0.132
    previous = 0
    for i, (teeth, tag, metal) in enumerate(
        [(22, "Spring", GOLD), (13, "Idler", STEEL), (21, "Escape", BRASS)]
    ):
        pitch = teeth * 0.0185
        z += pitch + previous if i else 0
        previous = pitch
        p = np.array([0, 1.405, z])
        with s.component(tag, p):
            step = T / teeth
            if d:
                s.cog(
                    [0, 0, 0],
                    teeth,
                    0.037,
                    0.075,
                    0.054,
                    metal,
                    inner=pitch * 0.78,
                    spokes=6 if i != 1 else 4,
                    phase=H + (0 if i == 1 else step * 0.5),
                )
            else:
                s.disc([0, 0, 0], pitch, 0.069, metal, 16, b=0.01)
        s.rod(p - 0.27 * Y, p + 0.123 * Y, 0.049, STEEL, n)
        s.screw(p + 0.123 * Y, 0.08, mat=BLUE, phase=i * 0.71, n=n)
        if i == 1:
            continue
        if d:
            s.box(p + Y * 0.063, [1.029, 0.037, 0.106], GOLD, 0.013)
            for side in (-1, 1):
                m = p + 0.49 * side * X
                s.disc(m - 0.146 * Y, 0.11, 0.426, BRASS, n, b=0.018)
                s.screw(m + 0.084 * Y, 0.061, Y, mat=BLUE, phase=0.454 * side, n=10)
    for side in (-1, 1):
        s.oval([side * 0.662, 1.275, 0.558], [0.29, 0.187, 0.901], BRONZE, n, 6 + 3 * d)
        for j in range(4):
            s.coin([side * 0.695, 1.407, 0.012 + 0.337 * j], 0.115, 0.069, OPAL, 10 + d * 4)


def make(detail=1, fit=True, taper=True):
    b = Bench("Body", detail)
    face(b)
    cuirass(b, taper)
    works(b)
    covers(b, fit)
    mounts(b)
    build_legs(b)
    jack(b)
    return b


def jack(s):
    """A nested pair of telescopic posts lets the covers clear the rear legs."""
    n = [10, 15, 24][s.detail]
    pivot = np.array([0.0, 1.855, -0.413])
    for side in (-1, 1):
        p = pivot + side * 0.176 * X
        s.disc(p - Y * 0.613, 0.097, 0.966, WORN, n, b=0.017)
        s.disc(p - Y * 0.216, 0.099, 0.155, GOLD, n, b=0.015)
        s.loop(p - Y * 0.218, 0.1, 0.016, Y, STEEL, n, 6)
    with s.component("Lift", pivot):
        for side in (-1, 1):
            p = side * 0.176 * X
            s.rod(p - 0.914 * Y, p, 0.065, STEEL, n, 0.015)
            s.oval(p, [0.103, 0.096, 0.092], BRASS, n, n // 2 + 1)
            s.screw(p + Z * 0.075, 0.056, axis=Z, n=n)
            s.disc(p - Y * 0.107, 0.079, 0.041, LIGHT, n, b=0.007)
        s.rod(-X * 0.157, X * 0.157, 0.031, BRONZE, n)
