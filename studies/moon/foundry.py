"""The original set. Dimensional pieces used more than once across the bench."""

import numpy as np
from bench import (
    AXIS,
    H,
    T,
    X,
    Y,
    Z,
    Bench,
    norm,
    orient,
    spin,
    rot,
    style,
    tint,
    ring,
    bezier,
    GOLD,
    BRASS,
    BRONZE,
    STEEL,
    CARBON,
    BLACK,
    BLUE,
    WORN,
    NIGHT,
    JADER,
    RUBY,
    IVORY,
    PEARL,
    PAPER,
    FIRE,
    OPAL,
    WALNUT,
    LEATHER,
    LIGHT,
    SHADE,
    CRYSTAL,
    DIAL,
)
from casework import SHELL

TOP = style("47271f", 20, 0.514)
EBONY = style("28181a", 5, 0.37)
WENGE = style("5c3026", 5, 0.46)
SANDAL = style("9b5942", 5, 0.42)
BURGUNDY = style("5f2027", 6, 0.59)
INK = style("121822", 2, 0.32)
CANVAS = style("142437", 6, 0.54)
NAVY = style("092639", 9, 0.348)
VERMILION = style("b2291b", 2, 0.33)
CLOTH = style("952728", 6, 0.63)
AQUA = style("6bb1b5", 2, 0.28)
DULL = style("bd8147", 1, 0.41)
PUNCH = style("3a261e", 1, 0.526)
LIMESTONE = style("c2ae89", 0, 0.48)
VELLUM = style("d9ba82", 7, 0.66)
TOOL = style("52555d", 1, 0.35)
WICK = style("ffc066", 10, 0.4)
DAWN = style("ffe7c7", 4, 0.4)


def quad(p, first, second, n):
    t = np.linspace(0.0, 1.0, n)[:, None]
    return (1 - t) ** 2 * p + 2 * t * (1 - t) * first + t**2 * second


def compass(n, phase=0):
    return np.arange(n) * T / n + phase


def shift(points, d):
    return [np.asarray(p) + d for p in points]


