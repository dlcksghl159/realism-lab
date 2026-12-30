"""Three cuts through the reserve. The visible paint comes directly from Wheel."""

from math import atan2, floor, hypot, pi
from samples import TILES, W, cell
from wheel import Wheel

WIDTH, HEIGHT = 176, 144
LEFT, TOP = 232, 48


def shore(x, y, pose):
    """Scenery for the diagram only. The plates stay clear of the water."""
    u = x + pose * .72
    if y >= 166:
        if y in (166, 169):
            return True
        return y % 3 == 0 and (x * 3 + y * y + pose * 2) % 124 < 42
    if 82 < y <= 140 and 17 < u < 24:
        return u >= 22
    if abs(u - 35) < 32 and y > 110 + abs(u - 35) * .6:
        if 137 < y < 151 and floor(u) % 12 < 5:
            return False
        return True
    if y > 124 and y > 141 - 14 * (abs(u % 49 - 24) / 24):
        return y % 3 != 1 or y > 135
    if hypot(u - 49, y - 85) < 17:
        return False
    if y < 103 and (floor(u) * 19 + y * 57) % 701 == 0:
        return False
    return y < 96 + (u % 59) * .2 or y == 106


def dark(view, x, y):
    i = y * W + x
    if i in view.visible['east'] or i in view.visible['west']:
        return TILES['bayer'][cell(x, y)] >= 11
    a, b = view.face(x + .5, y + .5)
    r = hypot(a, b)
    if y >= 166:
        return shore(x - LEFT, y, view.n)
    if r > 53:
        return shore(x - LEFT, y, view.n)
    if r < 9:
        return r < 1.5 or 4 <= r < 6 or r >= 8
    sector = abs((atan2(b, a) * 8 / pi + .5) % 1 - .5)
    if r >= 44:
        if sector > .34:
            return False
        return r > 50 or sector > .18
    if r >= 39:
        return 40.5 <= r <= 42
    if hypot(abs(a) - 30, b) < 11:
        return True
    if r >= 19:
        return r < 21 or (r > 24 and sector < .39)
    return sector * r < 3


def figure():
    # One original rectangular cut per run of dark samples. No font dependency.
    length = 3 * WIDTH + 8
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{2*length}" height="{2*HEIGHT}" '
        f'viewBox="0 0 {length} {HEIGHT}" shape-rendering="crispEdges">',
        '<title>Across the mill race</title>',
        '<desc>A waterwheel turns clockwise as the eye moves right. Two white plates ride opposite sides of the rim.</desc>',
        '<rect width="100%" height="100%" fill="white"/>',
    ]
    for j, n in enumerate((0, 12, 24)):
        view = Wheel(n, 5)
        parts.append(f'<path transform="translate({j * (WIDTH + 4)} 0)" fill="black" d="')
        for y in range(HEIGHT):
            start = None
            spans = []
            for x in range(WIDTH + 1):
                black = x < WIDTH and dark(view, x + LEFT, y + TOP)
                if black and start is None:
                    start = x
                if not black and start is not None:
                    spans.append(f'M{start} {y}h{x-start}v1H{start}Z')
                    start = None
            parts.append(''.join(spans))
        parts.append('"/>')
    parts.append('</svg>')
    return '\n'.join(parts) + '\n'
