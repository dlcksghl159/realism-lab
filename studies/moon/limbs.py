"""A support triangle on either diagonal. All lengths are build-space centimetres."""

import numpy as np

from bench import (
    BLACK,
    BLUE,
    BRASS,
    BRONZE,
    CARBON,
    GOLD,
    H,
    JADER,
    LIGHT,
    STEEL,
    WORN,
    Y,
    Z,
    norm,
    orient,
    rot,
)


def leg_plan(wide=True):
    """Side seen while facing -Z, paired from the front. Toe at the ankle's plumb point."""
    plan = [
        # hip XYZ, ankle XZ, lengths, toe yaw
        (0.674, 0.826, -1.038, 1.91, -2.144, 1.116, 1.432, 0.42),
        (0.813, 0.794, 0.018, 2.446, -0.113, 1.122, 1.51, 1.31),
        (0.692, 0.76, 0.942, 1.99, 2.227, 1.21, 1.535, 2.665),
    ]
    if wide:
        plan = [
            new + old[5:]
            for old, new in zip(
                plan,
                [
                    (1.166, 0.814, -1.223, 2.154, -2.428),
                    (1.39, 0.667, 0.0, 2.926, -0.16),
                    (1.465, 0.59, 1.19, 2.465, 2.596),
                ],
            )
        ]
    for i, (x, y, z, u, v, first, second, angle) in enumerate(plan):
        for side in (-1, 1):
            label = ("L" if side < 0 else "R") + str(i + 1)
            yield dict(
                name=label,
                phase=(i + (side + 1) // 2) % 2,
                hip=[side * x, y, z],
                foot=[side * u, 0.118, v],
                lengths=[first, second],
                heading=-angle * side,
            )


def knee_at_rest(leg):
    root, end = np.array(leg["hip"]), np.array(leg["foot"])
    a, b = leg["lengths"]
    d = np.linalg.norm(end - root)
    along = (a * a - b * b + d * d) / (2 * d)
    axis = (end - root) / d
    up = norm(Y - axis[1] * axis)
    return root + along * axis + np.sqrt(a * a - along * along) * up


def pin(s, p, axis, r, side=1):
    d = s.detail
    n = [8, 12, 22][d]
    with s.frame(p, orient(axis * side)):
        s.disc([0, 0, 0], r, r * 1.64, BRONZE, n, b=r * 0.164)
        s.disc(Y * (r * 0.73), r * 0.88, 0.42 * r, GOLD, n, b=r * 0.08)
        if d:
            s.screw(Y * (r * 0.976), r * 0.6, phase=-side * 0.5, n=n)
            s.disc(-Y * (r * 0.8), 0.73 * r, 0.28 * r, BLUE, n, b=0.064 * r)
        else:
            s.rivet(Y * (r * 0.924), r * 0.61, BLUE, n=n)


def armature(s, length, scale, footward, side):
    """Local joint is zero. The axle line is local Z and the next joint is +Y."""
    d = s.detail
    n = [6, 10, 18][d]
    r = scale
    if footward:
        # A flared lacquer gaiter tapering down to a spring steel pin.
        s.rod(Y * (length * 0.55), Y * length, 0.57 * r, STEEL, n)
        s.rod(Y * (length * 0.58), Y * (length * 0.77), 0.76 * r, BLUE, n)
        s.rings(
            [
                (0, 0.89 * r, 0.78 * r),
                (0.17 * length, 1.13 * r, 0.9 * r),
                (0.494 * length, 0.88 * r, 0.724 * r),
                (0.66 * length, 0.724 * r, 0.693 * r),
            ],
            BRASS,
            n,
            power_xz=0.72,
        )
        if d:
            for z in (-1, 1):
                with s.frame(rotation=rot(y=z * H)):
                    a = np.array([0, 0.377 * length, r * 0.806])
                    s.oval(a, [0.068, 0.228 * length, 0.018], BLUE, n, 6, rot(x=-0.068), 0.87)
                    s.oval(
                        a + Z * 0.013, [0.042, 0.141 * length, 0.012], GOLD, n, 4, rot(x=-0.068)
                    )
            for t in (0.63, 0.74, 0.88):
                s.disc(
                    Y * (length * t), r * (0.94 if t < 0.75 else 0.72), 0.054, GOLD, n, b=0.009
                )
        pin(s, Y * length, Z, 0.088, side)
    else:
        s.oval([0, 0, 0], [0.182, 0.183, 0.180], BLUE, n, 8)
        s.rod(Y * 0.13, Y * (length - 0.12), r * 0.73, CARBON, n)
        s.rings(
            [
                (0.181, 0.122, 0.09),
                (0.29, 0.154, 0.117),
                (0.46, 0.154, 0.117),
                (0.71 * length, 0.115, 0.097),
                (0.932 * length, 0.092, 0.076),
            ],
            GOLD,
            n,
            power_xz=0.68,
        )
        if d:
            for z in (-1, 1):
                s.oval(
                    [0, 0.44 * length, z * 0.112],
                    [0.090, 0.212, 0.023],
                    JADER,
                    n,
                    6,
                    exponent=0.68,
                )
            s.disc(Y * 0.262, 0.164, 0.046, BRONZE, n, b=0.007)
            if d >= 2:
                for sign in (-1, 1):
                    s.rod(
                        [sign * 0.12, 0.292, 0.00],
                        [sign * 0.094, 0.81 * length, 0.00],
                        0.032,
                        LIGHT,
                        n,
                        0.01,
                    )
        pin(s, Y * length, Z, 0.15, side)


def sole(s):
    d = s.detail
    k = [7, 12, 20][d]
    # A flat shoe. Keep one vertex at the centre of the pad against the test plane.
    s.disc([0, -0.096, 0], 0.119, 0.044, BLACK, k, b=0.009)
    s.rings(
        [
            (-0.08, 0.13, 0.154, 0, -0.018),
            (-0.056, 0.14, 0.166, 0, -0.021),
            (-0.036, 0.144, 0.157, 0, -0.017),
            (0.008, 0.105, 0.105),
        ],
        GOLD,
        k,
    )
    for sign in (-1, 1):
        s.oval(
            [sign * 0.064, -0.062, -0.138],
            [0.056, 0.048, 0.139],
            BRONZE,
            k,
            4 + 2 * d,
            rot(y=-sign * 0.213, x=-0.089),
            0.77,
        )
    if d:
        s.screw([0, -0.023, -0.133], 0.044, phase=0.773, n=10)


def build_legs(s, wide=True):
    legs = list(leg_plan(wide))
    s.sockets["legs"] = legs
    for leg in legs:
        key = leg["name"]
        root = np.array(leg["hip"])
        end = np.array(leg["foot"])
        knee = knee_at_rest(leg)
        side = -1 if key.startswith("L") else 1
        side_axis = norm(np.cross(end - root, Y))
        for label, start, finish, dist, r, part in (
            ("Femur", root, knee, leg["lengths"][0], 0.135, False),
            ("Shin", knee, end, leg["lengths"][1], 0.117, True),
        ):
            direction = norm(finish - start)
            basis = np.stack((np.cross(direction, side_axis), direction, side_axis), axis=1)
            with s.component(label + key, start, basis):
                armature(s, dist, r, part, side)
        with s.component("Foot" + key, end, rot(y=leg["heading"])):
            sole(s)


def mounts(s):
    """The fixed part of each outrigger anchors the moving hip outside the cover."""
    for leg in leg_plan():
        hip = np.array(leg["hip"])
        out = norm([hip[0], 0, hip[2] * 0.33])
        phase = 1 if hip[0] > 0 else -1
        d = s.detail
        n = [8, 12, 22][d]
        with s.frame(hip, orient(out)):
            s.rod(-Y * 0.636, -Y * 0.073, 0.151, WORN, n, 0.029)
            s.disc(-Y * 0.271, 0.186, 0.257, BRASS, n, b=0.033)
            s.disc(-Y * 0.108, 0.196, 0.081, GOLD, n, b=0.017)
            if d:
                s.loop(-Y * 0.224, 0.185, 0.017, Y, BLUE, n, 6)
                s.loop(-Y * 0.303, 0.185, 0.017, Y, LIGHT, n, 6)
                s.screw(
                    [0.09, -0.268, phase * 0.16],
                    0.055,
                    np.array([0.45, 0, 0.86 * phase]),
                    n=9 + d * 2,
                )