class Forge(Bench):
    def __init__(self, key="Face", quality=0):
        super().__init__(key, quality)
        self.rand = np.random.default_rng(4611)

    def solid(self, w, d, y, h, mat, r=0.023, x=0, z=0, step=None, repeat=12, segments=1, sides=None):
        self.box(
            [x, y + h * 0.5, z],
            [w, h, d],
            mat,
            r,
            segments=segments,
            step=step,
            repeat=repeat,
            offset=self.rand.uniform(0, 1, 2),
            sides=sides,
        )

    def border(self, w, d, y, width, thick, mat, r=0):
        for side in (1, -1):
            self.solid(w, width, y, thick, mat, r, z=side * (d - width) * 0.5)
            self.solid(width, d - 2 * width, y, thick, mat, r, x=side * (w - width) * 0.5)

    def pin(self, p, height, r, mat=BRONZE, rim=GOLD, n=16):
        self.disc(p + Y * (height * 0.5), r * 0.66, height, mat, n, b=r * 0.07)
        for f in (0.08, 0.92):
            self.disc(p + Y * (height * f), r, 0.14 * height, rim, n, b=0.017)

    def jewel(self, at, r, mat, axis=Y, ref=X, n=14):
        with self.frame(at, orient(axis, ref)):
            self.washer([0, 0, 0], r, r * 0.74, 0.38 * r, BRASS, n, b=0.08 * r)
            self.oval([0, 0.153 * r, 0], [0.77 * r, 0.31 * r, 0.77 * r], mat, n, 5)

    def gem(self, p, r, h, mat=RUBY):
        self.oval(p + Y * (h * 0.48), [r, h * 0.55, r], mat, 8, 4)
        self.disc(p + Y * h * 0.15, r * 1.12, h * 0.34, BRASS, 10)

    def face(self, pos, r, tone="152731", key=21, n=48):
        """Flat enamel inlay with its own polar map. The case and hands are separate."""
        u = compass(n)
        ring = np.stack((np.sin(u), np.zeros(n), -np.cos(u)), -1)
        ids = np.arange(n, dtype="i")
        tri = np.stack([np.zeros(n, dtype="i"), 1 + (ids + 1) % n, 1 + ids], 1)
        points = np.concatenate([np.zeros((1, 3)), ring])
        # Viewed from +Y, the indices must advance counterclockwise on the dial.
        self.surface(
            np.asarray(pos) + r * points,
            Y,
            tri,
            style(tone, key, 0.34),
            uv=points[:, [0, 2]] * 0.5 + 0.5,
        )

    def pointer(self, c, r, theta, width, metal=BRASS):
        with self.frame(c, rot(y=-theta)):
            self.box([0, 0, -0.306 * r], [width, 0.028, r * 0.84], metal, 0.009)
            self.oval([0, 0.014, -0.604 * r], [width * 1.8, 0.024, r * 0.149], metal, 10, 4)
            self.rod(-Z * (r * 0.651), -Z * r * 0.92, width * 0.32, metal, 6)
            self.disc([0, 0.018, 0], width * 1.4, 0.041, GOLD, 12)

    def fob(self, p, r, h):
        """Pocket chronometer with a slotted crown, two hands and a seconds dial."""
        with self.frame(p):
            self.disc(Y * h * 0.4, r, h * 0.78, DULL, 60, b=h * 0.184)
            self.washer(Y * h * 0.89, r * 0.974, r * 0.8, h * 0.29, BRASS, 64, b=h * 0.063)
            self.loop(Y * h * 1.014, 0.913 * r, 0.024 * r, Y, LIGHT, 60, 6)
            self.loop(Y * h * 1.031, 0.866 * r, 0.017 * r, Y, BRONZE, 56, 6)
            self.face(Y * h * 0.808, r * 0.815, "152635")
            self.face(Y * h * 0.814 + 0.293 * r * Z, r * 0.175, "e2bb88", 22, 24)
            self.pointer(Y * h * 0.819 + 0.293 * r * Z, r * 0.174, 1.3, 0.009 * r, BLUE)
            self.pointer(Y * h * 0.881, 0.631 * r, -0.97, 0.047 * r, GOLD)
            self.pointer(Y * h * 0.935, 0.765 * r, 1.04, 0.021 * r, LIGHT)
            self.gem(Y * h * 0.942, 0.06 * r, 0.087 * r, BLUE)
            self.rod(
                -Z * (r * 0.96) + Y * h * 0.51,
                -Z * (r * 1.26) + Y * h * 0.51,
                0.107 * r,
                BRASS,
                16,
                0.026 * r,
            )
            self.loop(-Z * (1.33 * r) + Y * h * 0.49, 0.207 * r, 0.037 * r, Y, BRASS, 20, 7)
            for j in range(5):
                self.disc(
                    -Z * (r * (1.08 + j * 0.029)) + Y * h * 0.52, 0.138 * r, 0.016 * r, GOLD, 16, -Z
                )
            for u in compass(12):
                self.rivet(ring(u, r * 0.949, h * 1.022), 0.022 * r, LIGHT, n=7)

    def stud(self, p, r, color=LIGHT):
        self.rivet(p, r, color, n=8)
        self.disc(p, r * 1.26, r * 0.19, BRONZE, 10)

    def knurl(self, p, r, h, mat, count=36, axis=Y):
        with self.frame(p, orient(axis)):
            self.disc(Y * 0, r, h, mat, count * 2, b=h * 0.15)
            for angle in compass(count):
                self.disc(ring(angle, r), r / count * 0.94, h * 0.83, LIGHT, 5)

    def scroll(self, center, r, offset=0, petals=5):
        """A flower cut one petal at a time, no image traced onto the lid."""
        with self.frame(center, rot(y=offset)):
            for i, a in enumerate(compass(petals)):
                with self.frame([0, 0, 0], rot(y=a)):
                    u = np.linspace(0, 1, 9)
                    v = np.stack(
                        [
                            (0.12 + 0.78 * u) * r,
                            np.sin(u * H) * r * 0.058,
                            0.09 * r * np.sin(u * 2 * H),
                        ],
                        -1,
                    )
                    width = np.power(np.sin(np.pi * u), 0.5) * (0.17 + 0.16 * u) * r
                    coords = np.stack([v - Z * width[:, None], v + Z * width[:, None]])
                    self.grid(coords, SHELL[i % len(SHELL)], Y, flip=True)
                    self.tube(v[1:-2] + Y * 0.006, r * 0.013, BRASS, 4, ref=Y)
            self.gem(np.array([0.0, 0.005, 0]), r * 0.157, r * 0.135, GOLD)

    def leaf(self, stem, end, width, mat=PEARL):
        a = np.array(stem)
        d = np.array(end) - a
        tangent = norm(np.cross(d, Y))
        t = np.linspace(0, 1, 10)[:, None]
        k = np.sin(np.pi * t)
        v = a + t * d + (0.22 * tangent + 0.07 * Y) * width * k
        w = tangent * width * (k**0.85)
        self.grid(np.stack([v - w, v + w]), mat, Y, flip=True)
        self.tube(v[1:-1] + Y * 0.006, 0.012, BRASS, 4, ref=Y)
