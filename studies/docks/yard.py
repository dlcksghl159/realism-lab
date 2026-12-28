"""Author the harbour equipment in local metres. Match footprints to the playable route."""

from argparse import ArgumentParser
import numpy as np

from glb import export
from kit import Studio, Y, AXIS, T, rot, tint
import hardware as m


def cabinet(s, at, axis=AXIS, color=m.NAVY, word="POWER"):
    with s.frame(at, axis):
        s.box((0, 0.076, 0), (0.74, 0.152, 0.57), m.RIM, 0.03, 2)
        s.box((0, 0.484, 0), (0.642, 0.74, 0.456), color, 0.034, 2)
        s.box((0, 0.465, 0.232), (0.512, 0.527, 0.044), m.BLACK, 0.015)
        s.box((0, 0.435, 0.25), (0.47, 0.426, 0.035), color, 0.013)
        for i in range(5):
            s.box((0, 0.341 + i * 0.036, 0.27), (0.269, 0.013, 0.024), m.BLACK, 0.003)
        s.box((0, 0.718, 0.274), (0.506, 0.126, 0.031), m.INK_MAT, 0.006)
        m.label(s, word, (0, 0.718, 0.291), 0.412, 0.086, m.CHALK, size=68)
        s.box((0, 0.907, 0), (0.687, 0.17, 0.51), m.YELLOW, 0.035, 2)
        s.box((0, 0.984, 0), (0.592, 0.039, 0.421), m.DARK, 0.009)
        for x in (-1, 1):
            s.rod((0.223 * x, 0.99, 0), (0.223 * x, 1.03, 0), 0.043, m.BOLT, 10)
            s.box((x * 0.299, 0.558, 0.213), (0.052, 0.093, 0.09), m.STEEL, 0.008)
        m.stripes(s, (0, 0.135, 0.298), 0.54, 0.055, count=7)


def cell(s):
    with s.frame(bone=None):
        s.box((0, 0.187, 0), (0.406, 0.355, 0.301), m.YELLOW, 0.031, 2)
        s.box((0, 0.054, 0), (0.452, 0.085, 0.332), m.DARK, 0.023, 2)
        s.box((0, 0.35, 0), (0.434, 0.066, 0.34), m.NAVY, 0.017, 2)
        for x in (-1, 1):
            s.box((x * 0.211, 0.188, 0), (0.034, 0.265, 0.273), m.RIM, 0.01)
            s.rod((x * 0.135, 0.379, 0), (x * 0.135, 0.477, 0), 0.019, m.DARK, 10)
            s.box((0, 0.202, x * 0.154), (0.285, 0.146, 0.021), m.INK_MAT, 0.004)
            m.label(
                s,
                "24 V",
                (0, 0.204, x * 0.168),
                0.213,
                0.11,
                m.CHALK,
                m.BACK if x < 0 else AXIS,
                67,
            )
            for j in range(3):
                s.box(
                    (0.228 * x, 0.124 + 0.051 * j, 0),
                    (0.009, 0.029, 0.188),
                    m.GO,
                    0.003,
                )
        s.rod((-0.136, 0.471, 0), (0.136, 0.471, 0), 0.022, m.DARK, 12)


def box_load(s, at, size, color, axis=AXIS):
    x, y, z = size
    with s.frame(at, axis):
        s.box((0, y * 0.49, 0), (0.985 * x, 0.971 * y, 0.98 * z), color, 0.037, 2)
        for p in (-1, 1):
            for h in (-1, 1):
                s.box(
                    (x * 0.46 * p, 0.46 * y, z * 0.46 * h),
                    (0.092 * x, 0.855 * y, 0.104 * z),
                    m.RIM,
                    0.008,
                )
            s.box(
                (0, y * 0.62, z * 0.501 * p),
                (0.31 * x, 0.123 * y, 0.023),
                m.DARK,
                0.004,
            )
            s.box(
                (0, y * 0.642, z * 0.514 * p),
                (0.255 * x, 0.035 * y, 0.014),
                m.STEEL,
                0.002,
            )
            s.box(
                (0, y * 0.24, z * 0.497 * p),
                (0.39 * x, 0.135 * y, 0.017),
                m.SALT,
                0.005,
            )
            for k in range(4):
                s.box(
                    ((0.148 - 0.055 * k) * x, y * 0.242, z * 0.51 * p),
                    (0.011 * x, 0.1 * y, 0.012),
                    m.NAVY,
                )
        s.box((0, y * 0.953, 0), (x * 1.022, y * 0.122, z * 1.03), m.BLACK, 0.018)
        s.box((0, y * 1.014, 0), (x * 0.885, 0.032, z * 0.845), color, 0.014)
        for i in (-1, 1):
            s.box(
                (i * x * 0.302, y * 0.516, 0),
                (0.048, y * 1.06, z * 1.055),
                m.STRAP,
                0.006,
            )
            s.box(
                (i * x * 0.302, y * 0.714, z * 0.532),
                (0.069, 0.088, 0.03),
                m.STEEL,
                0.004,
            )


