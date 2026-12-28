"""Fixed quay modules, mooring hardware and the final light."""

from math import pi
from kit import Studio, Y, AXIS, H, rot, angles, tint
from yard import cabinet, box_load, cleat, tether
import hardware as m


def landing(s, arrival=False):
    width, depth = (8.8, 7.2) if arrival else (9.6, 8.4)
    x, z = width * 0.5, depth * 0.5
    s.box(
        (0, -0.898, 0),
        (width - 0.28, 1.457, depth - 0.28),
        tint(m.CONCRETE, 0.75),
        0.056,
        step=0.434,
        repeat=3.338,
    )
    s.box(
        (0, -1.137, 0),
        (width - 0.24, 0.608, depth - 0.226),
        m.MOSS,
        0.082,
        step=0.6,
        repeat=3.11,
    )
    for i in range(3):
        for j in range(3):
            at = ((i - 1) * width / 3, -0.103, (j - 1) * depth / 3)
            s.box(
                at,
                (width / 3 - 0.012, 0.206, depth / 3 - 0.012),
                tint(m.CONCRETE, 1.26 - 0.06 * ((i + j) % 3)),
                0.022,
                repeat=3.86,
                step=0.257,
                offset=(0.4 * i, 0.2 * j),
            )
    for sign in (-1, 1):
        for c in range(5):
            x_pos = x * (c - 2) * 0.433
            s.box((x_pos, -0.433, z * sign), (0.452, 0.801, 0.183), m.RIM, 0.035)
            s.box(
                (x_pos, -0.479, (z + 0.1) * sign),
                (0.312, 0.898, 0.171),
                m.RUBBER,
                0.043,
            )
            s.box(
                (x_pos, -0.302, (z + 0.19) * sign),
                (0.262, 0.166, 0.033),
                m.YELLOW,
                0.005,
            )
            if c in [0, 1, 3, 4]:
                s.rod(
                    (x_pos, -0.415, (z + 0.193) * sign),
                    (x_pos, -0.415, (z + 0.225) * sign),
                    0.04,
                    m.STEEL,
                    6,
                )
        s.box(
            (0, -0.128, sign * z),
            (width + 0.027, 0.134, 0.1),
            m.BLACK,
            0.019,
            step=0.41,
        )
        s.box(
            (0, 0.006, (z - 0.11) * sign),
            (width - 0.06, 0.024, 0.21),
            m.WARN,
            0.011,
            repeat=1.812,
        )
        s.box(
            (sign * (x - 0.13), -0.048, 0),
            (0.235, 0.121, depth - 0.022),
            m.GRATE,
            0.014,
        )
        for k in range(3):
            s.box(
                (sign * (x - 0.003), -0.417, (k - 1) * 2.892),
                (0.264, 0.834, 0.532),
                m.RUBBER,
                0.023,
            )
        m.rail(
            s,
            (sign * (x - 0.174), 0, -z + 0.552),
            (sign * (x - 0.174), 0, z - 0.558),
            pitch=1.62,
        )
        post_z = z - 0.569 if arrival else -z + 0.573
        m.post(s, sign * (x - 0.73), post_z)
        m.post(s, sign * (x - 1.346), post_z, scale=0.76, mat=m.NAVY)
        m.cable(
            s,
            (sign * (x - 0.74), 0.389, post_z),
            (sign * (x - 1.346), 0.249, post_z),
            0.195,
            0.029,
            m.DARK,
            11,
        )
        cleat(s, sign * (x - 2.044), post_z)
        s.box(
            (sign * (x - 0.692), 0.013, 0.027),
            (0.644, 0.026, depth * 0.623),
            m.PLATE,
            0.011,
            repeat=1.186,
        )
        for side in [-1, 1]:
            s.box(
                (sign * (x - 0.906), 0.017, 2.51 * side),
                (0.159, 0.028, 0.159),
                m.BOLT,
                0.008,
            )
        for k in range(14):
            s.box(
                (sign * (x - 0.292), 0.012, (k - 6.5) * 0.415),
                (0.105, 0.031, 0.227),
                m.RIM,
                0.005,
            )
    depart = z if arrival else -z
    paint = m.WARM if arrival else m.YELLOW
    s.box((0, 0.021, depart * 0.921), (3.724, 0.014, 0.067), m.WARM)
    for offset in (-1, 1):
        s.box((offset * 1.901, 0.022, depart * 0.886), (0.073, 0.018, 0.373), m.WARM)
        m.stripes(
            s, (offset * 2.935, 0.025, depart * 0.987), 1.878, 0.162, m.UP, m.BLACK, 9
        )
        s.box((offset * 1.827, 0.009, 0.086), (0.055, 0.018, depth * 0.72), paint)
    tether(s, (x - 1.361, 0.018, depart * 0.701))
    for j in range(2):
        with s.frame((1.862 if j else -2.552, 0.021, 1.662 if j else -1.402)):
            s.box((0, 0, 0), (0.951, 0.042, 0.921), m.RIM, 0.016)
            s.box((0, 0.026, 0), (0.801, 0.016, 0.79), m.GRATE, 0.006)
            for k in [-1, 1]:
                s.rod(
                    (k * 0.389, 0.02, 0.39), (k * 0.389, 0.047, 0.39), 0.039, m.BOLT, 6
                )


