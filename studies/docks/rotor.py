"""Rotating power station and a lattice maintenance boom."""

import numpy as np
from kit import Studio, Y, Z, T, H, angles, rot
import hardware as m
from yard import cabinet


def deck(s):
    s.rings(
        [
            (-1.73, 2.51, 2.51),
            (-1.32, 2.67, 2.67),
            (-1.01, 2.93, 2.93),
            (-0.74, 3.13, 3.13),
            (-0.62, 3.055, 3.055),
            (-0.49, 3.26, 3.26),
        ],
        m.NAVY,
        48,
        bands={1: m.RUST, 2: m.JADE, 3: m.BLACK, 4: m.RIM},
    )
    s.rod((0, -0.49, 0), (0, -0.27, 0), 3.423, m.RIM, 60, caps=False)
    for a in angles(38)[:-1]:
        with s.frame(rotation=rot(y=a)):
            s.box((0, -0.341, 3.391), (0.312, 0.188, 0.185), m.BLACK, 0.018)
            s.rod((0, -0.334, 3.468), (0, -0.334, 3.516), 0.054, m.STEEL, 7)
    s.rod((0, -0.232, 0), (0, -0.037, 0), 3.592, m.NAVY, 70, bevel=0.042)
    s.rod((0, -0.041, 0), (0, 0, 0), 3.556, m.YELLOW, 70, caps=False)
    t = angles(72)
    r = np.linspace(0.2, 3.55, 16)[:, None]
    x, z = np.cos(t) * r, -np.sin(t) * r
    point = np.stack([x, x * 0.0, z], axis=2)
    s.grid(point, m.GRATE, normal=Y, uv=point[:, :, [0, 2]] / 2.7, flip=True)
    for radius, thick, mat in [
        (1.06, 0.027, m.RIM),
        (1.132, 0.019, m.WARM),
        (2.84, 0.029, m.WARM),
        (3.12, 0.024, m.YELLOW),
        (3.51, 0.042, m.YELLOW),
    ]:
        s.loop((0, -thick * 0.44, 0), radius, thick, Y, mat, 100, 5)
    for i, a in enumerate(angles(54)[:-1]):
        with s.frame(rotation=rot(y=a)):
            s.box(
                (0, 0.007, 3.319),
                (0.179, 0.012, 0.335),
                m.YELLOW,
                rotation=rot(y=-0.403),
            )
            if i % 3 == 0:
                s.rod((0, 0.002, 2.993), (0, 0.04, 2.993), 0.054, m.BOLT, 7)
            if i % 9 == 0:
                s.box((0, -0.127, 3.59), (0.525, 0.092, 0.028), m.HOT, 0.006)
    for i in range(10):
        with s.frame(rotation=rot(y=i * T / 10)):
            s.box((0, 0.012, 1.991), (0.04, 0.018, 1.622), m.BLACK)
            for k in (-1, 1):
                for j in [1.37, 2.585]:
                    s.rod(
                        (0.083 * k, 0.002, j), (0.083 * k, 0.028, j), 0.029, m.STEEL, 7
                    )


def pulley(s, at, r):
    with s.frame(at):
        s.rod((0, 0, -0.124), (0, 0, 0.124), r, m.RIM, 16, bevel=0.019)
        for j in (-1, 1):
            s.rod(
                (0, 0, 0.116 * j),
                (0, 0, 0.166 * j),
                r * 1.114,
                m.YELLOW,
                20,
                bevel=0.012,
            )
            s.rod((0, 0, 0.153 * j), (0, 0, 0.221 * j), r * 0.384, m.DARK, 12)
            s.rod((0, 0, 0.219 * j), (0, 0, 0.234 * j), r * 0.205, m.STEEL, 8)


