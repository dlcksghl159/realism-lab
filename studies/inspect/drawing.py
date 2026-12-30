"""Original route diagram, CC BY 4.0. Drawing code SPDX-License-Identifier: MIT."""

from html import escape
from math import hypot
from pathlib import Path

from routes import APPROACH, AROUND, CHECK, EARLY, ITEM, LATE, OPEN, PRICE, Trial, point, view


PAPER = "#fbfaf6"
INK = "#162f45"
MUTED = "#415768"
EARTH = "#a83d09"
SEA = "#00665b"
LIGHT = "#dbf2eb"
WHITE = "#ffffff"


def svg():
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 956" '
        'width="1120" height="956" role="img" aria-labelledby="title desc">',
        '<title id="title">Two routes from item A to its price and Check</title>',
        '<desc id="desc">Both routes pass above six other items and turn down in the gap. '
        'Turn right early to see the whole price at step 31. A cursor with its active '
        'point at the top left can keep the price clear for 13 more steps to Check. '
        'With the active point in the top middle, no such route exists. For either cursor, '
        'turn lower down, see the price at step 36 and reach Check at step 37.</desc>',
        '<g font-family="Arial, sans-serif">',
    ]
    out = lines.append

    def text(x, y, label, size=20, color=INK, bold=False, center=False):
        weight = "bold" if bold else "normal"
        align = "middle" if center else "start"
        out(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" '
            f'font-weight="{weight}" text-anchor="{align}">{escape(label)}</text>')

    def box(x, y, w, h, fill, border="none", width=0, radius=0):
        if border != "none":
            box(x, y, w, h, border, radius=radius)
            x, y, w, h = x + width, y + width, w - 2*width, h - 2*width
            radius = max(0, radius - width)
        out(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}"/>')

    def dot(x, y, radius, color):
        out(f'<circle cx="{x}" cy="{y}" r="{radius}" fill="{color}"/>')

    def line(points, color, width, dashed=False):
        # Filled segments keep the thin crosses legible in rasterizers that drop strokes.
        for (x, y), (u, v) in zip(points, points[1:]):
            n = hypot(u-x, v-y)
            dx, dy = (u-x)/n, (v-y)/n
            a, b = dy*width/2, -dx*width/2
            for t in range(0, int(n), 16) if dashed else [0]:
                end = min(t + 10, n) if dashed else n
                l, r = x + dx*t, x + dx*end
                m, s = y + dy*t, y + dy*end
                vertices = [(l+a, m+b), (r+a, s+b), (r-a, s-b), (l-a, m-b)]
                coords = " ".join(f"{i:g},{j:g}" for i, j in vertices)
                out(f'<polygon points="{coords}" fill="{color}"/>')

    def cross(x, y):
        for d in (-1, 1):
            line([(x-6, y-6*d), (x+6, y+6*d)], MUTED, 3)

    def badge(x, y, num, color, r=14):
        dot(x, y, r, color)
        text(x, y+6, str(num), 18, WHITE, True, True)

    box(0, 0, 1120, 956, PAPER)
    text(36, 49, "Keep A open on the way to Check", 36, bold=True)
    text(36, 84, "Passing over another item replaces A. Both routes use the gap at the top.")
    ox, oy = 36, 112

    def board(rect, color, edge="none"):
        l, t, r, b = rect
        box(ox+8+l*4, oy+8+t*4, (r-l)*4, (b-t)*4, color, edge, 2)

    def locations(corners):
        return [(ox+8+16*x, oy+8+16*y) for x, y in corners]

    box(ox, oy, 624, 336, "#eff3f5", "#9aacb4", 2)
    dots = "".join(f"M{ox+7+x*16} {oy+7+y*16}h2v2h-2z" for x in range(39) for y in range(21))
    out(f'<path d="{dots}" fill="#bdcbd2"/>')
    for tile in OPEN:
        board(tile, MUTED, PAPER)
    board(PRICE, INK)
    board(CHECK, LIGHT, SEA)
    crop = view(point(*EARLY[-1]))
    l, t, r, b = [8+4*n+base for n, base in zip(crop, (ox, oy, ox, oy))]
    line([(l, t), (r, t), (r, b), (l, b), (l, t)], MUTED, 2)
    text(l+12, t+31, "View at 1", 20, INK, True)
    text(484, 289, "A  17", 24, WHITE, True, True)
    text(484, 338, "Check", 20, SEA, True, True)
    line(locations(APPROACH), INK, 6)
    line(locations(EARLY[-2:]), EARTH, 6)
    line(locations(LATE[-3:]), SEA, 6, dashed=True)
    board(ITEM, INK)
    text(140, 290, "A", 24, WHITE, True, True)
    dot(*locations(APPROACH)[-1], 7, INK)
    badge(*locations(EARLY)[-1], 1, EARTH)
    badge(*locations([(24, 12)])[0], 2, SEA)
    dot(*locations(LATE)[-1], 4, SEA)

    badge(709, 144, 1, EARTH)
    text(736, 152, "First look at step 31", 24, EARTH, True)
    text(695, 189, "Take the upper branch. The whole")
    text(695, 216, "price just fits in the enlarged view.")
    badge(709, 267, 2, SEA)
    text(736, 275, "First look at step 36", 24, SEA, True)
    text(695, 312, "Take the lower branch. Both cursors")
    text(695, 339, "reach Check one step later.")
    box(696, 389, 23, 23, MUTED)
    text(734, 408, "Other item")
    line([(36, 478), (1084, 478)], "#c1cdd2", 2)

    text(36, 522, "Can you keep the price clear from stop 1?", 31, bold=True)
    text(36, 557, "Each mark is a pointer position where the crop fits the price. The cursor itself can cover it.")
    for h, offset in enumerate((0, 550)):
        t = Trial(hotspot=h)
        ox2, oy2 = 59 + offset, 654
        text(36+offset, 610, ("Left hotspot", "Middle hotspot")[h], 25, bold=True)

        def xy(x, y):
            return ox2 + 34*(x-24), oy2 + 34*(y-7)

        box(ox2+17, oy2+153, 204, 68, LIGHT, SEA, 2, 7)
        if h == 0:
            line([xy(*p) for p in AROUND], EARTH, 5)
        for x in range(24, 32):
            for y in range(7, 14):
                u, v = xy(x, y)
                if not t.visible(point(x, y)):
                    cross(u, v)
                elif h == 0 and (y == 7 or (x == 31 and y <= 12) or (x, y) == (30, 12)):
                    dot(u, v, 6, EARTH)
                else:
                    dot(u, v, 6, INK)
        badge(ox2, oy2, 1, EARTH)
        badge(*xy(24, 12), 2, SEA)
        sx = 344 + offset
        for col in range(3):
            for row in range(2):
                box(sx + col*27, 637 + row*27, 25, 25, INK)
        dot(sx+12+27*h, 649, 7, WHITE)
        text(sx, 730, ("13 more steps", "No route")[h], 23, EARTH, True)
        text(sx, 768, ("The right edge", "Four rows block")[h])
        text(sx, 794, ("stays clear.", "the whole width.")[h])

    dot(44, 918, 6, INK)
    text(63, 925, "Clear price")
    cross(274, 918)
    text(293, 925, "Covered price")
    box(535, 907, 26, 21, LIGHT, SEA, 2, 3)
    text(577, 925, "Check area")
    box(800, 905, 25, 25, INK)
    dot(812, 917, 7, WHITE)
    text(840, 925, "Active point on cursor")
    out("</g></svg>")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    Path(__file__).with_name("routes.svg").write_text(svg(), encoding="utf-8", newline="\n")