def cleat(s, x, z):
    with s.frame((x, 0, z)):
        s.box((0, 0.038, 0), (0.491, 0.076, 0.231), m.RIM, 0.019)
        for j in (-1, 1):
            s.rod((0.101 * j, 0.068, 0), (0.155 * j, 0.211, 0), 0.05, m.STEEL, 10)
        s.rod((-0.334, 0.201, 0), (0.334, 0.201, 0), 0.059, m.STEEL, 12, 0.017)


def tether(s, at, mat=m.WARM):
    with s.frame(at):
        q = np.linspace(0, 8 * T, 174)
        r = np.linspace(0.096, 0.361, len(q))
        s.tube(
            np.column_stack(
                [r * np.cos(q), 0.023 + 0.005 * np.sin(q * 2), r * np.sin(q)]
            ),
            0.018,
            mat,
            7,
            ref=Y,
        )


def mast(s, at, h=3.15):
    with s.frame(at):
        s.rod((0, 0, 0), (0, h, 0), 0.036, m.SALT, 12)
        s.rod((0, 0, 0), (0, h * 0.31, 0), 0.065, m.RIM, 12)
        s.rod((-0.529, h * 0.71, 0), (0.529, h * 0.71, 0), 0.027, m.SALT, 9)
        for side in [-1, 1]:
            m.cable(
                s, (0, h * 0.96, 0), (0.47 * side, h * 0.71, 0), 0.027, 0.009, m.DARK, 6
            )
            s.rod(
                (0.453 * side, h * 0.69, 0),
                (0.453 * side, h * 0.81, 0),
                0.024,
                m.BLACK,
                8,
            )
        s.rod((0, h - 0.15, 0), (0, h + 0.017, 0), 0.082, m.HOT, 14, 0.02)
        s.rod((0, h, 0), (0, h + 0.31, 0), 0.012, m.RIM, 8)


def portlight(s, at, x):
    with s.frame(at):
        s.rod((0, 0, 0), (0, 0.12, 0), 0.11, m.INK_MAT, 13)
        s.rod((0, 0.11, 0), (0, 0.24, 0), 0.085, m.GO if x > 0 else m.HOT, 14)
        s.rod((0, 0.234, 0), (0, 0.28, 0), 0.104, m.NAVY, 14, 0.019)


