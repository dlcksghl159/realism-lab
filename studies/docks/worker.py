"""Build a skinned rescue worker in work boots, oilskins and a flotation vest."""

from argparse import ArgumentParser

import numpy as np

from kit import Studio, Z, angles, rot, scurve, style, tint
from glb import export

INK = style("18222c", 2, 0.58)
SEAL = style("0d151a", 2, 0.51)
EDGE = style("405062", 2, 0.52)
SUIT = style("2e4151", 3, 0.69)
KEVLAR = style("172631", 3, 0.79)
STRAP = style("1a2932", 3, 0.78)
GRIP = style("273139", 2, 0.67)
OCHRE = style("efa31d", 3, 0.56)
GOLD = style("ffc22a", 3, 0.58)
RUST = style("bf401c", 3, 0.53)
FLOAT = style("ef5521", 3, 0.49)
RED = style("e74317", 0, 0.35)
PEARL = style("f6ecd0", 0, 0.28)
SILVER = style("cbd7cd", 6, 0.38)
METAL = style("b7c3c6", 1, 0.29)
BRASS = style("f3b84d", 1, 0.32)
SEA = style("214755", 4, 0.14)
MINT = style("7dfff3", 5, 0.3)
NAME = ("L", "R")


def bind(s):
    s.joint("Pelvis", None, (0, 0.946, 0))
    s.joint("Spine", "Pelvis", (0, 1.055, 0))
    s.joint("Chest", "Spine", (0, 1.266, 0))
    s.joint("Neck", "Chest", (0, 1.475, 0))
    s.joint("Head", "Neck", (0, 1.56, 0))
    for side, x in zip(NAME, [-1.0, 1.0]):
        s.joint(side + "Thigh", "Pelvis", (x * 0.108, 0.946, 0))
        s.joint(side + "Calf", side + "Thigh", (x * 0.108, 0.532, 0))
        s.joint(side + "Boot", side + "Calf", (x * 0.108, 0.112, 0))
        s.joint(side + "Toe", side + "Boot", (x * 0.108, 0.048, -0.124))
        s.joint(side + "Arm", "Chest", (x * 0.242, 1.432, 0))
        s.joint(side + "Forearm", side + "Arm", (x * 0.242, 1.122, 0))
        s.joint(side + "Palm", side + "Forearm", (x * 0.242, 0.863, 0))


def blend(a, b, level, feather, axis=1):
    def weight(p):
        amount = scurve((p[:, axis] - level) / (2 * feather) + 0.5)
        return {a: 1 - amount, b: amount}

    return weight


def cloth(points, turns, folds, phase, strength=0.006):
    """Interpolate pattern sections and add diagonal compression folds."""
    data = np.asarray(points)
    y = np.linspace(data[0, 0], data[-1, 0], turns)
    profile = np.column_stack([y] + [np.interp(y, data[:, 0], r) for r in data.T[1:]])

    def finish(x, z, t, u):
        a = u + phase
        envelope = np.zeros_like(t)
        step = np.zeros_like(x)
        for centre, width, intensity in folds:
            d = (t - centre) / width
            ax = np.exp(-d * d) * intensity
            envelope += ax
            diag = 1.22 * np.sin(2.0 * a + centre * 23) + 0.4 * np.sin(4 * a + t * 12)
            ribbon = d * 9.2 + diag
            step += ax * (
                0.72 * np.sin(ribbon)
                + 0.32 * np.sin(2 * ribbon + 0.7)
                + 0.36 * np.sin(6.4 * d - 3.4 * np.cos(a))
            )
        step += 0.17 * np.sin(7 * a + 21 * t) + 0.1 * np.sin(13 * a - 13 * t)
        ripple = strength * step
        shade = np.clip(1 + 0.088 * step - 0.04 * envelope, 0.7, 1.07)
        return x + np.cos(u) * ripple, z - np.sin(u) * ripple, shade

    return profile, finish


