"""Original clock faces. All artwork is in radius units measured clockwise from the top."""

import math
import numpy as np
from PIL import Image, ImageDraw

from bench import WORK, T
from vault import BAKE


def pos(r, a):
    return r * math.sin(a), -r * math.cos(a)


def offset(point, v):
    return point[0] + v[0], point[1] + v[1]


def arc(r, start=0, end=T, n=360):
    return [pos(r, start + (end - start) * i / n) for i in range(n + 1)]


def local(points, r, a):
    def xy(x, y):
        return offset(pos(r + y, a), pos(x, a + T * 0.25))

    return [xy(*p) for p in points]


class Etch:
    def __init__(self, n=4096):
        self.image = Image.new("L", (n, n), 0)
        self.brush = ImageDraw.Draw(self.image)
        self.n = n
        self.unit = n * 0.5

    def xy(self, p):
        return tuple(round(self.unit * (u + 1) - 0.5) for u in p)

    def path(self, points, w=0.002, c=255):
        self.brush.line(
            [self.xy(p) for p in points], fill=c, width=max(1, round(w * self.unit)), joint="curve"
        )

    def shape(self, points, c=255):
        self.brush.polygon([self.xy(p) for p in points], fill=c)

    def bead(self, p, r, c=255):
        x, y = self.xy(p)
        d = max(1, round(r * self.unit))
        self.brush.ellipse((x - d, y - d, x + d, y + d), fill=c)

    def ring(self, r, w=0.002, c=255, center=(0, 0)):
        x, y = self.xy(center)
        d = round((r + w * 0.5) * self.unit)
        self.brush.ellipse((x - d, y - d, x + d, y + d), outline=c, width=max(1, round(w * self.unit)))

    def band(self, rs, w=0.002, c=255):
        for r in rs:
            self.ring(r, w, c)

    def star(self, p, r, c=255, angle=0, four=False):
        points = []
        for i in range(16):
            width = 0.20 if i % 2 else 0.44 if i % 4 else 1.0
            if four and i % 4 == 2:
                width = 0.24
            points.append(offset(p, pos(width * r, angle + i * T / 16)))
        self.shape(points, c)

    def roman(self, text, angle, r, h):
        # Slender Roman marker letters with horizontal feet and tapered strokes.
        x = 0
        strokes = []
        for c in text:
            t = 0.055 * h
            if c == "I":
                u = x + 0.12 * h
                strokes.extend(
                    [
                        ([(u, -h / 2), (u, h / 2)], t * 1.6),
                        ([(x, -h / 2), (x + 0.24 * h, -h / 2)], t),
                        ([(x, h / 2), (x + 0.24 * h, h / 2)], t),
                    ]
                )
                x += 0.36 * h
            else:
                a, b, d = x + 0.035 * h, x + 0.315 * h, x + 0.595 * h
                if c == "V":
                    strokes.extend(
                        [([(a, h / 2), (b, -h / 2)], 2.15 * t), ([(b, -h / 2), (d, h / 2)], t)]
                    )
                else:
                    strokes.extend(
                        [([(a, h / 2), (d, -h / 2)], 2.05 * t), ([(a, -h / 2), (d, h / 2)], t)]
                    )
                    for w in (a, d):
                        strokes.append(([(w - 2 * t, -h / 2), (w + 2 * t, -h / 2)], t))
                for w in (a, d):
                    strokes.append(([(w - 2 * t, h / 2), (w + 2 * t, h / 2)], t))
                x += 0.77 * h
        for p, w in strokes:
            self.path(local([(u - 0.5 * (x - 0.12 * h), v) for u, v in p], r, angle), w, 242)

    def ticks(self, n, inner, outer, div=5, w=0.002, large=0.021):
        for i in range(n):
            a = T * i / n
            main = i % div == 0
            self.path(
                [pos(inner - (large if main else 0), a), pos(outer, a)],
                w * (2.15 if main else 1.0),
                255 if main else 199,
            )

    def scroll(self, count, r, height, c=220, w=0.002, angle=0):
        # Pointed arches, with two interlaced paths.
        for i in range(count):
            for sign in (-1, 1):
                points = []
                for t in np.linspace(0, 1, 25):
                    u = t * t * (3 - 2 * t)
                    y = u * 0.94 + 0.06 * t
                    a = angle + T / count * (i + sign * 0.68 * (1 - t + 0.046 * math.sin(2 * T * t)))
                    points.append(pos(r + height * y, a))
                self.path(points, w, c)

    def guilloche(self, rf, rx, freq, count, c=148, amp=0.022, lobes=1):
        t = np.linspace(0, T, 1441)
        for i in range(count):
            f = i / max(1, count - 1)
            wave = rf + (rx - rf) * f + np.sin(t * freq + f * T * lobes) * amp
            self.path(zip(wave * np.sin(t), -wave * np.cos(t)), 0.0012, c)

    def small(self, n):
        return self.image.resize((n, n), Image.Resampling.LANCZOS)