def beam_light(s, x, z, rotation=AXIS):
    with s.frame((x, 0, z), rotation):
        s.box((0, 0.074, 0), (0.592, 0.148, 0.534), m.RIM, 0.026)
        s.rod((0, 0.128, 0), (0, 4.764, 0), 0.083, m.NAVY, 12)
        s.rod((0, 0.144, 0), (0, 0.715, 0), 0.143, m.WARN, 14)
        s.rod((0, 0.68, 0), (0, 0.79, 0), 0.153, m.RIM, 14)
        for h in [1.426, 2.856, 4.472]:
            s.rod((0, h, 0), (0, h + 0.064, 0), 0.099, m.SALT, 11)
        for side in [-1, 1]:
            s.box((0, 4.754, 0), (0.184, 0.122, 1.227), m.NAVY, 0.012)
            with s.frame((0, 4.713, 0.411 * side), rot(z=0.441)):
                s.box((0, 0, 0), (0.413, 0.165, 0.378), m.NAVY, 0.038, 2)
                s.box((0, -0.093, 0), (0.348, 0.054, 0.317), m.STEADY, 0.008)
        s.box((0, 1.312, 0), (0.248, 0.361, 0.267), m.EDGE, 0.026)
        s.rod((0.071, 1.412, 0.144), (0.071, 1.412, 0.169), 0.027, m.HOT, 10)


def arrow(s, point, color=m.WARM, scale=1.0):
    with s.frame(point):
        for a in (-1, 1):
            s.box(
                (a * 0.266 * scale, 0, 0),
                (0.74 * scale, 0.008, 0.185 * scale),
                color,
                rotation=rot(y=-a * 0.595),
            )