def rolled(s, y, rx, rz, h, mat, at=(0, 0), n=22):
    x, z = at
    s.rings(
        [
            (y + dy * h, rx * gain, rz * gain, x, z)
            for dy, gain in ((-0.5, 0.95), (-0.4, 1), (0.4, 1), (0.5, 0.95))
        ],
        mat,
        n=n,
        power_xz=0.84,
        caps=False,
    )


def boot(s, side, x):
    toe = blend(side + "Toe", side + "Boot", -0.127, 0.047, 2)
    with s.frame((x * 0.108, 0, 0), bone=toe):

        def sole(at, radius, length, off=0, mat=SEAL):
            s.rings(
                [
                    (at, 0.95 * radius, 0.98 * length, 0, off),
                    (at + 0.008, radius, length, 0, off),
                    (at + 0.027, radius, length, 0, off),
                    (at + 0.033, 0.95 * radius, 0.97 * length, 0, off),
                ],
                mat,
                n=20,
                power_xz=0.55,
            )

        sole(0.009, 0.069, 0.149, -0.054)
        sole(0.032, 0.0695, 0.148, -0.054, tint(GRIP, 1.18))
        for k, z in enumerate(np.linspace(-0.173, 0.066, 8)):
            for j in (-1, 1):
                s.box(
                    (0.027 * j, 0.009, z),
                    (0.055, 0.018, 0.021),
                    SEAL,
                    0.003,
                    rotation=rot(y=j * (0.28 if k < 5 else -0.16)),
                )
        s.rings(
            [
                (0.050, 0.068, 0.146, 0, -0.054),
                (0.071, 0.069, 0.145, 0, -0.054),
                (0.093, 0.066, 0.131, 0, -0.047),
                (0.122, 0.06, 0.105, 0, -0.025),
                (0.148, 0.058, 0.08, 0, -0.007),
                (0.203, 0.064, 0.072, 0, 0.004),
            ],
            INK,
            n=22,
            power_xz=0.69,
        )
        s.oval((0, 0.076, -0.151), (0.064, 0.037, 0.055), SEAL, 18, 7, exponent=0.71)
        s.box((0, 0.1, 0.083), (0.105, 0.076, 0.027), GRIP, 0.011)
        s.box((0, 0.118, 0.097), (0.055, 0.012, 0.003), SILVER, 0.001)
        with s.frame((0, 0.137, -0.093), rot(x=0.58)):
            s.box((0, 0, 0), (0.065, 0.098, 0.019), KEVLAR, 0.008)
            for k in range(4):
                s.box(
                    (0, 0.019 * k - 0.03, -0.011),
                    (0.084, 0.007, 0.006),
                    EDGE,
                    0.002,
                    rotation=rot(z=-0.104 * (-1) ** k),
                )
        rolled(s, 0.178, 0.068, 0.075, 0.042, SEAL)


