"""Two brass night birds with a rotating head above a flush-turning plinth."""

import numpy as np
from foundry import (
    T,
    H,
    X,
    Y,
    Z,
    rot,
    ring,
    style,
    tint,
    norm,
    compass,
    bezier,
    quad,
    GOLD,
    LIGHT,
    DULL,
    WORN,
    BRASS,
    BRONZE,
    CARBON,
    STEEL,
    BLUE,
    BLACK,
    AQUA,
    NIGHT,
    TOOL,
    INK,
    PUNCH,
    PEARL,
    WENGE,
    EBONY,
    SANDAL,
    NAVY,
    IVORY,
    RUBY,
    DAWN,
    FIRE,
)
from vault import BOARD

EYE = style("ff9826", 24, 0.23)
PUPIL = style("ffce84", 25, 0.18)
WING = style("602320", 2, 0.278)
MASK = style("381d1b", 2, 0.23)
CHEEK = style("735433", 1, 0.377)


def plinth(s, width):
    s.solid(width, width, 0, 0.416, WENGE, 0.123, segments=2)
    s.solid(width - 0.084, width - 0.084, 0.41, 0.16, BRASS, 0.072)
    s.solid(width - 0.28, width - 0.28, 0.565, 0.361, NIGHT, 0.105)
    s.border(width - 0.39, width - 0.39, 0.924, 0.062, 0.015, BRASS)
    for i in (-1, 1):
        for j in (-1, 1):
            s.screw([2.212 * i, 0.931, 2.212 * j], 0.16, Y, GOLD, 1.238 * i * j, 12)
        for k in range(5):
            s.rivet([i * (width * 0.5 - 0.124), 0.742, (k - 2) * 0.47], 0.067, LIGHT, X * i, n=7)
    s.lathe(
        Y * 0.907,
        [
            (0, 2.568),
            (0.112, 2.568),
            (0.147, 2.52),
            (0.164, 2.462),
            (0.336, 2.422),
            (0.379, 2.384),
            (0.457, 2.29),
        ],
        BRONZE,
        52,
    )
    s.disc(Y * 1.348, 2.291, 0.12, WORN, 52, b=0.031)
    s.loop(Y * 1.056, 2.488, 0.051, Y, LIGHT, 52, 6)
    for i, a in enumerate(compass(48)):
        with s.frame(ring(a, 2.454, 1.144), rot(y=a)):
            s.box(X * 0.0, [0.052, 0.197 if i % 4 == 0 else 0.103, 0.074], GOLD if i % 4 == 0 else DULL)


def torso(s):
    s.washer(Y * 0.022, 2.342, 1.87, 0.127, BRASS, 48, b=0.031)
    s.disc(Y * 0.106, 2.094, 0.212, INK, 48, b=0.066)
    s.loop(Y * 0.219, 1.858, 0.063, Y, GOLD, 44, 6)
    s.oval([0, 1.51, 0.26], [1.587, 1.465, 1.226], WING, 26, 14)
    s.oval([0, 1.356, -0.145], [1.17, 1.061, 1.043], BRONZE, 24, 14)
    for j in range(3):
        for i in range(5 - j):
            x = (i - 2 + j * 0.5) * 0.366
            p = [x, 1.735 - 0.317 * j, -1.142 + 0.39 * x * x + 0.043 * j]
            s.oval(
                p,
                [0.229, 0.314, 0.101],
                DULL if (i + j) % 2 else BRASS,
                9,
                5,
                rot(x=0.154, z=-0.26 * x),
            )
    for k in (-1, 1):
        # Curled claws on the ground ring.
        for j in range(3):
            x = 0.85 * k + (j - 1) * 0.229
            s.tube(
                quad([x, 0.608, -0.545], [x, 0.573, -1.13], [x, 0.188, -1.357], 6),
                np.linspace(0.107, 0.045, 6),
                BRASS,
                6,
                ref=X,
            )
        # Rigid scalloped feathers along the clockwork shell.
        s.oval(
            [1.473 * k, 1.442, 0.374], [0.483, 1.19, 1.094], INK, 18, 10, rot(x=-0.207, z=-0.148 * k)
        )
        for j in range(4):
            a = np.array([k * (1.73 + 0.06 * np.sin(0.7 * j)), 1.444 + 0.056 * j, -0.36 + 0.42 * j])
            with s.frame(a, rot(x=-0.34 - 0.048 * j, z=-0.19 * k)):
                s.oval([0, 0, 0], [0.21, 0.96, 0.273], CHEEK if j % 2 else BRONZE, 10, 7)
                s.oval([k * 0.108, 0.043, 0], [0.155, 0.774, 0.196], MASK, 10, 6)
                s.tube(
                    quad([k * 0.24, -0.327, 0], [k * 0.315, 0.12, 0], [k * 0.184, 0.724, 0], 7),
                    0.023,
                    GOLD,
                    5,
                    ref=X,
                )
        s.gem(X * 1.27 * k + 0.314 * Y + 0.739 * Z, 0.146, 0.227, RUBY)
    s.loop([0, 2.361, 0.192], 1.354, 0.206, Y, GOLD, 34, 8)
    # A spinner facing the approaching player, even when the lenses face away.
    with s.frame([0, 1.519, 1.334], rot(x=0.163)):
        s.disc(Z * 0.0, 0.687, 0.12, DULL, 30, Z, 0.064)
        s.disc(Z * 0.111, 0.559, 0.158, CARBON, 30, Z, 0.03)
        s.cog(Z * 0.218, 15, 0.064, 0.071, 0.094, BRASS, 0.338, 5, axis=Z)
        s.screw(Z * 0.251, 0.123, Z, BLUE, 0.52)
    s.jewel(np.array([0, 1.626, -1.251]), 0.297, EYE, -Z, n=20)
    for j in range(3):
        s.rivet([(j - 1) * 0.167, 0.13, -2.166], 0.047, EYE, n=8)