def launch():
    s = Studio("Launch")
    landing(s)
    # A painted route and a broad landing line remain readable without the HUD.
    m.label(s, "01", (0, 0.022, -1.149), 1.452, 1.486, m.CHALK, m.UP, 156)
    m.label(s, "BOARD", (0, 0.023, 0.219), 2.132, 0.718, m.CHALK, m.UP, 119)
    for i in range(2):
        arrow(s, (0, 0.027, -2.467 - i * 0.467), m.YELLOW, 1.081)
    m.label(s, "FARWATER", (0, 0.019, 2.881), 3.807, 0.732, m.CHALK, m.UP, 97)
    m.label(
        s,
        "SERVICE PIER",
        (-2.188, 0.02, 1.043),
        2.126,
        0.39,
        m.SIGNAL,
        m.UP @ rot(z=-H),
        72,
    )
    for j in (-1, 1):
        m.rail(s, (j * 4.412, 0, 3.912), (j * 2.163, 0, 3.912), top=0.944)
    for j in range(2):
        box_load(
            s,
            (-3.537, 0, 0.057 + 1.874 * j),
            (1.436, 0.964, 1.577),
            m.JADE if j else m.LACQUER,
        )
    box_load(s, (-3.487, 0.993, 0.141), (1.08, 0.721, 1.375), m.WASH, rot(y=0.018))
    box_load(s, (-3.287, 0.997, 1.893), (0.952, 0.746, 0.924), m.TEAL, rot(y=-0.109))
    beam_light(s, -4.067, -1.677)
    beam_light(s, 4.136, 1.481, m.BACK)
    for i in [-1, 1]:
        s.rod(
            (3.887 + i * 0.436, 0.015, -1.885),
            (3.887 + i * 0.436, 2.074, -1.885),
            0.052,
            m.NAVY,
            10,
        )
    s.box((3.887, 1.474, -1.87), (1.204, 1.219, 0.095), m.YELLOW, 0.031)
    s.box((3.887, 1.473, -1.817), (1.095, 1.115, 0.019), m.NAVY, 0.005)
    m.label(s, "01", (3.887, 1.59, -1.803), 0.686, 0.692, m.SIGNAL, size=128)
    m.label(s, "TENDER", (3.887, 1.126, -1.803), 0.931, 0.231, m.CHALK, size=78)
    m.safety_ring(s, (4.198, 0.713, -0.393), m.LEFT, r=0.351)
    return s