def trousers(s, side, x):
    a = x * 0.108
    hi, top = side + "Calf", side + "Thigh"

    def weights(p):
        y = p[:, 1]
        coat = scurve((y - 0.84) / 0.14)
        shin = scurve((0.63 - y) / 0.188)
        return {"Pelvis": coat, top: 1 - coat - shin, hi: shin}

    with s.frame((a, 0, 0), bone=weights):
        profile, detail = cloth(
            [
                (0.157, 0.064, 0.071),
                (0.19, 0.068, 0.073),
                (0.227, 0.079, 0.082),
                (0.274, 0.075, 0.079),
                (0.375, 0.079, 0.087),
                (0.446, 0.076, 0.084),
                (0.526, 0.079, 0.088),
                (0.6, 0.083, 0.093),
                (0.74, 0.095, 0.106),
                (0.84, 0.099, 0.112),
                (0.91, 0.096, 0.115),
                (0.957, 0.089, 0.106),
            ],
            73,
            [
                (0.224, 0.075, 1.37),
                (0.46, 0.08, 0.72),
                (0.549, 0.055, 1.04),
                (0.77, 0.084, 0.55),
                (0.893, 0.052, 0.92),
            ],
            x * 0.73,
        )
        s.rings(profile, SUIT, n=22, detail=detail)
        rolled(s, 0.19, 0.072, 0.078, 0.04, INK)
        rolled(s, 0.316, 0.082, 0.089, 0.043, SILVER)
        rolled(s, 0.344, 0.083, 0.09, 0.009, STRAP)
        rolled(s, 0.407, 0.085, 0.093, 0.023, INK)
        rolled(s, 0.603, 0.088, 0.099, 0.022, INK)
        with s.frame((0, 0.517, -0.077), rot(x=0.03)):
            s.oval((0, 0, 0), (0.078, 0.095, 0.037), KEVLAR, 18, 10, exponent=0.71)
            s.oval(
                (0, 0.006, -0.017), (0.064, 0.08, 0.031), GRIP, 17, 10, exponent=0.68
            )
            for k in [-1, 0, 1]:
                s.box((0, k * 0.021, -0.046), (0.081, 0.006, 0.006), INK, 0.002)
        with s.frame((x * 0.09, 0.717, 0.006), rot(z=0.065 * x)):
            s.box((0, 0, 0), (0.049, 0.139, 0.13), tint(SUIT, 1.17), 0.018, 2)
            s.box((x * 0.012, 0.047, 0), (0.044, 0.052, 0.134), KEVLAR, 0.012)
            s.box((x * 0.029, 0.012, -0.024), (0.013, 0.079, 0.027), STRAP, 0.004)
            s.box((x * 0.035, 0.01, -0.024), (0.009, 0.022, 0.031), EDGE, 0.002)
            s.box((x * 0.026, -0.037, 0), (0.007, 0.009, 0.084), GOLD, 0.002)
    boot(s, side, x)


def glove(s, side, x):
    with s.frame((x * 0.242, 0.863, 0), bone=side + "Palm"):
        s.rings(
            [
                (-0.108, 0.034, 0.041, 0, -0.009),
                (-0.074, 0.039, 0.05, 0, -0.008),
                (-0.029, 0.036, 0.043),
                (0.01, 0.04, 0.043),
            ],
            INK,
            n=15,
            power_xz=0.72,
        )
        s.oval((x * 0.026, -0.061, -0.004), (0.021, 0.043, 0.045), GRIP, 12, 7)
        for i in range(4):
            with s.frame((0, -0.089, 0.022 - 0.021 * i), rot(z=-x * 0.21)):
                s.oval(
                    (0, -0.022, 0),
                    (0.022, 0.036 - 0.002 * (i - 2) ** 2, 0.012),
                    INK,
                    10,
                    6,
                    exponent=0.84,
                )
                s.oval((-x * 0.016, -0.043, -0.001), (0.021, 0.019, 0.011), SEAL, 10, 6)
        s.oval(
            (-0.022 * x, -0.055, -0.043),
            (0.02, 0.046, 0.022),
            GRIP,
            10,
            7,
            rot(0.18, 0, -x * 0.5),
        )
        rolled(s, -0.014, 0.042, 0.048, 0.026, SEAL, n=14)


