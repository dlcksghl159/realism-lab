"""Linear light in the moving tram. All geometry is in full-size image pixels."""
from math import floor

from ink import INK, SS

SUN = ((.216, .175, .108), (.610, .365, .175), (.152, .302, .110))
STOP = ((.108, .132, .190), (.643, .306, .153), (.117, .269, .335))
VIOLET = '9742e4'
X, WIDTH = 301.5, 36
TIMES = tuple(range(-24, 97, 3))
KEYS = (-24, 0, 18, 36, 72, 96)
FROZEN, DIFFUSE, PAINT = range(3)
PROBE_Y = 271.5
WALK = (1344, 528)
PAIR = (1260, 530)
EDGE = (1260, 420)


def decode(v):
    c = v/255
    return c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4


def linear(h):
    return tuple(decode(c) for c in bytes.fromhex(h))


def encode(color):
    def code(v):
        c = 12.92*v if v < .0031308 else 1.055*v**(1/2.4)-.055
        return round(255*c)
    return bytes(code(v) for v in color)


PIGMENTS = tuple(map(linear, INK))
MARK = linear(VIOLET)


def phase(t):
    return max(0., min(1., 1+t/24, (96-t)/24))


def lights(t, model=PAINT):
    p = 0. if model == FROZEN else phase(t)
    return tuple(tuple(a+(b-a)*p for a, b in zip(sun, stop)) for sun, stop in zip(SUN, STOP))


def swatches(t, model, ink=1):
    """Index 1 removes the key. Index 2 removes the fill. Index 3 removes both."""
    ambient, key, fill = lights(t, model)
    out = []
    for state in range(4):
        if ink == 1 and state == 3 and model != DIFFUSE:
            out.append(MARK)
        else:
            out.append(tuple(base*(a + (0 if state & 1 else k) + (0 if state & 2 else f))
                             for a, k, f, base in zip(ambient, key, fill, PIGMENTS[ink])))
    return tuple(out)


def masks(i, t):
    x = (i+.5)/SS
    return X-WIDTH <= x < X, X-t <= x < X+WIDTH-t


def coverage(i, t, scale, shift=0):
    """Visible unprinted paper fills the horizontal trace used for this test."""
    samples = [masks(x-shift*SS, t) for x in range(i*scale*SS, (i+1)*scale*SS)]
    n = len(samples)
    return (sum(a for a, _ in samples)/n, sum(b for _, b in samples)/n,
            sum(a and b for a, b in samples)/n)


def mix(t, a, b, joint):
    sun, fold, post, both = swatches(t, PAINT)
    return tuple((1-a-b+joint)*l + (a-joint)*f + (b-joint)*p + joint*d
                 for l, f, p, d in zip(sun, fold, post, both))


def pair_pos(i):
    return 20 + 620*i, 60


def walk_pos(i, j):
    return 112 + 205*j, 56 + i*152


def close_pos(j, k):
    return 35 + j*617, 97 + k*141


def edge_cell(scale):
    return floor(X/scale), floor(PROBE_Y/scale)