def signal_tower(s):
    with s.frame((0.494, 0, -1.49)):
        s.rod((0, 0.01, 0), (0, 0.41, 0), 1.728, m.CONCRETE, 30, 0.072)
        s.rod((0, 0.413, 0), (0, 0.588, 0), 1.58, m.RIM, 30, 0.044)
        s.rings(
            [
                (0.483, 1.433, 1.433),
                (1.328, 1.39, 1.39),
                (2.431, 1.279, 1.279),
                (3.491, 1.18, 1.18),
                (4.586, 1.105, 1.105),
                (5.503, 1.018, 1.018),
            ],
            m.SALT,
            36,
            bands={0: m.NAVY, 1: m.SALT, 2: m.RED, 3: m.SALT, 4: m.RED},
        )
        for y, r in [
            (1.33, 1.396),
            (2.436, 1.281),
            (3.495, 1.189),
            (4.58, 1.113),
            (5.368, 1.077),
        ]:
            s.loop((0, y, 0), r, 0.033, Y, m.EDGE, 42, 6)
        for a in (0, H, -H, pi):
            with s.frame(rotation=rot(y=a)):
                s.box((0, 4.014, 1.123), (0.513, 0.698, 0.173), m.RIM, 0.078, 2)
                s.box((0, 4.026, 1.208), (0.433, 0.586, 0.061), m.DARK, 0.024)
                s.box((0, 4.018, 1.233), (0.344, 0.491, 0.032), m.GLASS, 0.011)
                s.box((0, 4.034, 1.258), (0.384, 0.041, 0.032), m.RIM, 0.011)
                s.box((0, 4.034, 1.26), (0.039, 0.52, 0.033), m.RIM, 0.011)
                s.box((0, 2.899, 1.214), (1.096, 0.724, 0.171), m.RED, 0.028, 2)
                m.label(s, "03", (0, 2.934, 1.303), 0.683, 0.588, m.CHALK, size=146)
                s.box((0, 1.794, 1.38), (1.257, 0.338, 0.095), m.NAVY, 0.027)
                m.label(s, "BEACON", (0, 1.795, 1.434), 1.02, 0.249)
                for side in [-1, 1]:
                    s.rod(
                        (side * 0.16, 5.122, 0.946),
                        (side * 0.16, 5.512, 1.594),
                        0.057,
                        m.RIM,
                        8,
                    )
        s.rod((0, 5.501, 0), (0, 5.707, 0), 1.799, m.BLACK, 30, 0.033)
        s.rod((0, 5.697, 0), (0, 5.742, 0), 1.809, m.WARM, 30)
        s.loop((0, 6.471, 0), 1.707, 0.04, Y, m.SALT, 48, 7)
        s.loop((0, 6.063, 0), 1.707, 0.024, Y, m.SALT, 48, 7)
        for a in angles(18)[:-1]:
            with s.frame(rotation=rot(y=a)):
                s.rod((0, 5.727, 1.718), (0, 6.462, 1.718), 0.032, m.WARM, 7)
        s.rod((0, 5.703, 0), (0, 6.301, 0), 0.886, m.RED, 24, 0.041)
        s.rod((0, 6.277, 0), (0, 6.386, 0), 1.036, m.RIM, 24)
        s.rod((0, 6.331, 0), (0, 7.412, 0), 0.917, m.GLASS, 24)
        for a in angles(8)[:-1]:
            with s.frame(rotation=rot(y=a)):
                s.box((0, 6.88, 0.921), (0.061, 1.128, 0.093), m.NAVY, 0.012)
                s.box((0, 6.895, 0.937), (0.065, 0.054, 0.055), m.YELLOW, 0.009)
        s.loop((0, 6.779, 0), 0.94, 0.023, Y, m.RIM, 39, 7)
        s.rod((0, 7.407, 0), (0, 7.526, 0), 1.186, m.EDGE, 24)
        s.rings(
            [
                (7.522, 1.18, 1.18),
                (7.663, 1.099, 1.099),
                (7.953, 0.521, 0.521),
                (8.112, 0.106, 0.106),
            ],
            m.RED,
            24,
        )
        s.rod((0, 8.076, 0), (0, 8.774, 0), 0.051, m.NAVY, 12)
        s.rod((0, 8.666, 0), (0, 8.834, 0), 0.089, m.HOT, 12)
        with s.frame((-1.562, 0, 0)):
            for z in (-0.306, 0.306):
                s.rod((0, 0, z), (0, 6.322, z), 0.044, m.STEEL, 10)
                for k in range(6):
                    s.rod(
                        (0, 0.655 + k * 0.885, z),
                        (0.556, 0.655 + k * 0.885, z),
                        0.037,
                        m.RIM,
                        7,
                    )
            for i in range(20):
                s.rod(
                    (0, 0.24 + 0.286 * i, -0.327),
                    (0, 0.24 + 0.286 * i, 0.327),
                    0.029,
                    m.WARM,
                    8,
                )


def light_pier():
    s = Studio("Beacon")
    landing(s, True)
    signal_tower(s)
    for j in [-1, 1]:
        m.rail(s, (0.306 * j, 0, -3.407), (3.99 * j, 0, -3.407), mat=m.WARM)
        beam_light(s, 3.86 * j, 1.034, m.BACK if j == 1 else AXIS)
    box_load(s, (-3.061, 0, -2.096), (1.18, 0.99, 1.732), m.RED)
    box_load(s, (-3.103, 1.032, -2.338), (0.864, 0.738, 0.885), m.JADE)
    box_load(s, (3.279, 0, -2.196), (1.12, 0.957, 1.324), m.TEAL)
    cabinet(s, (0.504, 0, 0.879), word="IGNITE", color=m.RED)
    m.label(s, "03", (0.473, 0.027, 2.096), 1.329, 0.917, m.CHALK, m.UP, 143)
    m.stripes(s, (-1.388, 0.021, 1.642), 1.043, 0.217, axis=m.UP)
    m.stripes(s, (2.371, 0.021, 1.642), 1.043, 0.217, axis=m.UP)
    return s
