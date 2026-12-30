"""The two floats. All dimensions are in near-view pixels, with y increasing down."""
from functools import lru_cache
from math import atan2, cos, exp, floor, hypot, pi, sin, sqrt

W, H, R = 704, 416, 104
CX, CY = (192, 512), 192
ANGLES = (-52, -26, 0, 26, 52)
# Per-receiver tint amounts. None bypasses the supplementary light entirely.
CASES = ((1, None), (1, 1), (None, None), (1, 0))
TITLES = ('Brass only', 'Amber on both', 'Room only', 'Neutral on lacquer')
Y = (.2126, .7152, .0722)
BRASS = (1.64, (1 - .2126 * 1.64 - .0722 * .29) / .7152, .29)

NEAR = (144, 64)
TOP = -56                          # First row in the near crop relative to CY
FIG = (1472, 1012)
SWEEP = (1672, 912)
STEP = 300


def panel(i):
    return 24 + (i % 2) * 720, 22 + (i // 2) * 493


def cell(i, j, scale, obj):
    """Coordinates of the origin of a float in the contact sheet."""
    x = 170 + STEP * j
    if scale == 1:
        return x + obj * 148 + NEAR[0] // 2, 69 + i * 83 - TOP
    dx, dy = (3, 0) if scale == 4 else (201, 26)
    return x + dx + CX[obj] // scale, 405 + i * 123 + dy + CY // scale


def luma(rgb):
    a, b, c = rgb
    return .2126*a + .7152*b + .0722*c


def tint(t):
    return tuple(1 + t*(c-1) for c in BRASS) if t is not None else (0.,)*3


def code(c):
    v = c * 12.92 if c <= .0031308 else 1.055 * c**(1/2.4) - .055
    return min(255, max(0, int(v * 255 + .5)))


def display(rgb):
    scale = 1 / (1 + luma(rgb))
    return tuple(code(c*scale) for c in rgb)


def decode(v):
    s = v / 255
    return s/12.92 if s <= .04045 else ((s+.055)/1.055)**2.4


DECODE = tuple(map(decode, range(256)))


@lru_cache(None)
def pole(angle):
    # Choose a half-vector, then the source direction is 2*(h dot V)*h - V.
    a, b = angle*pi/360, .215
    return sin(a), cos(a), b, sqrt(1-b*b)


def aim(angle, scale):
    a, _, b, c = pole(angle)
    return floor(a*c*R/scale), floor(-b*R/scale)


def glint(x, y, z, angle):
    """Soft window with one narrow pane, expressed in half-vector coordinates."""
    s, c, b, d = pole(angle)
    u = x*c - z*s
    v = y*d - (x*s + z*c)*b
    # Exclude the back half of this lobe as the light crosses the edge.
    facing = min(1., max(0., ((x*s + z*c)*d + y*b)*4))
    pane = exp(-.5*((u/.080)**4 + (v/.216)**4))
    line = exp(-.5*(((u-.121)/.012)**2 + (v/.18)**4))
    halo = exp(-.5*((u/.19)**2 + (v/.30)**2))
    streak = exp(-.5*((u/.046)**2 + (v/.155)**2))
    return facing*(.50*pane + .23*line + .148*halo + .19*streak)


def normal(i, j):
    x, y = (i + .5)/R, -(j + .5)/R
    return x, y, sqrt(max(0., 1-x*x-y*y))


def shell(x, y, z, metal):
    """An art-directed reflection field on a unit sphere viewed along z."""
    rx, ry, rz = 2*x*z, 2*y*z, 2*z*z - 1
    a = atan2(rx, rz)
    rim = (1-z)**3
    patina = .5 + .25*sin(73*x + 19*y + sin(52*y)) + .25*cos(41*z - 66*y)
    # Tall slots in the lock house and their silhouettes in the water.
    slot = 0.
    for loc, width, power in ((-1.71, .13, .70), (-1.99, .028, .52),
                              (1.61, .048, .29), (1.98, .18, .095)):
        slot += power*exp(-.5*((a-loc)/width)**2)
    trim = .23 if -.27 < ry < -.23 or .51 < ry < .55 else 1
    window = slot*trim*exp(-((ry-.32)/.72)**4)
    water = max(0., -ry - .37)
    swell = sin(88*y + 4*sin(10*x + 5*y) + 2*sin(24*x + 8*y))
    bars = (.20 + .8*max(0., swell)**6) * water * (.25 + .75*abs(x))
    cool = window + .175*bars + .12*rim + .14*max(0., ry-.33)**2
    warm = .014 + .018*max(0., ry) + .14*exp(-((a-2.28)/.075)**2)
    warm += .035*exp(-((y+.65)/.11)**2)
    if metal:
        rgb = (warm + .27*cool, .52*warm + .70*cool, .20*warm + .8*cool)
    else:
        rgb = (.16*warm + .15*cool, .012 + .23*warm + .54*cool,
               .016 + .33*warm + .81*cool)
    rgb = tuple(v*(.955 + patina*.09) for v in rgb)
    # The collars darken the upper and lower ends.
    shade = .22 + .78*min(1., max(0., (.92-abs(y))/.18))
    rgb = tuple(v*shade for v in rgb)
    # A chased band around both shells, entirely below the measurement strip.
    if .62 < y < .83:
        angle = atan2(x, z)
        rib = (.61 + .39*cos(29*angle))
        height = .746 + .035*cos(26*angle)
        distance = min(abs(y-height), abs(y-.817), abs(y-.685))
        groove = max(0., 1 - distance*105)
        gold = (.03 + .30*rib**6 + .12*cool)*groove
        rgb = tuple(c*(1-.80*groove) + gold*g for c, g in zip(rgb, (1., .67, .28)))
    if -.72 < y < -.34:
        az = atan2(x, z)
        p = abs((az*5/pi + .5) % 1 - .5)
        q = y + .545
        diamond = abs(p*.24 + abs(q) - .104)
        line = min(abs(abs(q)-.14), abs(abs(q)-.125), diamond)
        ink = max(0., 1 - 115*line)
        if p < .03 and abs(q) < .035 or p < .096 and abs(q) < .008:
            ink = max(ink, .86)
        edge = (.13 + .21*max(0., sin(az*5))**5 + .43*cool)*ink
        rgb = tuple(v*(1-ink*.68) + edge*t for v, t in zip(rgb, (1., .64, .25)))
        # Compass rose inset, with a dark lip, fine gold bezel and faceted points.
        r = hypot(x, q)
        if r < .169:
            a = atan2(q, x)
            light = .38 + .28*cos(a*2+.72) + .24*sin(a+.29)
            dial = (.009, .023, .027)
            gold = (1., .58, .205)
            if .125 < r < .153 or r < .017:
                dial = tuple(c*light for c in gold)
            elif r < .125:
                p, s = sorted((abs(x), abs(q)))
                if s + 3*p < .111 or s + 2*abs(s-p) < .055:
                    dial = tuple(c*(.22 + .49*(sin(8*a) > 0)) for c in gold)
                elif r > .104 and cos(a*24) > .3:
                    dial = tuple(.19*c for c in gold)
            rgb = dial
    return rgb


def resolved(i, j, angle, obj, scale):
    """Mean linear room RGB and extra light Y in the sample footprint."""
    r = g = b = extra = 0.
    for v in range(j*scale, (j+1)*scale):
        for u in range(i*scale, (i+1)*scale):
            n = normal(u, v)
            if n[2] == 0:
                raise ValueError("Measurement outside sphere")
            a, c, d = shell(*n, obj == 0)
            r, g, b = r+a, g+c, b+d
            extra += glint(*n, angle)
    s = scale**2
    return (r/s, g/s, b/s), extra/s


def finish(room, extra, fraction):
    return display(tuple(r + extra*t for r, t in zip(room, tint(fraction))))