def dial():
    p = Etch(6144)
    p.band(
        [0.982, 0.961, 0.949, 0.885, 0.87, 0.727, 0.714, 0.697, 0.649, 0.56, 0.43, 0.218, 0.094], 0.0022
    )
    p.band([0.974, 0.878, 0.703, 0.637, 0.413, 0.103], 0.0057)
    p.ticks(240, 0.922, 0.947, div=10, w=0.00165, large=0.034)
    for i in range(60):
        a = T * i / 60
        if i % 5 == 0:
            p.star(pos(0.915, a), 0.032, 255, a)
        else:
            p.path([pos(0.905, a), pos(0.94, a)], 0.003)
            p.bead(pos(0.891, a), 0.0038, 238)
    for i, text in enumerate("XII I II III IV V VI VII VIII IX X XI".split()):
        a = T * i / 12
        p.roman(text, a, 0.800, 0.086)
        p.star(pos(0.795, a + T / 24), 0.0215, 252, a + T / 24, True)
        p.path([pos(0.742, a + T / 24), pos(0.845, a + T / 24)], 0.0023, 156)
        p.bead(pos(0.667, a), 0.0143, 190)
        p.ring(0.022, 0.003, 248, pos(0.667, a))
    for i in range(144):
        if i % 12 in (0, 1, 11):
            continue
        p.bead(pos(0.667, T * i / 144), 0.006, 250)
    p.guilloche(0.451, 0.536, 30, 13, 113, 0.018, 2)
    p.scroll(24, 0.452, 0.102, 220, 0.002)
    for i in range(12):
        a = T * i / 12
        p.path([pos(0.146, a), pos(0.641, a)], 0.00145, 145)
        p.star(pos(0.598, a + T / 24), 0.027, 234, a + T / 24, True)
        p.shape([pos(0.176, a - 0.068), pos(0.592, a), pos(0.176, a + 0.068)], 187)
        p.path([pos(0.229, a), pos(0.54, a)], 0.004, 18)
    for i in range(48):
        if i % 4:
            p.bead(pos(0.392, T * i / 48), 0.006, 202)
    p.scroll(12, 0.115, 0.234, 199, 0.003)
    p.star((0, 0), 0.187, 255, 0)
    p.bead((0, 0), 0.056, 10)
    p.bead((0, 0), 0.046, 229)
    return p


def setting():
    p = Etch()
    p.band([0.981, 0.947, 0.84, 0.795, 0.711, 0.625, 0.56, 0.50], 0.0038)
    p.band([0.959, 0.826, 0.596, 0.538], 0.01)
    p.scroll(32, 0.85, 0.084, 243, 0.004)
    p.ticks(144, 0.766, 0.795, 6, w=0.0027, large=0.04)
    for i in range(24):
        a = T * i / 24
        p.star(pos(0.667, a), 0.035 if i % 3 == 0 else 0.018, 242, a, True)
        if i % 3 == 0:
            p.ring(0.036, 0.004, 254, pos(0.665, a))
            p.star(pos(0.895, a), 0.039, 246, a)
        p.bead(pos(0.664, a + T / 48), 0.0075, 178)
    for i in range(60):
        p.bead(pos(0.572, T * i / 60), 0.007, 235)
    p.scroll(8, 0.366, 0.13, 133, 0.0038)
    return p


def soundboard():
    p = Etch()
    p.band([0.988, 0.922, 0.916, 0.884, 0.738, 0.721, 0.56, 0.556, 0.482, 0.316, 0.275], 0.0017, 238)
    p.band([0.967, 0.933, 0.86, 0.79, 0.61, 0.332], 0.005)
    p.ticks(180, 0.945, 0.967, 5, large=0.01)
    p.scroll(48, 0.805, 0.054, 116, 0.002)
    p.guilloche(0.625, 0.709, 32, 9, 111, 0.008)
    p.ticks(192, 0.745, 0.762, 4, large=0.012)
    for i in range(12):
        a = T * i / 12
        for s in (-1, 1):
            p.path(
                [pos(0.45, a + s * 0.023), pos(0.515, a + s * 0.042), pos(0.566, a + s * 0.017)],
                0.003,
                235,
            )
        p.star(pos(0.51, a), 0.03, 198, a)
        p.star(pos(0.903, a + T / 24), 0.018, 255, a + T / 24)
        p.ring(0.013, 0.002, 255, pos(0.904, a))
    for i in range(48):
        a = T * i / 48
        p.path([pos(0.341, a), pos(0.46, a + 0.047)], 0.0025, 153)
    return p


if __name__ == "__main__":
    BAKE.mkdir(exist_ok=True, parents=True)
    layers = []
    for name, draw in [("watch", dial), ("brooch", setting), ("speaker", soundboard)]:
        plate = draw()
        plate.small(674).save(WORK / (name + ".png"))
        layers.append(plate.small(2048 if name == "watch" else 1024))
    img = Image.new("L", (2048, 3072))
    for tile, p in zip(layers, [(0, 0), (0, 2048), (1024, 2048)]):
        img.paste(tile, p)
    out = BAKE / "dials.webp"
    img.save(out, quality=94, method=6)
    print(out.name, out.stat().st_size)