def wheelhouse(s):
    with s.frame((-2.898, 0, 0)):
        s.box((0, 0.52, 0), (1.96, 1.053, 2.51), m.WASH, 0.094, 2, step=0.31)
        s.box((0, 0.537, 0), (1.85, 0.896, 2.575), m.RED, 0.068, 2, step=0.25)
        s.box((0, 1.58, 0), (1.98, 1.121, 2.59), m.SALT, 0.091, 2, step=0.25)
        for side in [-1, 1]:
            pan = m.BACK if side < 0 else AXIS
            with s.frame((0, 0, 1.295 * side), pan):
                for x in [-0.439, 0.439]:
                    s.box((x, 1.57, 0), (0.804, 0.847, 0.053), m.NAVY, 0.026, 2)
                    s.box((x, 1.57, 0.018), (0.701, 0.746, 0.034), m.GLASS, 0.013)
                    s.box(
                        (x, 1.364, 0.04),
                        (0.604, 0.014, 0.019),
                        m.EDGE,
                        0.005,
                        rotation=rot(z=0.672),
                    )
                    s.rod(
                        (x - 0.171, 1.133, 0.049),
                        (x - 0.051, 1.279, 0.049),
                        0.014,
                        m.BLACK,
                        7,
                    )
                    s.box((x, 1.884, 0.042), (0.662, 0.044, 0.016), m.EDGE, 0.002)
                s.box((0, 0.669, 0), (1.39, 0.357, 0.029), m.NAVY, 0.01)
                m.label(s, "TENDER   01", (0, 0.682, 0.018), 1.235, 0.248)
                for i in (-1, 1):
                    s.rod(
                        (i * 0.891, 0.244, 0.052),
                        (i * 0.891, 1.986, 0.052),
                        0.026,
                        m.SALT,
                        10,
                    )
                s.box((0, 1.064, 0.014), (1.942, 0.087, 0.09), m.SALT, 0.019)
                s.box((0, 0.214, 0.014), (1.84, 0.077, 0.073), m.SALT, 0.019)
                for i in range(5):
                    s.box(
                        (-0.316 + i * 0.161, 0.333, 0.021),
                        (0.1, 0.051, 0.015),
                        m.STEADY,
                        0.005,
                    )
            with s.frame((0.989 * side, 0, 0), m.RIGHT if side > 0 else m.LEFT):
                for j in (-1, 0, 1):
                    s.box((0.76 * j, 1.57, 0), (0.717, 0.83, 0.056), m.NAVY, 0.023)
                    s.box((0.76 * j, 1.572, 0.024), (0.61, 0.724, 0.026), m.GLASS, 0.01)
                s.box((0, 0.646, 0.006), (0.652, 0.896, 0.055), m.SALT, 0.018)
                s.box((-0.235, 0.707, 0.067), (0.131, 0.034, 0.058), m.STEEL, 0.011)
                m.safety_ring(s, (-0.727, 0.652, 0.187), r=0.305)
                for j in range(4):
                    s.box(
                        (0.724, 0.375 + j * 0.117, 0.018),
                        (0.53, 0.055, 0.063),
                        m.DARK,
                        0.012,
                    )
        s.box((0, 2.125, 0), (2.187, 0.16, 2.884), m.NAVY, 0.048, 2, step=0.32)
        s.box((0, 2.21, 0), (2.21, 0.061, 2.91), m.SALT, 0.022)
        s.box((0, 2.28, 0), (1.77, 0.121, 2.484), m.SALT, 0.038, 2)
        for i in [-1, 1]:
            portlight(s, (0.68, 2.29, 1.044 * i), i)
            s.box((0.1, 2.112, 1.408 * i), (0.527, 0.094, 0.091), m.BLACK, 0.013)
            s.box((0.1, 2.118, 1.455 * i), (0.464, 0.057, 0.018), m.STEADY, 0.004)
            s.rod(
                (-0.719, 2.318, 0.892 * i),
                (-0.719, 2.906, 0.892 * i),
                0.085,
                m.EDGE,
                11,
            )
            s.rod(
                (-0.719, 2.85, 0.892 * i), (-0.719, 2.962, 0.892 * i), 0.106, m.DARK, 12
            )
        mast(s, (-0.388, 2.306, 0), 1.98)
        s.rod((0.457, 2.33, 0), (0.457, 2.417, 0), 0.182, m.NAVY, 14)
        s.oval((0.457, 2.499, 0), (0.218, 0.16, 0.218), m.PEARL, 16, 8)


