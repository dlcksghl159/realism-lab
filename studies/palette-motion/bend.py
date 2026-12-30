"""Original two-ink sign. Coordinates in design texels, depth toward the scene."""
from functools import cache
from math import cos, floor, pi, radians, sin, sqrt

W, H, F = 256, 144, 168
FILL = -1
ORIGINS = ('screen', 'surface', 'center')
RANK = (0, 2, 3, 1)


def to_linear(byte):
    v = byte / 255
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4


def encoded(v):
    k = 12.92*v if v <= .0031308 else 1.055 * v**(1/2.4) - .055
    return round(255*k)


def distance(a, b):
    return sqrt(sum((x-y)**2 for x, y in zip(a, b)) / 3)


def mix(a, b, q):
    return tuple(x + (y-x)*q for x, y in zip(a, b))


# The two intermediate oranges were designed for this paint.
def palette():
    colors = [bytes.fromhex(s) for s in (
        '131A2E 202B46 364564 505F7B 73839A A5B7BC DBE1CF FFF2D5 '
        '143741 1A5054 27716C 3E9380 67B995 95D6B0 B4E1BC D4ECD3 '
        '533049 7F435A AD6170 D68478 EFAB85 FAD095 FFE1A6 FBE7BA '
        'AA3344 FFAD42 FFD759 DC2F45 67DADB F6FFEB').split()]
    a, b = [tuple(map(to_linear, rgb)) for rgb in colors[24:26]]
    colors[25:25] = [bytes(map(encoded, mix(a, b, q))) for q in (.34, .70)]
    return tuple(colors)


SWATCHES = palette()
RGB = [tuple(map(to_linear, color)) for color in SWATCHES]
UNIT = distance(RGB[24], RGB[27]) / 16


@cache
def plans(quarters):
    target = mix(RGB[24], RGB[27], quarters/4)

    def error(p):
        i, j, n = p
        return distance(mix(RGB[i], RGB[j], n/4), target)

    def swing(p):
        return distance(RGB[p[0]], RGB[p[1]])

    solid = min(((i, i, 0) for i in range(32)), key=error)
    pairs = ((i, j, n) for i in range(32) for j in range(i+1, 32) for n in (1, 2, 3))
    quiet = min((p for p in pairs if error(p) <= UNIT), key=lambda p: (swing(p), error(p), p))
    result = {'solid': solid, 'wide': (24, 27, quarters), 'close': quiet}
    if quarters == 1:
        i, j, _ = plans(2)['close']
        result['reuse'] = min(((i, j, n) for n in range(5)), key=error)
    return result


def artwork(u, v):
    """Palette index, FILL for orange paint, None outside the board."""
    x, y = abs(u), abs(v)
    if x >= 52 or y >= 14:
        return None
    if x >= 50.5 or y >= 12.5:
        return 0
    if x >= 49 or y >= 11:
        return 7
    d = (u + 16) % 32 - 16 + .8*y - 3.5
    if y < 8.7 and abs(d) < 4.7:
        return 7 if y < 7.3 and abs(d+.3) < 2.6 else 16
    return FILL


def address(x, y):
    return (x & 1) + 2*(y & 1)


def ink(plan, dot, phase=0):
    i, j, q = plan
    return j if RANK[dot ^ phase] < q else i


class Pose:
    def __init__(self, run, i):
        self.frame = i
        if run in ('pan', 'half'):
            half = run == 'half'
            bias = .125 if half else 0
            self.dx, self.dy = 8 - i + bias, -6 + bias
            self.depth, theta = F * (2 if half else 1), 0.
        else:
            t = (24 if run == 'rest' else i) / 48
            self.dx = 34.25 - 64*t - 4*sin(2*pi*t)
            self.dy = -7.25 - 5*t + 1.1*sin(pi*t)
            self.depth = (208 - 72*t) * (1.65 if run == 'far' else 1)
            theta = radians(-40 + 86*t)
        self.s, self.fc = sin(theta), F*cos(theta)
        self.anchor = address(floor(W/2 + self.dx + .5), floor(H/2 + self.dy + .5))

    def project(self, u, v):
        d = self.depth
        z = d + u*self.s
        return W/2 + (self.dx*d + self.fc*u)/z, H/2 + (self.dy*d + F*v)/z

    def inverse(self, x, y):
        d = self.depth
        u = d * (x - W/2 - self.dx) / (self.fc - (x-W/2)*self.s)
        return u, ((y - H/2)*(d + u*self.s) - self.dy*d)/F

    def pixels(self):
        xs, ys = zip(*(self.project(u, v) for u in (-52, 52) for v in (-14, 14)))
        if min(xs) < 0 or max(xs) >= W or min(ys) < 0 or max(ys) >= H:
            raise ValueError('board left viewport')
        for y in range(floor(min(ys)), floor(max(ys))+1):
            for x in range(floor(min(xs)), floor(max(xs))+1):
                u, v = self.inverse(x+.5, y+.5)
                color = artwork(u, v)
                if color is None:
                    continue
                fixed = address(x, y)
                dots = fixed, address(floor(u), floor(v)), fixed ^ self.anchor
                yield (x, y), u, v, dots, color
