"""Integer pixel masks for three registered views and a tiny rectangular read protocol."""

from dataclasses import dataclass
from fractions import Fraction
from functools import cache
from itertools import product
from math import lcm
from struct import Struct

# Pixel centers at x = -7..7 and y = -6..4 relative to the hook.
W, H = 15, 11
SIZE = W * H
CENTERS = ((0, 0), (0, -5), (-5, 3), (5, 3))
LABELS = {"T": "top", "L": "left", "R": "right", "X": "no room"}
REQUEST = Struct("<4H")
HOOKS = ((-24, 0, 96), (0, -5, 80), (16, -8, 64))
RING = (
    (0, -16),
    (8, -14),
    (14, -8),
    (16, 0),
    (14, 8),
    (8, 14),
    (0, 16),
    (-8, 14),
    (-14, 8),
    (-16, 0),
    (-14, -8),
    (-8, -14),
)


def cell(x, y):
    return 1 << ((y + 6) * W + x + 7)


def pixels(mask):
    """Visit the cell indices of an integer bit mask."""
    while mask:
        b = mask & -mask
        yield b.bit_length() - 1
        mask ^= b


@dataclass(frozen=True)
class Rect:
    x: int
    y: int
    w: int
    h: int

    @property
    def area(self):
        return self.w * self.h

    @property
    def rank(self):
        return self.area, self.y, self.x, self.h, self.w

    @property
    def mask(self):
        row = (1 << self.w) - 1
        return sum(row << ((self.y + j) * W + self.x) for j in range(self.h))

    def label(self):
        return f"{self.x - 7},{self.y - 6}/{self.w}x{self.h}"

    def read(self, frame):
        """Serialize a request in crop coordinates. Return the raw bytes as read."""
        header = REQUEST.pack(self.x, self.y, self.w, self.h)
        x, y, w, h = REQUEST.unpack(header)
        if w < 1 or h < 1 or x + w > W or y + h > H or len(frame) != SIZE:
            raise ValueError("Invalid crop")
        reply = b"".join(frame[i * W + x : i * W + x + w] for i in range(y, y + h))
        return header, reply


def raster(mask):
    return bytes((mask >> i) & 1 for i in range(SIZE))


def rectangles():
    return sorted(
        (
            Rect(x, y, w, h)
            for w, h in product(range(1, W + 1), range(1, H + 1))
            for x, y in product(range(W - w + 1), range(H - h + 1))
        ),
        key=lambda r: r.rank,
    )


BADGES = tuple(Rect(x + 5, y + 5, 5, 3) for x, y in CENTERS)
SLOTS = {name: r.mask for name, r in zip("TLR", BADGES[1:], strict=True)}
DOTS = tuple(pixels(sum(SLOTS.values())))


def legal(mask):
    return "".join(name for name, slot in SLOTS.items() if not mask & slot) or "X"


def witnessed(mask, seen):
    proved = "".join(name for name, slot in SLOTS.items() if not slot & ~seen and not slot & mask)
    if proved:
        return proved
    if all(slot & mask & seen for slot in SLOTS.values()):
        return "X"
    return ""


def project(p):
    x, y, z = p
    return 80 + Fraction(64 * x, z), 45 + Fraction(64 * y, z)


def tip(heading, i):
    p = HOOKS[i]
    a, b = RING[heading], RING[(heading + 1) % len(RING)]
    q = tuple(p[j] + ((2 - i) * a[j] + i * b[j]) // 2 for j in (0, 1)) + (p[2] + 16,)
    return tuple(u - v for u, v in zip(project(q), project(p)))


@cache
def cable(heading, i, diameter):
    """Integer distance to the projected segment, including circular end caps."""
    sx, sy = tip(heading, i)
    scale = lcm(sx.denominator, sy.denominator, 2)
    a, b, r = int(sx * scale), int(sy * scale), diameter * scale // 2
    limit = a * a + b * b
    result = 0
    for x, y in product(range(-7, 8), range(-6, 5)):
        u, v = x * scale, y * scale
        along = a * u + b * v
        if along < 0:
            hit = u * u + v * v <= r * r
        elif along > limit:
            hit = (u - a) ** 2 + (v - b) ** 2 <= r * r
        else:
            hit = (a * v - b * u) ** 2 <= r * r * limit
        if hit:
            result |= cell(x, y)
    return result


@dataclass(frozen=True)
class Case:
    heading: int
    mark: str
    frames: tuple[int, int, int]

    @property
    def id(self):
        return f"{self.heading:02}{self.mark}"

    @property
    def mask(self):
        a, b, c = self.frames
        return a | b | c

    @property
    def overlaps(self):
        return tuple((b.mask & self.mask).bit_count() for b in BADGES)


def capture(diameter=3):
    """The indicator's last row is just outside the archived region."""
    marks = {"N": 0, "P": Rect(0, 7, 1, 4).mask, "S": Rect(14, 7, 1, 4).mask}
    return [
        Case(h, m, tuple(cable(h, i, diameter) | marks[m] for i in range(3)))
        for h, m in product(range(12), marks)
    ]