def tower(s):
    for y0, y1, r, mat in [
        (0, 0.192, 0.941, m.RIM),
        (0.19, 0.31, 0.838, m.BLACK),
        (0.232, 0.483, 0.772, m.WARN),
        (0.43, 0.611, 0.743, m.BLACK),
        (0.589, 2.291, 0.632, m.WARN),
        (2.281, 2.53, 0.79, m.INK_MAT),
        (2.5, 2.642, 0.806, m.BOLT),
        (2.621, 3.521, 0.735, m.YELLOW),
        (3.49, 3.867, 0.744, m.BLACK),
    ]:
        s.rod((0, y0, 0), (0, y1, 0), r, mat, 29, 0.023)
    for j, t in enumerate(angles(16)[:-1]):
        with s.frame(rotation=rot(y=t)):
            s.rod((0, 0.184, 0.874), (0, 0.264, 0.874), 0.044, m.STEEL, 6)
            s.box((0, 1.624, 0.639), (0.065, 1.308, 0.048), m.RUST, 0.011)
            s.box(
                (0, 0.932, 0.642), (0.131, 0.267, 0.02), m.NAVY, rotation=rot(z=-0.34)
            )
            if j % 2 == 0:
                s.box((0, 2.22, 0.66), (0.41, 0.079, 0.077), m.STEADY, 0.013)
            if j % 4 == 0:
                s.box((0, 1.686, 0.667), (0.744, 0.723, 0.081), m.NAVY, 0.031, 2)
                m.label(s, "02", (0, 1.714, 0.711), 0.521, 0.46, m.SIGNAL, size=112)
                m.label(s, "GENERATOR", (0, 1.404, 0.711), 0.602, 0.105, size=72)
    for i in (-1, 1):
        with s.frame(rotation=rot(y=i * H)):
            s.box((0, 1.277, 0.758), (0.535, 0.497, 0.218), m.RIM, 0.022)
            for j in range(6):
                s.box(
                    (0, 1.115 + j * 0.064, 0.873),
                    (0.44, 0.043, 0.041),
                    m.INK_MAT,
                    0.006,
                )
    s.box((0.67, 3.57, 0), (3.71, 0.541, 1.866), m.WARN, 0.053, 2, step=0.401)
    s.box((1.71, 3.016, 0), (1.228, 0.939, 1.387), m.NAVY, 0.073, 2, step=0.31)
    for i in range(4):
        s.box((1.7, 2.72 + i * 0.18, 0), (1.277, 0.121, 1.43), m.RIM, 0.024)
    for j in (-1, 1):
        m.rail(
            s,
            (0.712, 3.823, 0.837 * j),
            (2.429, 3.823, 0.837 * j),
            top=0.851,
            mat=m.WARM,
        )
        m.jib(s, (0.616, 3.832, 0.477 * j), (0.312, 5.651, 0.234 * j), 0.185, 0.142)
        m.jib(s, (1.714, 3.832, 0.471 * j), (0.335, 5.633, 0.214 * j), 0.146, 0.139)
        m.cable(s, (0.336, 5.656, 0.29 * j), (-5.516, 6.413, 0.186 * j), 0.073, 0.021)
    s.box((1.442, 4.129, 0), (1.275, 0.669, 1.059), m.RED, 0.075, 2)
    s.box((1.415, 4.452, 0), (1.472, 0.109, 1.09), m.INK_MAT, 0.021)
    s.rod((0.341, 5.441, 0), (0.341, 5.79, 0), 0.168, m.NAVY, 12)
    s.rod((0.341, 5.753, 0), (0.341, 5.989, 0), 0.112, m.HOT, 12)
    pulley(s, (-0.822, 3.78, 0), 0.411)
    pulley(s, (-5.706, 6.39, 0), 0.282)
    for j in (-1, 1):
        for d in (0, 0.429):
            m.jib(
                s,
                (-0.814, 3.506 + d, 0.463 * j),
                (-5.706, 6.18 + d, 0.179 * j),
                0.111,
                0.113,
            )

        def knot(i):
            return (
                -0.814 - i * 0.6115,
                3.526 + i * 0.33425 + (0.421 if i % 2 else 0.0),
                j * (0.461 - i * 0.0349),
            )

        for k in range(8):
            m.jib(s, knot(k), knot(k + 1), 0.068, 0.066, m.SALT)
    for i in range(5):
        s.rod(
            (-1.375, 3.015 + i * 0.176, 0),
            (-1.375, 3.023 + i * 0.176, 0.531),
            0.021,
            m.STEEL,
            7,
        )
    for x in (-5.82, -5.59):
        s.rod((x, 4.049, 0), (x, 6.503, 0), 0.018, m.DARK, 8)
    s.box((-5.695, 4.122, 0), (0.416, 0.498, 0.294), m.YELLOW, 0.061, 2)
    for j in [-1, 1]:
        m.stripes(s, (-5.698, 4.11, 0.15 * j), 0.328, 0.255, mat=m.NAVY, count=3)
    s.loop((-5.7, 3.729, 0), 0.157, 0.041, Z, m.RIM, 16, 7)


def turntable():
    s = Studio("Rotor")
    deck(s)
    tower(s)
    cabinet(s, (0, 0.019, 1.597), word="CHARGE")
    m.label(s, "CHARGE", (0, 0.024, 2.345), 1.328, 0.331, m.CHALK, m.UP, 112)
    for x in [-1, 1]:
        with s.frame(rotation=rot(y=x * H)):
            m.label(s, "02", (0, 0.027, 1.962), 0.889, 0.754, m.CHALK, m.UP, 112)
    return s