def sleeve(s, side, x):
    with s.frame(
        (x * 0.242, 0, 0), bone=blend(side + "Forearm", side + "Arm", 1.122, 0.079)
    ):
        profile, detail = cloth(
            [
                (0.851, 0.044, 0.046),
                (0.891, 0.054, 0.056),
                (0.93, 0.066, 0.067),
                (1.016, 0.073, 0.071),
                (1.087, 0.067, 0.07),
                (1.124, 0.064, 0.067),
                (1.24, 0.071, 0.078),
                (1.338, 0.074, 0.08),
                (1.417, 0.077, 0.086),
                (1.454, 0.071, 0.077),
                (1.477, 0.047, 0.057),
                (1.485, 0.019, 0.025),
                (1.490, 0.006, 0.008),
            ],
            64,
            [(0.933, 0.061, 1.12), (1.107, 0.088, 1.32), (1.31, 0.1, 0.59)],
            x,
            0.0053,
        )
        s.rings(profile, OCHRE, n=21, detail=detail)
        rolled(s, 0.881, 0.057, 0.062, 0.052, INK)
        rolled(s, 0.897, 0.0575, 0.063, 0.011, KEVLAR)
        rolled(s, 1.018, 0.077, 0.0765, 0.038, SILVER)
        rolled(s, 1.061, 0.074, 0.074, 0.009, GOLD)
        s.oval((0, 1.126, 0.051), (0.062, 0.091, 0.033), KEVLAR, 14, 8)
        rolled(s, 1.263, 0.077, 0.084, 0.04, SILVER)
        rolled(s, 1.239, 0.077, 0.084, 0.01, RUST)
        s.oval((x * 0.057, 1.366, 0), (0.027, 0.051, 0.054), INK, 16, 9, exponent=0.67)
        for i in [-1, 0, 1]:
            s.box(
                (x * 0.084, 1.366, 0.019 * i),
                (0.008, 0.042, 0.009),
                GOLD,
                0.002,
                rotation=rot(x=-0.4 * x),
            )
    glove(s, side, x)


def hip(s):
    with s.frame(bone="Pelvis"):
        s.oval((0, 0.955, 0.008), (0.199, 0.139, 0.132), SUIT, 24, 16, exponent=0.83)
        rolled(s, 0.972, 0.204, 0.145, 0.06, INK, n=30)
        rolled(s, 0.97, 0.205, 0.147, 0.036, STRAP, n=30)
        for x in (-1, 1):
            s.box((x * 0.098, 0.966, -0.127), (0.035, 0.079, 0.024), SEAL, 0.007)
            s.box((x * 0.102, 0.98, 0.125), (0.044, 0.092, 0.031), INK, 0.01)
        s.box((0, 0.97, -0.153), (0.083, 0.054, 0.027), EDGE, 0.008)
        s.box((0, 0.971, -0.167), (0.051, 0.026, 0.007), INK, 0.002)
        for x in [-1, 1]:
            s.box((x * 0.021, 0.971, -0.17), (0.007, 0.021, 0.008), METAL, 0.002)
        with s.frame((-0.177, 0.945, -0.075), rot(z=-0.09)):
            s.loop((0, 0, 0), 0.023, 0.004, Z, METAL, 18, 7)
            s.box((0, -0.044, 0), (0.034, 0.064, 0.015), STRAP, 0.006)
            s.loop((0, -0.083, 0), 0.022, 0.004, Z, BRASS, 18, 7)
        with s.frame((0.18, 0.932, -0.065), rot(0.12, 0.3, 0.17)):
            s.box((0, 0, 0), (0.081, 0.112, 0.095), INK, 0.013)
            s.box((0, 0.032, -0.043), (0.083, 0.056, 0.019), STRAP, 0.008)
            s.box((0, 0.012, -0.054), (0.028, 0.037, 0.013), GRIP, 0.005)
            s.box((0.035, 0, -0.032), (0.015, 0.084, 0.049), FLOAT, 0.007)


