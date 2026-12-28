"""The sky clock sits on its own plinth beyond the back edge of the bench."""

import numpy as np
from foundry import (
    T,
    H,
    X,
    Y,
    Z,
    AXIS,
    rot,
    ring,
    spin,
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
    LEATHER,
    BURGUNDY,
    CANVAS,
    PEARL,
    CLOTH,
    VERMILION,
    JADER,
    WENGE,
    EBONY,
    SANDAL,
    NAVY,
    IVORY,
    LIMESTONE,
    SHELL,
    RUBY,
    DAWN,
    FIRE,
    VELLUM,
    PAPER,
    CRYSTAL,
    SHADE,
    WICK,
    Forge,
)

CENTER = np.array([0.0, 24.0, -55.0])
MOON = style("e2ecf3", 26, 0.724)
PEARL_LIGHT = style("c1f2ff", 27, 0.187)
SUN_LIGHT = style("ffac57", 27, 0.245)


def pedestal(s):
    # Three cut wheels are displayed across the front rail.
    with s.frame([0, -2, -55]):
        s.solid(46, 22, 0, 2.56, EBONY, 0.485, segments=2, step=4, repeat=24)
        s.solid(45, 21, 1.926, 1.48, WENGE, 0.313, segments=2, step=4, repeat=21)
        s.solid(45.38, 21.38, 3.094, 0.366, DULL, 0.085)
        s.solid(44.31, 19.54, 3.43, 1.181, NAVY, 0.172, step=3)
        s.solid(43.88, 18.76, 4.57, 0.472, BRASS, 0.076)
        s.solid(42.84, 17.934, 4.996, 0.284, NIGHT, 0.041)
        for i in (-1, 1):
            for z in (-1, 1):
                s.box([20.342 * i, 4.086, 8.417 * z], [2.4, 1.097, 2.489], DULL, 0.111)
                s.screw([20.342 * i, 5.31, 8.147 * z], 0.331, Y, BLUE, 0.66)
        # Back plate slightly behind the rims.
        s.solid(24.361, 7.331, 5.21, 4.084, EBONY, 0.276, z=3.546, step=2)
        s.solid(24.667, 7.558, 8.913, 0.428, BRONZE, 0.104, z=3.525)
        for i in (-1, 1):
            for a, m in [(9.729, 1.53), (11.337, 0.774)]:
                s.disc([i * a, 7.229, 7.513], m, 0.58, DULL, 26, Z, 0.123)
                s.washer([i * a, 7.229, 7.775], m * 0.958, m * 0.709, 0.223, GOLD, 24, Z, 0.051)
            s.screw([i * 9.729, 7.229, 7.932], 0.529, Z, BLUE, i * 0.41, 14)


def posts(s):
    for side in (-1, 1):
        p = X * side * 17.564
        with s.frame(p):
            s.lathe(
                [0, 0, 0],
                [
                    (3.119, 2.482),
                    (3.853, 2.42),
                    (4.036, 2.3),
                    (4.314, 1.884),
                    (4.661, 1.653),
                    (4.881, 1.302),
                    (5.687, 1.276),
                    (6.02, 0.81),
                    (20.632, 0.817),
                    (20.861, 1.052),
                    (21.223, 1.291),
                    (21.899, 1.438),
                    (22.62, 1.562),
                    (23.052, 1.262),
                ],
                SANDAL,
                22,
            )
            for y, r, h, m in [
                (3.62, 2.47, 0.357, DULL),
                (4.31, 1.909, 0.286, BRASS),
                (5.747, 1.313, 0.423, GOLD),
                (6.27, 0.987, 0.277, DULL),
                (19.628, 0.935, 0.292, DULL),
                (21.461, 1.461, 0.896, BRONZE),
                (22.274, 1.638, 0.34, GOLD),
            ]:
                s.disc(Y * y, r, h, m, 24, b=0.084)
            s.disc(Y * 24.0, 1.52, 2.344, BRONZE, 26, Z, 0.182)
            s.washer([0, 24, 1.23], 1.446, 0.744, 0.415, BRASS, 28, Z, 0.072)
            s.jewel(np.array([0, 24.0, 1.291]), 0.727, RUBY, Z, n=22)
            s.rod(Y * 24 - X * side * 1.747, Y * 24 + X * side * 1.697, 0.728, DULL, 16, 0.117)
            for a in compass(9):
                s.rod(ring(a, 0.806, 6.235), ring(a, 0.806, 21.219), 0.059, DULL, 6)
            # Secondary curved support under each axis.
            path = bezier(
                [-side * 0.126, 6.8, 0.18],
                [-side * 5.7, 6.86, 0.21],
                [-side * 4.63, 11.9, 0.23],
                [-side * 4.662, 13.85, 0.08],
                23,
            )
            s.tube(path, 0.382, BRONZE, 9, ref=Z)
            s.tube(path + Z * 0.338, 0.122, GOLD, 7, ref=Z)
            s.disc(path[-1], 0.69, 1.77, DULL, 18, Z, 0.082)
            s.jewel(path[-1] + Z * 0.92, 0.466, BLUE, Z, n=16)


def connector(m):
    """Both ends of an intentional mechanical joint."""
    return (m[0], 28, m[2])


