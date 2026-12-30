"""Synthetic inspection routes. Coordinates are exact quarter cells. SPDX-License-Identifier: MIT"""

from collections import deque
from dataclasses import dataclass
from fractions import Fraction
from typing import Literal, NamedTuple


UNIT = 4
WIDTH, HEIGHT = 39, 21
Point = tuple[int, int]
Path = tuple[Point, ...]


def point(x, y):
    return x * UNIT, y * UNIT


class Box(NamedTuple):
    left: int
    top: int
    right: int
    bottom: int

    def has(self, p):
        x, y = p
        return self.left <= x <= self.right and self.top <= y <= self.bottom

    def contains(self, other):
        return self.has(other[:2]) and self.has(other[2:])

    def covers_part(self, other):
        return (self.left < other.right and self.right > other.left and
                self.top < other.bottom and self.bottom > other.top)


def cells(x0, y0, x1, y1):
    """Outer edges of a block specified by the first and last cell centers."""
    return Box(4*x0 - 2, 4*y0 - 2, 4*x1 + 2, 4*y1 + 2)


SCREEN = cells(0, 0, WIDTH-1, HEIGHT-1)
START = point(6, 10)
ITEM = cells(5, 9, 7, 11)
LOWER = tuple(cells(12, y, 14, y+2) for y in range(3, HEIGHT, 3))
CLOSED = (cells(12, 0, 14, 2), *LOWER)
OPEN = (cells(16, 0, 18, 2), *LOWER)
PRICE = cells(25, 9, 30, 11)
CHECK = cells(25, 12, 30, 14)


def projected(depth):
    """Move a three-unit square down a camera ray. The panel stays in screen space."""
    z = Fraction(depth)
    if z <= 0:
        raise ValueError("Expected a positive depth")
    cx, cy, f = 19, 10, 10
    x, y = (17 - cx) * z / f, (1 - cy) * z / f
    r = Fraction(3, 2)
    xs = [UNIT * (cx + f * (x + u) / z) for u in (-r, r)]
    ys = [UNIT * (cy + f * (y + v) / z) for v in (-r, r)]
    edges = [min(xs), min(ys), max(xs), max(ys)]
    if any(e.denominator != 1 for e in edges):
        raise ValueError("Choose an example whose projected edges land on quarter cells")
    return (Box(*map(int, edges)), *LOWER)


def view(system):
    """Center on the system pointer. Slide the crop back inside the board at edges."""
    x, y = system
    w, h = point(13, 9)
    l = max(SCREEN.left, min(x - w//2, SCREEN.right - w))
    t = max(SCREEN.top, min(y - h//2, SCREEN.bottom - h))
    return Box(l, t, l+w, t+h)


def cursor(p, hotspot):
    """Opaque 3 by 2 cursor. Its active point is in the top row."""
    x, y = p
    left, top = x - 2 - hotspot*UNIT, y - 2
    return Box(left, top, left + 3*UNIT, top + 2*UNIT)


@dataclass(frozen=True)
class Trial:
    others: tuple[Box, ...] = OPEN
    move: Literal["both", "game", "system"] = "both"
    keep: Literal["hover", "blank", "pin"] = "blank"
    hotspot: Literal[0, 1] = 0
    pitch: int = UNIT
    opaque: bool = True

    def pointers(self, p):
        """Return system position, game position. Only the named pointers move."""
        return (START if self.move == "game" else p,
                START if self.move == "system" else p)

    def retains(self, p):
        """One move from an active A card. A closed or replaced card ends the attempt."""
        _, game = self.pointers(p)
        if self.keep == "hover":
            return any(box.has(game) for box in (ITEM, PRICE, CHECK))
        return self.keep == "pin" or not any(box.has(game) for box in self.others)

    def visible(self, p):
        """Optical test with the card assumed present. It does not test ownership."""
        system, game = self.pointers(p)
        if not view(system).contains(PRICE):
            return False
        return not self.opaque or not any(cursor(q, self.hotspot).covers_part(PRICE)
                                         for q in (system, game))

    def can_check(self, p):
        system, game = self.pointers(p)
        return CHECK.has(game) and view(system).contains(CHECK) and self.visible(p)

    def walk(self, start=START, continuous=False):
        """Shortest routes on a four-way lattice. Stop if A ever loses its card."""
        if self.pitch not in (1, 2, 4) or not self.retains(start):
            raise ValueError("Bad pitch or starting point")
        parents = {start: None}
        queue = deque([start])
        d = self.pitch
        while queue:
            here = queue.popleft()
            x, y = here
            keep_view = continuous and self.visible(here)
            for p in ((x+d, y), (x, y+d), (x, y-d), (x-d, y)):
                a, b = p
                if p in parents or not (0 <= a <= 4*(WIDTH-1) and 0 <= b <= 4*(HEIGHT-1)):
                    continue
                if not self.retains(p) or (keep_view and not self.visible(p)):
                    continue
                parents[p] = here
                queue.append(p)
        return parents


def first(parents, goal) -> Path:
    """BFS inserted positions in increasing distance order."""
    p = next((q for q in parents if goal(q)), None)
    path = []
    while p is not None:
        path.append(p)
        p = parents[p]
    return tuple(reversed(path))


def trace(*corners) -> Path:
    """Expand a route drawn between whole-cell centers into unit steps."""
    path = [point(*corners[0])]
    for a, b in zip(corners, corners[1:]):
        x, y = a
        dx, dy = b[0] - x, b[1] - y
        if dx and dy:
            raise ValueError("Expected a horizontal or vertical segment")
        n = abs(dx) + abs(dy)
        path.extend(point(x + i*dx//n, y + i*dy//n) for i in range(1, n+1))
    return tuple(path)


# These corners are also used in the drawing.
APPROACH = ((6, 10), (6, 2), (15, 2), (15, 7))
EARLY = (*APPROACH, (24, 7))
LATE = (*APPROACH, (15, 12), (25, 12))
AROUND = ((24, 7), (31, 7), (31, 12), (30, 12))


def quote_still_current(shown, current):
    """A toy quote is an (item ID, amount) pair. Checking never buys anything."""
    return current is not None and shown == current