def bust(s):
    with s.frame([0, 3.254, 0.044], rot(x=0.245)):
        s.oval([0, 0, 0], [1.898, 1.199, 1.58], MASK, 30, 16, exponent=0.83)
        s.oval([0, 0.101, -0.51], [1.79, 1.013, 1.117], DULL, 28, 12, exponent=0.82)
        for side in (-1, 1):
            # Pointed tufts and a fan of pressed copper alongside the head.
            with s.frame([1.211 * side, 0.668, 0.154], rot(z=-0.45 * side)):
                s.rings(
                    [
                        (-0.301, 0.503, 0.766),
                        (0.277, 0.515, 0.642),
                        (0.517, 0.41, 0.568, 0.088 * side, 0.053),
                        (0.968, 0.133, 0.227, 0.183 * side, 0.194),
                        (1.155, 0.029, 0.069, 0.211 * side, 0.279),
                    ],
                    BRASS,
                    16,
                )
                s.tube(
                    quad(
                        [side * 0.188, -0.024, -0.727],
                        [side * 0.418, 0.469, -0.504],
                        [side * 0.234, 1.123, 0.197],
                        9,
                    ),
                    np.linspace(0.106, 0.022, 9),
                    INK,
                    6,
                    ref=X,
                )
            for j in range(4):
                s.oval(
                    [side * 1.59, 0.099, 0.882 - 0.26 * j],
                    [0.228, 0.84, 0.169],
                    DULL if j % 2 else WING,
                    9,
                    7,
                    rot(x=-0.35, z=-0.37 * side),
                )
            with s.frame([side * 0.894, 0.048, -1.288], rot(y=-0.221 * side)):
                # Rings stack along the optical axis. An amber iris surrounds a dark aperture.
                s.disc(-Z * 0.064, 0.913, 0.339, BRONZE, 32, -Z, 0.109)
                s.disc(-Z * 0.212, 0.846, 0.202, INK, 36, -Z, 0.059)
                s.washer(-Z * 0.317, 0.82, 0.609, 0.131, DULL, 36, -Z, 0.034)
                s.loop(-Z * 0.352, 0.748, 0.063, -Z, LIGHT, 32, 7)
                s.washer(-Z * 0.336, 0.646, 0.467, 0.125, GOLD, 32, -Z, 0.025)
                s.oval(-Z * 0.354, [0.523, 0.523, 0.171], EYE, 30, 12)
                s.loop(-Z * 0.482, 0.383, 0.026, -Z, BRONZE, 28, 6)
                s.disc(-Z * 0.519, 0.308, 0.103, INK, 24, -Z, 0.026)
                s.oval(-Z * 0.579, [0.274, 0.274, 0.101], PUPIL, 24, 10)
                s.oval(-Z * 0.658, [0.108, 0.137, 0.051], INK, 16, 7)
                s.rivet([0.066, 0.122, -0.678], 0.046, DAWN, axis=-Z, n=10)
                for a in compass(12):
                    s.rivet([0.702 * np.cos(a), 0.702 * np.sin(a), -0.399], 0.033, STEEL, -Z, n=6)
            # The high brow is also visible from the top-down camera.
            arc = bezier(
                [side * 0.052, 0.51, -1.893],
                [side * 0.71, 1.184, -1.899],
                [side * 1.64, 1.219, -1.193],
                [side * 1.944, 1.042, -0.544],
                18,
            )
            s.tube(arc, np.linspace(0.126, 0.059, 18), GOLD, 8, ref=Z)
            s.tube(arc + 0.113 * Y, 0.043, DULL, 6, ref=Z)
        s.rings(
            [
                (-0.838, 0.037, 0.052, 0, -1.916),
                (-0.531, 0.196, 0.239, 0, -1.86),
                (-0.246, 0.295, 0.282, 0, -1.838),
                (0.072, 0.188, 0.21, 0, -1.81),
                (0.31, 0.046, 0.063, 0, -1.739),
            ],
            GOLD,
            14,
            power_xz=0.84,
        )
        s.jewel(np.array([0.0, 0.67, -1.836]), 0.143, RUBY, -Z, n=14)
        for i in (-1, 1):
            s.rivet([i * 0.118, -0.236, -2.102], 0.046, WORN, -Z, n=6)
        s.disc([0, 1.151, 0], 0.741, 0.089, BRONZE, 32, b=0.026)
        s.face([0, 1.198, 0], 0.684, "331715", 22, 30)
        s.loop([0, 1.219, 0], 0.699, 0.034, Y, GOLD, 28, 5)
        s.jewel(np.array([0.0, 1.226, 0]), 0.285, EYE, Y, n=14)


def sentries(s):
    for i, guard in enumerate(BOARD["eyes"]):
        p = np.array([guard["x"], 0.0, guard["z"]])
        with s.component("Base" + str(i), p):
            plinth(s, guard["side"])
        with s.component("Warden" + str(i), p + Y * 1.427):
            torso(s)
            bust(s)