def torso(s):
    with s.frame(bone=blend("Spine", "Chest", 1.266, 0.107)):
        profile, detail = cloth(
            [
                (1.0, 0.167, 0.119),
                (1.043, 0.199, 0.141),
                (1.066, 0.194, 0.137),
                (1.102, 0.182, 0.122),
                (1.184, 0.178, 0.117),
                (1.3, 0.186, 0.12),
                (1.406, 0.208, 0.112),
                (1.439, 0.21, 0.105),
                (1.464, 0.21, 0.101),
                (1.478, 0.197, 0.092),
                (1.494, 0.121, 0.082),
            ],
            46,
            [(1.056, 0.05, 1.08), (1.185, 0.073, 0.77), (1.42, 0.047, 0.61)],
            0.3,
            0.007,
        )
        s.rings(profile, OCHRE, n=28, detail=detail)
        rolled(s, 1.011, 0.196, 0.138, 0.021, RUST, n=26)
        s.box((0, 1.058, -0.142), (0.019, 0.115, 0.013), RUST, 0.005)
        s.box((0, 1.055, -0.148), (0.006, 0.104, 0.006), INK, 0.002)
        rolled(s, 1.126, 0.187, 0.137, 0.065, STRAP, n=26)
        s.box((0, 1.126, -0.143), (0.09, 0.055, 0.033), INK, 0.006)
        for x in (-1, 1):
            with s.frame((x * 0.096, 1.296, -0.083), rot(0.024, -x * 0.235, 0)):
                s.box((0, 0, 0), (0.168, 0.317, 0.14), RUST, 0.049, 3)
                s.box((0, 0.007, -0.022), (0.166, 0.303, 0.139), FLOAT, 0.044, 3)
                s.box((0, 0.069, -0.091), (0.124, 0.058, 0.012), SILVER, 0.005)
                s.box(
                    (0, -0.062, -0.083),
                    (0.123, 0.113, 0.053),
                    tint(FLOAT, 0.95),
                    0.014,
                    2,
                )
                s.box((0, -0.038, -0.107), (0.116, 0.037, 0.016), RUST, 0.006)
                s.box((0, -0.045, -0.116), (0.017, 0.021, 0.008), INK, 0.002)
            s.box((x * 0.192, 1.22, 0.014), (0.026, 0.083, 0.117), INK, 0.012)
            s.box((x * 0.191, 1.309, 0.009), (0.033, 0.046, 0.12), STRAP, 0.009)
        for y in [1.178, 1.3]:
            s.box((0, y, -0.181), (0.302, 0.037, 0.018), STRAP, 0.006)
            s.box((0, y, -0.193), (0.061, 0.047, 0.022), SEAL, 0.008)
            s.box((-0.017, y, -0.205), (0.014, 0.028, 0.006), EDGE, 0.001)
            for x in (-1, 1):
                s.box(
                    (0.159 * x, y, -0.151),
                    (0.074, 0.036, 0.016),
                    INK,
                    0.005,
                    rotation=rot(y=-x * 0.58),
                )
        # Dense padding behind the back, then a shorter load-bearing crossbar.
        s.box((0, 1.29, 0.103), (0.344, 0.322, 0.115), RUST, 0.044, 3)
        s.box((0, 1.316, 0.131), (0.295, 0.289, 0.118), FLOAT, 0.052, 3)
    with s.frame(bone="Chest"):
        for x in (-1, 1):
            s.box((x * 0.121, 1.422, 0.009), (0.068, 0.114, 0.24), STRAP, 0.023, 2)
            s.box((x * 0.122, 1.474, 0.004), (0.052, 0.021, 0.213), INK, 0.01)
            s.box((x * 0.121, 1.458, -0.058), (0.064, 0.061, 0.057), SILVER, 0.012)
            s.box((x * 0.121, 1.439, 0.09), (0.059, 0.054, 0.068), SILVER, 0.01)
        # Personal radio and a short, flexible aerial on the right shoulder.
        with s.frame((0.111, 1.403, -0.19), rot(0.145, -0.235, 0.025)):
            s.box((0, 0, 0), (0.079, 0.136, 0.055), INK, 0.01, 2)
            s.box((0, 0.011, -0.028), (0.064, 0.048, 0.012), SEAL, 0.005)
            for z in range(4):
                s.box(
                    (0, 0.028 - 0.011 * z, -0.036), (0.047, 0.004, 0.006), EDGE, 0.001
                )
            s.rod((-0.023, 0.063, 0), (-0.031, 0.169, 0), 0.006, SEAL, 8)
            s.rod((0.017, 0.064, 0), (0.017, 0.081, 0), 0.009, EDGE, 10)
            s.box((0, -0.036, -0.029), (0.043, 0.009, 0.006), MINT, 0.002)
        with s.frame((0, 1.329, 0.189)):
            s.box((0, 0, 0), (0.259, 0.31, 0.122), tint(INK, 1.12), 0.035, 2)
            s.box((0, -0.017, 0.04), (0.245, 0.265, 0.1), INK, 0.032, 3)
            s.box((0, 0.018, 0.068), (0.217, 0.216, 0.065), FLOAT, 0.025, 2)
            s.box((0, 0.099, 0.09), (0.194, 0.054, 0.046), tint(FLOAT, 1.05), 0.018)
            s.box((0, 0.016, 0.1), (0.156, 0.085, 0.007), PEARL, 0.003)
            for x in [-1, 0, 1]:
                s.box(
                    (x * 0.036, 0.016, 0.105),
                    (0.019, 0.058, 0.005),
                    RED,
                    0.002,
                    rotation=rot(z=-0.42),
                )
            for x in [-1, 1]:
                s.box((x * 0.099, -0.006, 0.089), (0.027, 0.256, 0.037), STRAP, 0.008)
                s.box((x * 0.1, 0.069, 0.111), (0.032, 0.04, 0.013), GRIP, 0.004)
                s.box((x * 0.1, 0.069, 0.116), (0.024, 0.013, 0.009), SILVER, 0.003)
                s.box((x * 0.121, -0.019, 0.022), (0.051, 0.116, 0.091), GRIP, 0.013)
                s.box((x * 0.132, -0.036, 0.023), (0.043, 0.021, 0.09), STRAP, 0.007)
            s.box((0, -0.083, 0.101), (0.164, 0.037, 0.017), INK, 0.005)
            for i in [-2, -1, 0, 1, 2]:
                s.box((i * 0.027, -0.083, 0.111), (0.02, 0.009, 0.006), MINT, 0.002)
            curve = np.column_stack(
                [
                    0.052 * np.cos(angles(24)),
                    0.028 * np.sin(angles(24)) + 0.149,
                    np.zeros(25),
                ]
            )
            s.tube(curve, 0.008, STRAP, 9, ref=Z, closed=True)


