"""A procedural astronomical dial and a brass-edged bar. Three native camera crops."""

from math import atan2, cos, hypot, sin, tau
from struct import pack
from zlib import compress, crc32

from swap import CENTER, CURSOR, HEIGHT, POST_Z, RADIUS, ROUTES, SIZE, STUD, WIDTH, focal

LEFT, TOP = 444, 90
W, H = 288, 224
GAP = 8

INK = (9, 29, 40)
DARK = (22, 53, 63)
MINT = (102, 193, 168)
GOLD = (222, 162, 76)
LIGHT = (255, 228, 159)
IVORY = (243, 239, 203)


def shade(rgb, t):
    return tuple(max(0, min(255, round(s*t))) for s in rgb)


def plate(x, y):
    """Dial coordinates are measured from the center in metres."""
    r = hypot(x, y)
    if r > RADIUS:
        # Lacquered panels at the back of the case.
        edge = abs((x + 0.08) % 0.19 - 0.095)
        if edge < 0.003:
            return (13, 30, 38)
        if edge < 0.009:
            return (45, 69, 73)
        if abs(r-0.492) < 0.003:
            return (124, 111, 78)
        grain = round(1.5*sin(167*x + sin(15*y)) + 2*sin(52*x+3*y))
        return (23+grain, 47+grain, 54+grain)

    a = atan2(y, x)
    if r > 0.395:
        # Raised bezel with eight small studs. The scoring shape stays planar.
        gleam = 0.87 + 0.23*sin(a-0.7) + 0.12*cos(5*a+0.2)
        if r > 0.451:
            return shade((130, 75, 35), gleam)
        if r > 0.437:
            return shade(LIGHT, gleam)
        if r > 0.401:
            at = abs((8*a/tau+0.5) % 1 - 0.5)
            d = hypot(0.33*at, r-0.419)
            if d < 0.014:
                return LIGHT if d < 0.006 else INK
            return shade((137, 89, 44), gleam)
        return LIGHT

    if r > 0.326:
        ticks = abs((60*a/tau + 0.5) % 1 - 0.5)
        major = abs((12*a/tau + 0.5) % 1 - 0.5)
        if r < 0.334 or (0.343 < r < 0.382 and major < 0.044):
            return LIGHT
        if 0.365 < r < 0.381 and ticks < 0.108:
            return GOLD
        return INK

    # Gold selection and seven darker neighbors on a common orbit.
    distance = hypot(x-STUD[0], y-STUD[1])
    if distance <= SIZE:
        if distance > SIZE-0.006:
            return (231, 111, 24)
        return (255, 255, 208) if y-x+STUD[0] > 0.008 else (255, 206, 39)
    if distance < 0.035:
        return INK
    if abs(x-STUD[0])+abs(y) < 0.051:
        return LIGHT
    around = abs((8*a/tau + 0.5) % 1 - 0.5)
    d = hypot(0.188*around, r-0.24)
    if d < 0.024:
        return (53, 129, 132) if d < 0.014 else INK
    if abs(r-0.24) < 0.004 or abs(r-0.311) < 0.003:
        return MINT

    # Ivory moon with a compass rose. The gold stud is the only selected feature.
    if r < 0.086:
        if r > 0.075:
            return GOLD
        if r < 0.059 and hypot(x-0.032, y-0.018) > 0.049:
            return IVORY
        if abs(x-0.023) + abs(y-0.004) < 0.014:
            return LIGHT
        return DARK
    if r < (0.184 if around < 0.025 else 0.190 - 0.39*around):
        return MINT if sin(8*a) > 0 else (47, 128, 133)
    if abs(r-0.204) < 0.003:
        return (26, 129, 128)
    if r > 0.274 and around < (0.312-r)*1.55:
        return GOLD
    if r > 0.26 and abs(around-0.5) < 0.033 and abs(r-0.284) < 0.007:
        return IVORY
    return shade((14, 84, 91), 1.05 + 0.37*y - 0.22*x)


def metal(x, y, bar):
    left = x-bar.left
    edge = min(left, bar.right-x)
    top = min(bar.top-y, y-bar.bottom)
    if edge < 0.004 or top < 0.004:
        return (14, 21, 30)
    if 0.007 < edge < 0.011 or 0.006 < top < 0.012 or 0.049 < top < 0.057:
        return (220, 154, 74)
    if top < 0.06 and hypot(left-0.030, top-0.030) < 0.008:
        return (255, 214, 129)
    if left < 0.016:
        return (151, 88, 48)
    if edge < 0.016:
        return (76, 43, 37)
    return (105, 54, 40) if left < 0.031 else (81, 41, 37)


def reticle(x, y):
    """Leave the point under the cursor clear."""
    a, b = sorted((abs(x), abs(y)))
    if a <= 1.0 and 8 <= b <= 16:
        return (255, 253, 234)
    if a <= 2.2 and 7 <= b <= 17:
        return (4, 16, 27)
    if abs(hypot(x, y)-12) < 0.8 and a >= 4:
        return (255, 254, 221)
    return None


def crop(frame, bar, sx, sy):
    """One subpixel pass through a crop of the 960 × 540 view."""
    view = frame.view
    ox, oy, oz = view.eye
    focal_pixels = focal(view.vfov)
    (ax, ay, az), (bx, by, bz), (cx, cy, cz) = view.axes()
    image = bytearray()
    for j in range(TOP, TOP+H):
        y = j+sy
        dy = (HEIGHT/2-y)/focal_pixels
        for i in range(LEFT, LEFT+W):
            x = i+sx
            color = reticle(x-CURSOR[0], y-CURSOR[1])
            if color is None:
                dx = (x-WIDTH/2)/focal_pixels
                ix = ax*dx+bx*dy+cx
                iy = ay*dx+by*dy+cy
                iz = az*dx+bz*dy+cz
                if bar:
                    k = (POST_Z-oz)/iz
                    px, py = ox+k*ix, oy+k*iy
                    if bar.includes(px, py):
                        color = metal(px, py, bar)
                if color is None:
                    k = (CENTER[2]-oz)/iz
                    color = plate(ox+k*ix-CENTER[0], oy+k*iy-CENTER[1])
            image.extend(color)
    return image


def artwork(records):
    panels = []
    for rule, i in (("pin", 27), ("replace", 60), ("pin", 60)):
        frame = records["straight", rule][i]
        layers = [crop(frame, ROUTES["straight"].bar, x, y)
                  for x in (0.25, 0.75) for y in (0.25, 0.75)]
        panels.append(bytes((sum(values)+2)//4 for values in zip(*layers)))
    gap = bytes((248, 239, 218))*GAP
    data = bytearray()
    for j in range(H):
        data.extend(gap.join(p[3*j*W:3*(j+1)*W] for p in panels))
    return 3*W + 2*GAP, H, data


def chunk(tag, data):
    return pack(">I", len(data)) + tag + data + pack(">I", crc32(tag+data))


def png(w, h, rgb):
    head = pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    rows = b"".join(b"\0"+rgb[k:k+3*w] for k in range(0, len(rgb), 3*w))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", head) + chunk(b"sRGB", b"\0")
            + chunk(b"IDAT", compress(rows, 9)) + chunk(b"IEND", b""))
