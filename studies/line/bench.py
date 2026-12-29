"""Portable trestle used for material and contact tests."""

from parts import Shop, SIDES, STEEL, RUST, BLACK, wood, shade, material
import numpy as np


def stand(extra=0):
    length = 200 + 2 * extra
    s = Shop()
    gen = np.random.default_rng(91)
    for side in SIDES:
        z = 8.7 * side
        s.box([0, -0.25, z], [length, 0.5, 0.9], STEEL, 0.14, 5)
        s.box([0, -1.26, z], [length, 1.77, 0.46], RUST, 0.08, 7)
        s.box([0, -2.01, z], [length, 0.42, 2.25], RUST, 0.12, 7)
    for x in range(-96 - extra, 97 + extra, 7):
        s.box(
            [x, -3.31, 0],
            [3.27, 2.25, 31.3],
            shade(wood("674735", 2), gen.uniform(0.79, 1.13)),
            0.168,
            4,
        )
        for z in [-8.7, 8.7]:
            s.box([x, -2.29, z], [2.64, 0.34, 4.84], BLACK, 0.155)
            for d in SIDES:
                s.disk([x, -1.92, z + d * 1.76], [0, 1, 0], 0.476, 0.461, BLACK, 6, 0.061)
                s.rod([x, -1.75, z + d * 1.73], [x, -1.63, z + d * 0.86], 0.199, RUST, 6)
    s.box([0, -6.29, 0], [length + 1, 4.14, 38], material("887662", 7, 0.8), 1, 6)
    s.box([0, -12.03, 0], [length + 1, 7.8, 56], wood("684324"), 1.57, 8)
    for z in SIDES:
        s.box([0, -10.11, 27.88 * z], [length - 3, 0.78, 0.46], wood("ac7544"), 0.225)
    for x in range(-6, 7):
        s.box(
            [0, -20, 64 * x],
            [1021, 8.16, 63.68],
            shade(wood("825435", 0, 0.38), gen.uniform(0.89, 1.05)),
            0.91,
            65,
        )
    return s


if __name__ == "__main__":
    stand().write("stand", 40, pitch=59)