def helmet(s):
    with s.frame(bone="Neck"):
        s.rod((0, 1.435, 0), (0, 1.607, 0), 0.082, KEVLAR, 20)
        s.rings(
            [
                (1.443, 0.115, 0.105),
                (1.484, 0.127, 0.125),
                (1.536, 0.116, 0.113),
                (1.548, 0.107, 0.108),
                (1.529, 0.093, 0.098),
            ],
            OCHRE,
            n=24,
            caps=False,
        )
        rolled(s, 1.519, 0.119, 0.121, 0.016, GOLD, n=24)
        rolled(s, 1.552, 0.092, 0.095, 0.039, INK, n=20)
    with s.frame((0, 1.664, -0.01), bone="Head"):
        s.oval((0, -0.01, 0), (0.101, 0.125, 0.113), KEVLAR, 24, 14, exponent=0.85)
        s.oval((0, -0.052, -0.071), (0.087, 0.076, 0.063), INK, 24, 12, exponent=0.76)
        s.oval((0, -0.059, -0.109), (0.059, 0.043, 0.043), GRIP, 18, 10, exponent=0.75)
        for i in (-1, 0, 1):
            s.box((0, -0.061 + i * 0.011, -0.15), (0.058, 0.005, 0.005), SEAL, 0.002)
        for x in [-1, 1]:
            s.rod(
                (x * 0.075, 0, 0.004),
                (x * 0.121, 0, 0.004),
                0.051,
                SEAL,
                20,
                bevel=0.006,
            )
            s.rod(
                (x * 0.119, 0, 0.004),
                (x * 0.131, 0, 0.004),
                0.04,
                GRIP,
                18,
                bevel=0.004,
            )
            s.rod((x * 0.129, 0, 0.004), (x * 0.134, 0, 0.004), 0.029, RUST, 18)
            s.rod((x * 0.133, 0, 0.004), (x * 0.138, 0, 0.004), 0.011, METAL, 10)
            s.tube(
                [
                    (x * 0.128, -0.02, 0),
                    (x * 0.108, -0.078, -0.023),
                    (x * 0.066, -0.099, -0.062),
                    (x * 0.02, -0.11, -0.077),
                ],
                0.009,
                SEAL,
                8,
            )
        s.oval((0, 0.016, -0.083), (0.115, 0.064, 0.071), SEAL, 28, 14, exponent=0.69)
        s.oval((0, 0.016, -0.093), (0.109, 0.057, 0.072), SEA, 32, 16, exponent=0.7)
        s.oval((0, 0.006, 0.046), (0.119, 0.118, 0.096), INK, 23, 12)
        s.rings(
            [
                (0.041, 0.126, 0.15, 0, -0.014),
                (0.055, 0.128, 0.149, 0, -0.012),
                (0.096, 0.119, 0.136, 0, 0.001),
                (0.132, 0.098, 0.112, 0, 0.001),
                (0.151, 0.072, 0.079, 0, 0.001),
                (0.164, 0.036, 0.04, 0, 0.002),
                (0.166, 0.014, 0.019),
            ],
            PEARL,
            n=32,
            power_xz=0.96,
        )
        s.oval((0, 0.04, -0.023), (0.135, 0.014, 0.165), RUST, 28, 7)
        s.oval((0, 0.05, -0.031), (0.136, 0.015, 0.165), PEARL, 28, 8)
        s.oval((0, 0.156, 0), (0.022, 0.012, 0.055), PEARL, 16, 7)
        for x in [-1, 1]:
            s.tube(
                [
                    (x * 0.069, 0.131, -0.075),
                    (x * 0.069, 0.149, -0.025),
                    (x * 0.069, 0.149, 0.019),
                    (x * 0.069, 0.133, 0.076),
                ],
                0.007,
                PEARL,
                8,
            )
            for j in [-1, 0, 1]:
                s.box(
                    (x * 0.113, 0.098, j * 0.027),
                    (0.01, 0.02, 0.012),
                    INK,
                    0.004,
                    rotation=rot(z=x * 0.365),
                )
        rolled(s, 0.073, 0.126, 0.144, 0.029, FLOAT, (0, -0.006), 32)
        s.box((0, 0.085, -0.143), (0.082, 0.048, 0.039), INK, 0.01)
        s.rod((0, 0.086, -0.16), (0, 0.086, -0.176), 0.025, EDGE, 20, bevel=0.003)
        s.rod((0, 0.086, -0.175), (0, 0.086, -0.179), 0.019, MINT, 20)
        s.box((0, 0.079, 0.137), (0.079, 0.043, 0.034), SEAL, 0.009)
        s.box((0, 0.08, 0.155), (0.055, 0.014, 0.011), MINT, 0.004)
        s.tube(
            [
                (-0.127, -0.023, -0.019),
                (-0.121, -0.042, -0.067),
                (-0.092, -0.06, -0.133),
                (-0.054, -0.063, -0.153),
            ],
            0.0036,
            SEAL,
            8,
        )
        s.oval((-0.049, -0.063, -0.155), (0.022, 0.01, 0.01), SEAL, 12, 7)


def worker():
    s = Studio("Skipper")
    bind(s)
    for side, x in zip(NAME, [-1.0, 1.0]):
        trousers(s, side, x)
        sleeve(s, side, x)
    hip(s)
    torso(s)
    helmet(s)
    return s


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--samples", type=int, default=64)
    export(worker(), p.parse_args().samples)
