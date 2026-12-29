"""Trackwork patterns. All centre and side samples come from the game code."""

import json
import subprocess
from functools import lru_cache

import numpy as np
from parts import (
    HERE,
    Shop,
    X,
    Y,
    Z,
    ZERO,
    SIDES,
    STEEL,
    BRASS,
    BRONZE,
    OXIDE,
    GUM,
    NICKEL,
    OIL,
    LEAD,
    INK,
    BLACK,
    RUST,
    CAST,
    WARM,
    rot,
    xyz,
    paint,
    wood,
    shade,
    alloy,
)

WEB = alloy("804e32", 0.60, 0.321)
TIE = wood("704d39", 2, 0.773)
WING = alloy("575047", 0.512, 0.612)
TOP = alloy("abb0a8", 0.305, 0.824, 0.58)
YELLOW = paint("e3a333", 0.42)
BRIDGE = -355
SPAN = 114


@lru_cache(maxsize=1)
def plan():
    return json.loads(subprocess.check_output(["node", str(HERE / "plot.mjs")]))


def section(s, positions, blade=False):
    p = np.asarray(positions, float)
    x, z, a = p.T[:, :, None]
    near = np.arange(len(p))[:, None]
    width = np.minimum(1.0, 0.21 + near * 0.213) if blade else np.ones_like(near)
    lower = -0.023 if blade else 0.0

    def points(coords):
        axis, b = np.asarray(coords, float).T
        d = axis * width
        return xyz(x - np.sin(a) * d, b + lower, z + np.cos(a) * d)

    if s.fine:
        # The top is 0.9 mm including the corner break. Each hard change of
        # slope gets its own strip so a highlight cannot travel down the web.
        s.grid(points([(-0.45, -0.073), (-0.384, 0), (0.384, 0), (0.45, -0.073)]), TOP)
    else:
        s.grid(points([(-0.45, 0), (0.45, 0)]), TOP)
    for d in SIDES:

        def patch(coords, mat, d=d):
            s.grid(points([(o * d, y) for o, y in coords]), mat, flip=d < 0)

        patch(
            [(0.45, -0.073 if s.fine else 0), (0.45, -0.397), (0.213, -0.585)],
            WING if blade else WEB,
        )
        foot = 0.493 if blade else 1.032
        patch([(0.213, -0.585), (0.17, -1.639), (0.264, -1.86)], WING if blade else RUST)
        patch([(0.264, -1.86), (foot, -2.007), (foot, -2.224)], BLACK if blade else WEB)
    if s.fine:
        # Only cut end faces that can be seen. The underside meets sleepers.
        profile = [
            (-0.45, -0.072),
            (-0.384, 0),
            (0.384, 0),
            (0.45, -0.072),
            (0.45, -0.397),
            (0.213, -0.591),
            (0.17, -1.64),
            (0.264, -1.861),
            (0.507, -2.013),
            (0.474, -2.212),
            (-0.474, -2.212),
            (-0.507, -2.013),
            (-0.264, -1.861),
            (-0.17, -1.64),
            (-0.213, -0.591),
            (-0.45, -0.397),
            (-0.45, -0.072),
        ]
        for i in [0, -1]:
            rim = points(profile)[i]
            pole = np.broadcast_to(np.mean(rim, axis=0), rim.shape)
            n = np.array([np.cos(a[i, 0]), 0, np.sin(a[i, 0])])
            s.grid([pole, rim], CAST, normal=np.broadcast_to(-n, (2, len(rim), 3)), flip=i == -1)


def rails(fine):
    s = Shop(fine)
    for line in plan()["lines"]:
        if "key" not in line:
            section(s, line["p"])
    return s


def moving(fine):
    s = Shop(fine)
    for line in plan()["lines"]:
        if "key" not in line:
            continue
        key = line["key"]
        x, z = line["pivot"]
        pivot = np.array([x, 0, z])
        s.mark(key, pivot)
        with s.at(-pivot):
            section(s, line["p"], key.startswith(("curved", "straight")))
        if key.startswith("frog"):
            s.disk([0, -2.46, 0], Y, 7.57, 0.53, WING, 42, 0.15)
            for d in SIDES:
                s.rod([-6.36, -1.88, d * 2.478], [6.36, -1.88, d * 2.478], 0.316, BRONZE, 7)
                for i in [-4.91, 4.91]:
                    s.fix([i, -2.17, d * 3.64], Y, 0.436, STEEL)
        else:
            s.disk([0, -2.24, 0], Y, 0.637, 0.42, STEEL, 10)
    for item in plan()["switches"]:
        x = item["start"] + 12.26
        i = item["i"]
        d = item["sign"]
        s.mark("bar" + str(i), [x, -1.899, d * 9.6])
        s.box(ZERO, [1.377, 0.427, 40.11], CAST, 0.097)
        for v in SIDES:
            s.disk([0, 0.24, v * 8.63 - d * 9.6], Y, 0.566, 0.331, NICKEL, 8)
        s.mark("lever" + str(i), [x, 1.924, d * 31.722])
        s.disk([0, 0, 0], Z, 1.63, 4.18, BRONZE, 14, 0.211)
        s.strut([0, 0, 0], [0, 11.1, 0], [0.761, 0.98], BLACK, 0.174, X)
        s.disk([0, 7.673, 0], Z, 2.346, 2.006, YELLOW, 16, 0.251)
        s.disk([0, 7.673, 0], Z, 1.343, 2.133, INK, 14, 0.173)
        s.disk([0, 11.37, 0], Y, 0.863, 2.232, OXIDE, 10, 0.253)
    return s