def frame(s):
    # A fixed outside scale and a pair of bearing blocks at the vertical pivots.
    s.washer(Y * 0, 16.624, 14.29, 1.223, BRONZE, 96, Z, 0.197)
    s.washer(Z * 0.641, 16.408, 14.51, 0.216, NAVY, 92, Z, 0.046)
    for r in (14.477, 14.87, 16.03, 16.493):
        s.loop(Z * 0.736, r, 0.086 if r < 15 else 0.11, Z, GOLD, 92, 6)
    for i, a in enumerate(compass(144)):
        with s.frame([0.0, 0.0, 0.0], rot(z=a)):
            size = 0.68 if i % 12 == 0 else 0.41 if i % 3 == 0 else 0.208
            s.box([0, 15.995 - size * 0.5, 0.766], [0.069, 0.92 * size, 0.073], LIGHT)
            if i % 12 == 0:
                s.jewel(np.array([0, 15.109, 0.819]), 0.241, SUN_LIGHT, Z, n=11)
            elif i % 3 == 0:
                s.rivet([0.0, 15.148, 0.753], 0.143, BRASS, Z, n=8)
    for k in (-1, 1):
        s.disc(Y * k * 14.235, 0.928, 0.81, connector(BRASS), 20, Y, 0.12)
        s.rod(13.131 * Y * k, 15.702 * Y * k, 0.405, connector(CARBON), 14)
        p = Y * 15.485 * k + Z * 0.916
        s.disc(p, 1.118, 0.47, GOLD, 24, Z, 0.084)
        s.jewel(p + 0.246 * Z, 0.768, PEARL_LIGHT, Z, n=18)
    # Finial above the scale.
    s.disc(Y * 16.8, 1.79, 0.606, DULL, 28, b=0.174)
    s.oval(Y * 17.4, [0.852, 1.061, 0.852], GOLD, 18, 8)
    s.loop(Y * 19.3, 1.465, 0.216, Z, BRASS, 32, 6)
    s.rod(Y * 17.991, Y * 20.552, 0.114, WORN, 8)
    s.rod(Y * 19.332 - X * 1.317, Y * 19.332 + X * 1.317, 0.102, CARBON, 8)
    s.jewel(Y * 19.332, 0.837, RUBY, Z, n=20)


def gimbal(s, r, i):
    # An independent rotation in local Y, then local X, then local Y.
    span = 0.637
    s.washer(Y * 0, r + 0.417, r - 0.417, span, [DULL, INK, BRONZE][i], 72, Z, 0.079)
    for k in (-1, 1):
        s.loop(Z * k * 0.341, r + 0.327, 0.086, Z, GOLD, 76, 6)
        s.loop(Z * k * 0.324, r - 0.318, 0.061, Z, DULL, 76, 5)
    for j, u in enumerate(compass(60)):
        p = np.array([r * np.cos(u), r * np.sin(u), 0.0])
        if j % 15 in (0, 1, 14):
            continue
        if j % 5 == 0:
            s.jewel(p + 0.368 * Z, 0.325, SUN_LIGHT if i == 1 else PEARL_LIGHT, Z, n=12)
        else:
            with s.frame(p, rot(z=u)):
                s.box(Y * 0, [0.388 if j % 3 == 0 else 0.214, 0.068, 0.691], LIGHT)
    receive = X if i == 1 else Y
    output = Y if i == 1 else X
    for k in (-1, 1):
        for axis in (output, receive):
            s.disc(k * axis * r, 0.773, 1.318, BRASS, 18, Z, 0.131)
            s.loop(k * axis * r + Z * 0.621, 0.699, 0.087, Z, GOLD, 21, 5)
            s.jewel(k * axis * r + Z * 0.677, 0.474, RUBY if axis is receive else BLUE, Z, n=14)
        inner = 6.571 if i == 2 else r - 2.238
        s.rod(k * output * r, k * output * inner, 0.247, connector(TOOL), 11)
        s.disc(k * output * (r - 0.856), 0.411, 0.312, connector(GOLD), 14, output, 0.041)


def gears(s):
    for i, (x, n) in enumerate([(-5.672, 48), (0, 33), (3.712, 20)]):
        p = [x, 5.73, -44.62]
        with s.component("Drive" + str(i), p):
            m = 0.14
            s.cog(
                Y * 0,
                n,
                m,
                0.411,
                0.362,
                [DULL, BRASS, GOLD][i],
                n * m * 0.326,
                6,
                phase=np.pi / n if i == 2 else 0,
                axis=Z,
            )
            s.rod(-Z * 3.774, Z * 0.447, 0.25, STEEL, 14)
            s.screw(Z * 0.494, 0.421, Z, BLUE, 0.516, 14)
            s.loop(Z * 0.241, n * m * 0.405, 0.054, Z, GOLD, 36, 5)


def build():
    s = Forge("Plinth")
    pedestal(s)
    with s.frame([0, 0, -55]):
        posts(s)
    with s.frame(CENTER):
        frame(s)
    gears(s)
    for i, r in enumerate([13.053, 10.896, 8.73]):
        with s.component("Axis" + str(i), CENTER):
            gimbal(s, r, i)
    with s.component("Orb", CENTER):
        s.oval(Y * 0, [6.783] * 3, MOON, 76, 42)
    s.sockets["moon"] = CENTER.tolist()
    return s