def tender():
    s = Studio("Tender")
    # A low workboat with a recessed loading edge on both long sides.
    s.rings(
        [
            (-1.78, 3.52, 1.32),
            (-1.2, 4.055, 1.654),
            (-1.05, 4.31, 1.761),
            (-0.78, 4.42, 1.862),
            (-0.22, 4.471, 1.909),
            (-0.078, 4.428, 1.89),
        ],
        m.NAVY,
        n=56,
        power_xz=0.302,
        bands={0: m.RUST, 1: m.RUST, 2: m.TEAL, 3: m.JADE, 4: m.BLACK},
    )
    s.box((0, -0.081, 0), (8.511, 0.147, 3.75), m.RIM, 0.067, 2, step=0.407)
    s.box(
        (0, -0.039, 0), (8.378, 0.078, 3.66), m.PLATE, 0.011, step=0.236, repeat=1.566
    )
    for i in [-1, 1]:
        with s.frame((0, 0, 1.806 * i), m.BACK if i < 0 else AXIS):
            s.box((0, -0.045, 0.003), (8.449, 0.093, 0.106), m.YELLOW, 0.013, step=0.35)
            s.box((0, -0.167, 0.086), (8.151, 0.157, 0.16), m.DARK, 0.034, 2)
            s.box((0, -0.381, 0.091), (7.382, 0.049, 0.017), m.SALT, 0.003)
            for j in range(13):
                x = (j - 6) * 0.532
                s.box((x, -0.191, 0.169), (0.214, 0.083, 0.023), m.TEAL, 0.009)
            for x in [-3.49, -2.21, -0.817, 0.817, 2.21, 3.49]:
                m.tire(s, (x, -0.541, 0.232), r=0.347)
            for x in [-2.466, 2.466]:
                s.box(
                    (x, -0.001, -0.131),
                    (2.791, 0.023, 0.176),
                    m.WARN,
                    0.005,
                    repeat=1.2,
                )
            s.box((0, -0.471, 0.117), (0.672, 0.289, 0.03), m.NAVY, 0.006)
            m.label(s, "01", (0, -0.475, 0.135), 0.297, 0.26)
            s.box((0, -0.001, -0.102), (1.77, 0.024, 0.154), m.GO, 0.004)
        s.box((i * 4.17, -0.048, 0), (0.153, 0.1, 3.723), m.YELLOW, 0.013)
        s.box((i * 4.411, -0.224, 0), (0.18, 0.158, 2.519), m.BLACK, 0.048, 2)
        s.box((i * 4.231, -0.477, 0), (0.46, 0.341, 1.32), m.NAVY, 0.04)
        m.label(
            s,
            "FARWATER",
            (i * 4.464, -0.522, 0),
            1.109,
            0.2,
            m.CHALK,
            m.LEFT if i < 0 else m.RIGHT,
        )
        for k in range(3):
            pos = i * (0.323 + 1.034 * k)
            s.box((pos, 0.004, 0), (0.026, 0.012, 3.285), m.BOLT, 0.004)
        cleat(s, 3.708, i * 1.43)
        cleat(s, -3.621, i * 1.47)
        m.rail(s, (2.81, 0, i * 1.709), (4.021, 0, i * 1.709), top=0.784)
    for j in [-1, 1]:
        m.rail(s, (4.04 * j, 0, -1.708), (4.04 * j, 0, 1.708), top=0.784, mat=m.SALT)
    for z in [-0.966, 0.98]:
        s.box(
            (-0.917, 0.005, z),
            (1.16, 0.036, 0.896),
            tint(m.PLATE, 0.72),
            0.011,
            repeat=1.53,
        )
        s.box((-0.917, 0.026, z), (1.192, 0.01, 0.061), m.RIM, 0.002)
        for x in [-1.396, -0.44]:
            for d in [-1, 1]:
                s.rod(
                    (x, 0.019, z + 0.375 * d),
                    (x, 0.039, z + 0.375 * d),
                    0.036,
                    m.STEEL,
                    7,
                )
    for k in range(2):
        m.stripes(s, (0.021, 0.011, (k * 2 - 1) * 1.27), 1.05, 0.288, m.UP, m.WARM, 6)
    with s.frame((1.716, 0, 0)):
        for side in [-1, 1]:
            s.box((side * 0.697, 0.009, 0), (0.064, 0.013, 1.402), m.WARM)
            s.box((0, 0.009, 0.671 * side), (1.341, 0.013, 0.062), m.WARM)
        cabinet(s, (0, 0, 0), color=m.TEAL, word="CELL   01")
    m.label(s, "01", (0.623, 0.018, 0.608), 0.647, 0.605, m.CHALK, m.UP, 129)
    m.label(s, "SUPPLY", (1.724, 0.018, 1.034), 1.316, 0.316, m.SIGNAL, m.UP)
    tether(s, (3.166, 0.012, 0.944))
    box_load(s, (3.386, 0.0, -0.589), (0.924, 0.63, 0.824), m.WARM, rot(y=0.01))
    box_load(s, (3.261, 0.65, -0.589), (0.609, 0.401, 0.531), m.TEAL, rot(y=0.042))
    wheelhouse(s)
    return s


def build(samples=64):
    from rotor import turntable
    from piers import launch, light_pier

    for model in [tender(), turntable(), launch(), light_pier()]:
        export(model, samples)
    c = Studio("Battery")
    cell(c)
    export(c, samples)
    from rescue import build as shoreline

    shoreline(samples)
    m.TYPE.save()


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--samples", type=int, default=64)
    build(p.parse_args().samples)