def spiked(s):
    # Reusable clip. Parent origin is the rail centre at the sleeper.
    s.box([0, -2.222, 0], [2.72, 0.338, 4.236], CAST, 0.103)
    for d in SIDES:
        if s.fine:
            s.disk([0, -1.957, d * 1.716], Y, 0.432, 0.433, BLACK, 6)
            s.rod([0, -1.741, d * 1.676], [0, -1.709, d * 0.916], 0.189, WEB, 6)
        else:
            s.dome([0, -2.17, d * 1.587], Y, 0.531, CAST, 5, 0.761)


def chair(s, x, z, a, d):
    with s.at([x, 0, z], rot(Y, -a)):
        s.box([0, -2.347, 0], [2.631, 0.471, d + 0.69], CAST, 0.118)
        for v in SIDES:
            s.dome([0, -2.089, v * d * 0.5], Y, 0.438, STEEL, 6)


def fixtures(s):
    for item in plan()["switches"]:
        d = item["sign"]
        x = item["start"] + 12.26
        z = d * 31.722
        s.disk([item["x"], -2.991, item["z"]], Y, 8.056, 0.543, BLACK, 40, 0.156)
        for i in [-1, 1]:
            s.box([item["x"] + 8.91 * i, -2.432, item["z"]], [1.382, 0.431, 8.064], OIL, 0.091)
        s.box([x, -2.871, z], [15.36, 3.741, 9.11], GUM, 0.514)
        s.box([x, -0.856, z], [10.87, 0.435, 6.77], BLACK, 0.094)
        for v in SIDES:
            s.box([x, 0.619, z + v * 2.69], [3.49, 3.17, 0.716], LEAD, 0.104)
            s.disk([x, 1.943, z + v * 2.69], Z, 1.76, 0.778, BLACK, 13, 0.124)
            s.fix([x, 1.921, z + v * 3.123], v * Z, 0.713, BRASS)
            for b in SIDES:
                s.fix([x + v * 4.674, -0.571, z + b * 2.481], Y, 0.381, BRONZE)
        # Narrow guides beyond the diamond and on the opposite stock rail.
        for t in [-1, 1]:
            s.rod(
                [item["x"] + t * 4, -0.987, -d * 6.106],
                [item["x"] + t * 18, -0.987, -d * 6.106],
                0.44,
                WING,
                6,
            )
            s.rod(
                [item["x"] + t * 17.71, -0.987, -d * 6.106],
                [item["x"] + t * 22, -0.987, -d * 4.876],
                0.44,
                WING,
                6,
            )
    for x, z, d in plan()["stops"]:
        with s.at([x, 0, z], np.diag([d, 1, 1])):
            for v in SIDES:
                s.strut(
                    [-11.92, 0, v * 7.33], [-9, 12.06, v * 7.33], [1.137, 1.534], BLACK, 0.163, Z
                )
                s.strut([1.13, 0, v * 7.33], [-9, 11.997, v * 7.33], [1.186, 1.666], RUST, 0.161, Z)
                s.box([-5.67, 0.37, v * 7.33], [15.14, 0.825, 1.393], CAST, 0.18)
                s.fix([-9, 10.57, v * 8.12], v * Z, 0.823, BRONZE)
                s.box([-10.22, 10.76, v * 7.33], [1.68, 4.37, 1.41], BLACK, 0.23)
            s.box([-10.97, 11.85, 0], [1.738, 4.941, 27.14], OXIDE, 0.297, 3)
            for v in SIDES:
                s.box([-11.9, 11.85, v * 6.83], [0.326, 4.426, 3.98], WARM, 0.249)
                s.fix([-12.18, 11.85, v * 6.83], -X, 0.587, BLACK)
                s.disk([-12.46, 11.85, v * 10.3], X, 2.293, 1.38, BLACK, 14, 0.158)


def trackbed(fine):
    s = Shop(fine)
    gen = np.random.default_rng(840)
    railclips = plan()["clips"]
    simple = Shop(fine)
    spiked(simple)
    s.repeat(
        simple,
        [(x, 0, z) for x, z, a in railclips],
        [rot(Y, -a) for x, z, a in railclips],
        gen.uniform(0.864, 1.136, len(railclips)),
    )
    ties = plan()["ties"]
    for x, z, a, d in ties:
        tint = gen.uniform(0.737, 1.146)
        bridge = abs(x - BRIDGE) < SPAN * 0.5
        c = shade(wood("52372b", 2) if bridge else TIE, tint)
        with s.at([x, 0, z], rot(Y, -a + gen.uniform(-0.011, 0.011))):
            w = gen.uniform(3.076, 3.458)
            h = 2.371 if not bridge else 3.685
            s.box(
                [0, -2.153 - h * 0.5, 0],
                [w, h, d + gen.uniform(-0.711, 0.717)],
                c,
                0.204 if fine else 0.11,
                7,
            )
            if fine:
                k = gen.choice([-1, 1])
                s.dome(
                    [gen.uniform(-0.336, 0.336), -2.133, k * (d * 0.5 - 1.284)], Y, 0.279, BLACK, 6
                )
    for item in plan()["switches"]:
        for i in range(18):
            x = item["start"] + 5.497 + i * 6.968
            chair(s, x, item["sign"] * 3.2, 0, 28.94)
    fixtures(s)
    return s
