"""Original orthographic cuff illustration. Linear RGB, four samples per pixel."""

from math import cos, exp, hypot, sin, tan, tau
from struct import pack
from zlib import compress, crc32

from cloth import ANGLE, N, RULES, SIDE, lamp, normal, response, scale, surface

SLANT = tan(ANGLE)
PAPER = (0.905, 0.864, 0.785)
SEA = (0.018, 0.215, 0.238)
DEEP = (0.007, 0.054, 0.076)
MINT = (0.47, 0.86, 0.71)
GOLD = (0.98, 0.63, 0.18)
WIDTH = 66
HEIGHT = 60
EXPOSURE = 1.8
HEADER = "px_per_mm light rule pixels changed mean_code peak_code"
PNG = b"\x89PNG\r\n\x1a\n"


def encode(x):
    x = min(1.0, max(0.0, x))
    y = 12.92 * x if x <= 0.0031308 else 1.055 * x**(1/2.4) - 0.055
    return round(255 * y)


def weave(u, v):
    return (0.96 + 0.09 * cos(tau * (u - 0.5 * v))
            + 0.06 * cos(tau * 1.5 * v) + 0.04 * sin(tau * 1.5 * u))


def ground(u, v):
    # Decorative trim and guide marks stay fixed in the material chart.
    edge = min(u, SIDE - u)
    end = min(v, SIDE - v)
    f = weave(u, v)
    color = SEA
    if edge < 8:
        z = abs(edge - 4)
        h = abs(v % 10 - 5)
        if z > 3.4 or 2.8 < z < 3.3:
            color = DEEP
        elif z > 2.3:
            color = GOLD
        else:
            diamond = z + 0.55 * h
            color = DEEP if diamond < 1.8 else SEA
            if 1.7 < diamond < 2.2:
                color = MINT
            if diamond < 0.87:
                color = GOLD
            if h > 4.4 and z < 0.4:
                color = MINT
    if end < 4:
        if end < 0.5 or 2.7 < end < 3.2:
            color = DEEP
        elif 0.9 < end < 1.6 and abs(u % 3 - 1.5) < 1.05:
            color = GOLD
        elif 3.3 < end < 3.9:
            color = MINT
    d = abs(u - SIDE / 2)
    if d < 3.2:
        h = abs((v + 5) % 10 - 5)
        if d < 0.26 or (d < 0.72 and h < 0.32):
            color = MINT
        if d + h < 2.6:
            color = DEEP if d + h > 1.45 else MINT
        if 2.35 < d + h < 2.95:
            color = MINT
    return scale(color, f)


def stitch(c, dx, v):
    # Paint a running stitch. The same silhouette profile is used in both cases.
    h = abs(v % 5 - 2.5)
    radius = hypot(dx, max(0, h - 1.26))
    if radius < 0.78:
        sheen = 0.62 + 0.48 * (1 - ((dx + 0.2) / 0.92)**2)
        twist = 0.91 + 0.09 * cos(tau * (1.5 * v - 0.6 * dx))
        return scale((1.14, 0.43, 0.054), sheen * twist)
    if radius < 1.02 or (radius < 1.28 and dx > 0):
        return scale(DEEP, 0.48)
    return c


def paper(u, v):
    # A drawn drop shadow outside the swatch. Never sampled in the comparison.
    x = max(0.0, 0.6 - u, u - SIDE - 0.6)
    y = max(0.0, -1.1 - v, v - SIDE + 1.1)
    return scale(PAPER, 1 - 0.27 * exp(-0.42 * (x*x + y*y)))


def line(chart, y, ppm):
    v = (HEIGHT + SIDE) / 2 - y / ppm
    shift = (SIDE / 2 - v) * SLANT
    origin = (SIDE - WIDTH) / 2 + shift
    brightness = []
    for rule in ("square", "follow"):
        n = normal(chart, rule, "v", v)
        brightness.append(EXPOSURE * response(n, lamp("v")))
    ref = normal(chart, "separate", "v", v)
    brightness.append(EXPOSURE * response(ref, lamp("v")))
    brightness += [EXPOSURE * response(normal(chart, r, "v", v), N) for r in RULES]
    return v, origin, brightness


def swatches(ppm, draw=False):
    """Compare identical pixel footprints, retaining the raking-light image at 4x."""
    w, h = WIDTH * ppm, HEIGHT * ppm
    image = bytearray(3 * w * h * 3) if draw else None
    chart = surface("slide", ANGLE)
    stats = [[0, 0, 0, 0] for _ in range(4)]
    for y in range(h):
        rows = [line(chart, y + t, ppm) for t in (0.25, 0.75)]
        for x in range(w):
            lo, hi = (x + 0.25) / ppm, (x + 0.75) / ppm
            inside = (rows[1][0] >= 5 and rows[0][0] <= 45
                      and rows[0][1] + lo >= 9 and rows[1][1] + hi <= 16)
            if not draw and not inside:
                continue
            count = 6 if inside else 3
            linear = [[0.0, 0.0, 0.0] for _ in range(count)]
            for v, origin, light in rows:
                for s in (lo, hi):
                    u = origin + s
                    cloth = 0 <= v <= SIDE and 0 <= u <= SIDE
                    if cloth:
                        color = ground(u, v)
                        separate = stitch(color, u - SIDE / 2, v)
                        square = stitch(color, u - SIDE / 2 + SLANT * v, v)
                    else:
                        separate = square = paper(u, v)
                    for i in range(count):
                        f = light[i] if cloth else 1
                        c = square if i % 3 == 0 else separate
                        acc = linear[i]
                        acc[0] += f * c[0]
                        acc[1] += f * c[1]
                        acc[2] += f * c[2]
            codes = [bytes(encode(t / 4) for t in rgb) for rgb in linear]
            if draw:
                for i in range(3):
                    start = 3 * ((3*y + i)*w + x)
                    image[start:start+3] = codes[i]
            if inside:
                for totals, i in zip(stats, (0, 1, 3, 4)):
                    ref = 2 if i < 3 else 5
                    diff = [abs(a - b) for a, b in zip(codes[i], codes[ref])]
                    totals[0] += 1
                    totals[1] += any(diff)
                    totals[2] += sum(diff)
                    totals[3] = max(totals[3], max(diff))
    data = []
    for i, (n, changed, total, peak) in enumerate(stats):
        light = "rake" if i < 2 else "head"
        data.append((ppm, light, RULES[i % 2], n, changed, total / (n * 3), peak))
    return data, (3 * w, h, image)


def render():
    small, _ = swatches(2)
    full, rgb = swatches(4, True)
    table = [HEADER.replace(" ", "\t")]
    for row in small + full:
        table.append("\t".join(f"{v:.6f}" if isinstance(v, float) else str(v) for v in row))
    return "\n".join(table) + "\n", rgb


def chunk(tag, data):
    return pack(">I", len(data)) + tag + data + pack(">I", crc32(tag + data))


def png(width, height, rgb):
    header = pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    step = width * 3
    rows = b"".join(b"\0" + rgb[i:i+step] for i in range(0, len(rgb), step))
    return (PNG + chunk(b"IHDR", header) + chunk(b"sRGB", b"\0")
            + chunk(b"IDAT", compress(rows, 9)) + chunk(b"IEND", b""))
