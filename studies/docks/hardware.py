"""A metre-scale family of modular coast hardware, labels and coatings."""

from io import BytesIO
from math import pi
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

from kit import ROOT, ART, AXIS, X, Y, Z, H, rot, angles, style, norm

STEEL = style("a8b2b3", 1, 0.36)
SALT = style("c8ccc0", 0, 0.48)
BLACK = style("1c272f", 0, 0.47)
RIM = style("566368", 1, 0.47)
BOLT = style("818988", 1, 0.42)
NAVY = style("233b45", 0, 0.45)
DARK = style("172129", 2, 0.67)
RUBBER = style("242a31", 2, 0.77)
WOOD = style("ffe5c8", 12, 0.63)
ROCK = style("d6dfde", 9, 0.82)
MOSS = style("a6c7a8", 8, 0.89)
CONCRETE = style("e6d4be", 13, 0.84)
PLATE = style("a9b3b1", 10, 0.47)
GRATE = style("b3bcad", 16, 0.46)
STEADY = style("fee58c", 5, 0.24)
HOT = style("ff6428", 5, 0.25)
GO = style("42ffc4", 5, 0.3)
RED = style("dc3923", 0, 0.32)
RUST = style("cb5128", 11, 0.68)
YELLOW = style("ffb327", 0, 0.41)
WARN = style("ffb429", 11, 0.54)
WASH = style("cc6638", 14, 0.58)
LACQUER = style("ceeee3", 15, 0.56)
TEAL = style("147578", 0, 0.37)
JADE = style("23676b", 15, 0.47)
GLASS = style("244657", 4, 0.116)
WARM = style("f1e9cd", 0, 0.61)

INK = "13242a"
CHALK = "fff6df"
SIGNAL = "ffc440"
UP = rot(x=-H)
LEFT = rot(y=-H)
RIGHT = rot(y=H)
BACK = rot(y=pi)


class Lettering:
    """Rasterise only required Barlow Condensed words with a guard around each."""

    def __init__(self):
        self.sheet = Image.new("L", (2048, 2048))
        self.draw = ImageDraw.Draw(self.sheet)
        face = TTFont(ROOT / "docs/fonts/barlow.woff2")
        face.flavor = None
        self.raw = BytesIO()
        face.save(self.raw)
        self.boxes = {}
        self.x = self.y = self.h = 0

    def rect(self, word, size=100):
        if (word, size) in self.boxes:
            return self.boxes[word, size]
        font = ImageFont.truetype(BytesIO(self.raw.getvalue()), size)
        a, b, c, d = self.draw.textbbox((0, 0), word, font=font)
        w, h = c - a + 10, d - b + 10
        if self.x + w + 22 > 2048:
            self.x = 0
            self.y += self.h + 15
            self.h = 0
        x, y = self.x + 8, self.y + 8
        assert y + h < 2040 and x + w < 2040, (word, x, y)
        self.draw.text((x + 5 - a, y + 5 - b), word, fill=255, font=font)
        self.x += w + 17
        self.h = max(self.h, h)
        coord = np.array([[x, y + h], [x + w, y + h], [x, y], [x + w, y]]) / 2048.0
        self.boxes[word, size] = coord
        return coord

    def save(self):
        self.sheet.save(ART / "type.png", optimize=True)
        print("Deck markings", len(self.boxes), "height", self.y + self.h)


TYPE = Lettering()


def label(s, word, at, width, height, color=CHALK, axis=AXIS, size=100):
    with s.frame(at, axis):
        vertices = (
            np.array([[-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0]])
            * np.array([width, height, 1])
            * 0.5
        )
        s.surface(
            vertices,
            Z,
            [[0, 1, 2], [2, 1, 3]],
            style(color, 7, 0.61),
            TYPE.rect(word, size),
        )


def stripes(s, at, width, height, axis=AXIS, mat=YELLOW, count=5):
    with s.frame(at, axis):
        for i in range(count):
            span = width / count
            s.box(
                ((i - (count - 1) * 0.5) * span, 0, 0),
                (span * 0.48, height, 0.004),
                mat,
                rotation=rot(z=-0.48),
            )


