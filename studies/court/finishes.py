"""Metal, cord, lacquer and cloth for the two masks."""

import numpy as np
from loom import X, Y, Z, ZERO, material, rot, tau, angles, xyz, unit, curve

BRASS = material("d89a45", 0, 0.35, 0.95)
GOLD = material("ffd37d", 0, 0.25, 0.97)
BRONZE = material("9d5827", 0, 0.46, 0.89)
EDGE = material("f9e1ae", 0, 0.27, 0.98)
IRON = material("485262", 0, 0.36, 0.88)
BLUED = material("273141", 0, 0.30, 0.9)
GUN = material("171f27", 0, 0.39, 0.91)
STEEL = material("a7b1b7", 0, 0.28, 0.98)
INLAY = material("60b1a3", 0, 0.26, 0.19)
CARMINE = material("be3221", 0, 0.35, 0.16)
DARK = material("0a0d12", 0, 0.72)
CLOTH = material("f0eddf", 1, 0.71, 0.0)
SHADOW = material("a8a8a5", 1, 0.76)
SILK = material("ffffff", 1, 0.49)
PURE = material("f2eee0", 2, 0.68)
CORD = material("ffeacc", 3, 0.6)
ENAMEL = material("ebebeb", 4, 0.286, 0.275)
FLOSS = material("ededed", 5, 0.79)
HIDE = material("47261c", 6, 0.59)
BLACK = material("1e1819", 6, 0.52)
SHOE = material("362422", 6, 0.49)
BLADE = material("b9ced3", 7, 0.215, 0.96)
EYES = material("fae3a6", 8, 0.23, 0, 0.8)
UNDER = material("1c2732", 9, 0.73)
WARM = material("ecd5aa", 9, 0.74)
LINING = material("1b1821", 9, 0.73)
LACQUER = material("2a2423", 0, 0.282, 0.16)
SILVER = material("c0c5c8", 0, 0.365, 0.95)


def petal(s, center, r, h, base=BRASS, dots=GOLD, n=6, inner=INLAY, div=6, phase=0):
    # A fluted button with a raised well, a bright rim and a cabochon.
    with s.at(center, rot(X, tau / 4)):

        def wave(p, a):
            f = 0.86 + 0.14 * np.cos(n * a + phase)
            p[:, :, 0] *= f
            p[:, :, 2] *= f
            return p

        s.loft(
            [
                (-h * 0.24, r * 0.12),
                (-h * 0.19, r),
                (0.23 * h, r),
                (0.54 * h, 0.9 * r),
                (0.67 * h, 0.43 * r),
                (0.55 * h, 0.08 * r),
            ],
            base,
            n * div,
            fn=wave,
        )
        a = angles(n * div)
        r1 = (0.847 + 0.137 * np.cos(n * a + phase)) * r * 0.87
        s.rope(xyz(np.sin(a) * r1, 0.57 * h, np.cos(a) * r1), r * 0.032, dots, 5, loop=True, guide=Y)
        s.blob((0, h * 0.66, 0), (r * 0.325, h * 0.385, r * 0.325), inner, 12)
        s.rope(
            xyz(np.sin(a) * r * 0.391, 0.71 * h, np.cos(a) * r * 0.391),
            r * 0.044,
            dots,
            5,
            loop=True,
            guide=Y,
        )


def badge(s, center, r, normal=Z, h=None, **options):
    front = unit(np.array(normal, float))
    right = unit(np.cross(Y if abs(front[1]) < 0.92 else Z, front))
    with s.at(center, np.stack([right, np.cross(front, right), front], axis=-1)):
        petal(s, ZERO, r, r * 0.26 if h is None else h, **options)


def braid(s, path, r, mat=CORD, over=BRONZE, n=6, guide=Z, count=2, period=19):
    path = np.asarray(path, float)
    steps = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    length = steps[-1]
    if not s.fine:
        s.rope(path, r, mat, n, guide=guide)
        return
    dist = np.linspace(0, length, int(np.ceil(length / period * n)) + 1)
    pos = np.column_stack([np.interp(dist, steps, p) for p in path.T])
    along = unit(np.gradient(pos, axis=0))
    a = unit(np.cross(along, guide))
    b = np.cross(along, a)
    for i in range(count):
        theta = (dist * (tau / period) + tau * i / count)[:, None]
        line = pos + (a * np.cos(theta) + b * np.sin(theta)) * 0.423 * r
        s.rope(line, 0.61 * r, mat if i == 0 else over, 5, guide=guide)


def tuft(s, p, end, r, mat=FLOSS, count=11, guide=Z, seed=45):
    rng = np.random.default_rng(seed)
    vec = np.array(end) - p
    clump = curve([p, p + vec * 0.25 + X * r * 0.28, p + vec * 0.72 - X * r * 0.33, end], 3)
    f = np.linspace(0, 1, len(clump))
    s.rope(clump, r * (0.45 + 0.68 * np.sin(np.pi * f * 0.812)), mat, 10, guide=guide)
    if s.fine:
        for a in angles(count)[:-1]:
            flow = (
                clump
                + r
                * (X * np.cos(a) + Z * np.sin(a))
                * (0.36 + 0.92 * np.sin(np.pi * f * 0.752))[:, None]
            )
            tail = flow + rng.uniform(-0.88, 0.88, (1, 3)) * r * f[:, None] ** 3
            s.rope(tail, r * 0.229 * (1.1 - 0.86 * f**3), mat, 4, guide=guide)
    s.blob(p, (r * 0.68, r * 0.8, r * 0.68), BRASS, 8)
    s.blob(p + vec * 0.115, (r * 0.885, r * 0.4, r * 0.885), GOLD, 9)