def rail(s, a, b, top=1.07, mat=YELLOW, levels=(0.52, 1.0), pitch=1.74):
    a, b = np.asarray(a), np.asarray(b)
    span = np.linalg.norm(b - a)
    count = max(1, round(span / pitch))
    for p in np.linspace(a, b, count + 1):
        s.box(p + Y * 0.03, (0.125, 0.06, 0.125), RIM, 0.009)
        s.rod(p + Y * 0.034, p + Y * top, 0.034, mat, 9)
        s.rod(p + Y * 0.052, p + Y * 0.145, 0.044, NAVY, 9)
        s.rod(p + Y * 0.235, p + Y * 0.301, 0.035, BLACK, 9)
    for h in levels:
        s.rod(a + Y * h * top, b + Y * h * top, 0.032 if h == 1 else 0.022, mat, 10)


def post(s, x, z, base=0, scale=1.0, mat=YELLOW):
    with s.frame((x, base, z)):
        k = scale
        s.box((0, 0.05 * k, 0), (0.43 * k, 0.1 * k, 0.43 * k), BLACK, 0.022 * k)
        s.rod((0, 0.07 * k, 0), (0, 0.555 * k, 0), 0.116 * k, mat, 15, 0.018 * k)
        s.rod((0, 0.47 * k, 0), (0, 0.572 * k, 0), 0.162 * k, mat, 18, 0.022 * k)
        s.rod((0, 0.256 * k, 0), (0, 0.321 * k, 0), 0.118 * k, BLACK, 16)
        for a in [-1, 1]:
            for b in [-1, 1]:
                s.rod(
                    (a * 0.156 * k, 0.094 * k, b * 0.156 * k),
                    (a * 0.156 * k, 0.13 * k, b * 0.156 * k),
                    0.027 * k,
                    BOLT,
                    6,
                )


def safety_ring(s, at, axis=AXIS, r=0.34):
    with s.frame(at, axis):
        s.loop((0, 0, 0), r * 0.8, r * 0.206, Z, RED, 36, 12)
        s.loop((0, 0, 0), r * 1.085, r * 0.036, Z, SALT, 36, 6)
        for a in range(4):
            with s.frame(rotation=rot(z=(a + 0.5) * H)):
                s.rod(
                    (r * 0.786, -0.164 * r, 0),
                    (r * 0.786, 0.164 * r, 0),
                    r * 0.221,
                    WARM,
                    13,
                )
                s.rod(
                    (r * 0.997, -0.06 * r, 0),
                    (r * 0.997, 0.06 * r, 0),
                    r * 0.093,
                    SALT,
                    7,
                )


def tire(s, at, axis=AXIS, r=0.43):
    with s.frame(at, axis):
        s.loop((0, 0, 0), r * 0.756, r * 0.24, Z, RUBBER, 22, 8)
        s.loop((0, 0, r * 0.059), r * 0.972, r * 0.029, Z, DARK, 21, 5)
        s.loop((0, 0, -r * 0.071), r * 0.968, r * 0.031, Z, DARK, 21, 5)
        for j in [-1, 1]:
            s.tube(
                np.array(
                    [
                        [0, 0.56, -0.18],
                        [0, 0.28, 0.045],
                        [0, 0.141, 0.05],
                        [0, 0.142, -0.14],
                    ]
                )
                * r
                * 2
                + X * (j * 0.095 * r),
                r * 0.043,
                BLACK,
                6,
            )


def cable(s, a, b, sag, radius=0.03, mat=DARK, count=18):
    p = np.linspace(a, b, count)
    f = np.linspace(0, 1, count)
    p[:, 1] -= sag * 4.0 * f * (1 - f)
    s.tube(p, radius, mat, 6, ref=Y)


def jib(s, a, b, width, depth, mat=YELLOW):
    a, b = np.asarray(a), np.asarray(b)
    axis = norm(b - a)
    ref = Y if abs(axis[1]) < 0.98 else Z
    right = norm(np.cross(ref, axis))
    up = np.cross(axis, right)
    s.box(
        0.5 * (a + b),
        (width, depth, np.linalg.norm(b - a)),
        mat,
        0.04 * min(width, depth),
        rotation=np.stack([right, up, axis], axis=1),
    )


def chain(s, at, length, axis=AXIS, scale=1.0):
    with s.frame(at, axis):
        for i in range(length):
            with s.frame((0, -i * 0.118 * scale, 0), rot(y=i * H)):
                u = angles(10)
                pts = np.column_stack(
                    [0.045 * np.cos(u), 0.079 * np.sin(u), np.zeros_like(u)]
                )
                s.tube(scale * pts, 0.012 * scale, RIM, 6, ref=Z, closed=True)


INK_MAT = style("102126", 0, 0.5)
PEARL = style("fff5d7", 0, 0.38)
STRAP = style("323333", 2, 0.68)
EDGE = style("455c64", 0, 0.47)
