"""Original measured SVG plates. No external images, scripts or typefaces."""

from collections import defaultdict
from itertools import groupby
from xml.sax.saxutils import escape

from geometry import Card
from masks import vote
from motif import PAINT

PAPER = "#fbf6e9"
INK = "#102c38"
TEXT = "#415563"
LINE = "#c3cbbf"
TEAL = "#006c64"
RUST = "#ae421f"
YELLOW = "#f6a52e"
BACK = "#e5e3d8"
FRONT = "#143642"
MIDDLE = "#1b404c"


class Page:
    def __init__(self, number, height, title, description, subtitle):
        self.items = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="{height}" '
            f'viewBox="0 0 1280 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(description)}</desc>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.rect(0, 0, 1280, height, PAPER)
        self.registration(52, 36)
        self.text(82, 42, f"REALISM LAB    /    THREE SCREENS    /    0{number}", 18, TEAL, True)
        for i, colour in enumerate((INK, TEAL, RUST, YELLOW)):
            self.rect(1134 + 21 * i, 27, 19, 18, colour)
        self.registration(1228, 36)
        self.text(40, 99, title, 45, INK, True)
        self.text(40, 134, subtitle, 22, TEXT)

    def rect(self, x, y, w, h, fill):
        self.items.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>')

    def line(self, x0, y0, x1, y1, colour, width=2, dash=""):
        extra = f' stroke-dasharray="{dash}"' if dash else ""
        self.items.append(
            f'<path d="M{x0} {y0}L{x1} {y1}" fill="none" '
            f'stroke="{colour}" stroke-width="{width}"{extra}/>'
        )

    def dot(self, x, y, r, fill, stroke="none", width=0):
        self.items.append(
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{width}"/>'
        )

    def registration(self, x, y):
        self.dot(x, y, 8, "none", INK, 1.5)
        self.line(x - 12, y, x + 12, y, INK, 1.5)
        self.line(x, y - 12, x, y + 12, INK, 1.5)

    def text(self, x, y, words, size=20, colour=INK, bold=False, anchor="start"):
        self.items.append(
            f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" '
            f'fill="{colour}" font-weight="{700 if bold else 400}">'
            f"{escape(str(words))}</text>"
        )

    def mid(self, x, y, words, *style):
        self.text(x, y, words, *style, anchor="middle")

    def end(self, x, y, words, *style):
        self.text(x, y, words, *style, anchor="end")

    def finish(self):
        return "\n".join([*self.items, "</g>", "</svg>", ""])


def image_rows(art, z, p):
    """Centre crop of a 240 × 160 view. No part of the moth is clipped."""
    pixels = [["."] * 192 for _ in range(112)]
    for x, y, i, j in Card(z, 0, 0).samples(art):
        if not (24 <= x < 216 and 24 <= y < 136):
            raise ValueError("plate crop cuts through the moth")
        if not p or vote(x, y, i, j, p) == 1:
            pixels[y - 24][x - 24] = art[j][i]
    return pixels


def impression(page, x, y, art, z, p):
    page.rect(x, y, 384, 224, PAINT["."])
    if p:
        # Middle ink first, then front. Amber is drawn only in open samples.
        for b in range(4, 224, 8):
            page.rect(x, y + b, 384, 4, MIDDLE)
        for a in range(4, 384, 8):
            page.rect(x + a, y, 4, 224, FRONT)
    colours = defaultdict(list)
    visible = 0
    for row, cells in enumerate(image_rows(art, z, p)):
        a = 0
        for ink, group in groupby(cells):
            w = len(list(group))
            if ink != ".":
                colours[ink].append(f"M{x + 2 * a} {y + 2 * row}h{2 * w}v2h{-2 * w}z")
                visible += w
            a += w
    for ink, commands in colours.items():
        page.items.append(f'<path fill="{PAINT[ink]}" d="{"".join(commands)}"/>')
    return visible


def moth_plate(art, data):
    page = Page(
        1,
        824,
        "Pull back and the other moth disappears",
        "At depth 240, two-texel checks leave zero moth samples, three-texel checks leave "
        "1,010. At depth 360 the counts are 445 and zero. The target is 12.5 percent.",
        "The same painted cutout sits behind two striped masks. Only the rear checker size changes across A and B.",
    )
    for x, label in [
        (40, "Unscreened artwork"),
        (448, "A    /    2-texel squares"),
        (856, "B    /    3-texel squares"),
    ]:
        page.text(x, 181, label, 23, INK, True)
    observations = {(r["case"], r["p"]): r for r in data["observations"] if r["frame"] == 0}
    for z, y in ((240, 197), (360, 484)):
        page.items.append('<g shape-rendering="crispEdges">')
        area = impression(page, 40, y, art, z, 0)
        measured = {p: impression(page, x, y, art, z, p) for p, x in ((2, 448), (3, 856))}
        page.items.append("</g>")
        baseline = y + 256
        page.text(40, baseline, f"Depth {z}", 22, INK, True)
        page.end(424, baseline, f"{area:,} samples", 20, TEXT)
        for p, x in ((2, 448), (3, 856)):
            r = observations[f"flat-{z}", p]
            n = measured[p]
            if n != r["n001"] or area != r["n"]:
                raise RuntimeError("illustrated pixels disagree with stored view")
            colour = TEAL if n else RUST
            page.text(x, baseline, f"{n:,} visible", 22, colour, True)
            page.end(x + 384, baseline, f"{100 * n / area:.2f}%", 23, colour, True)
    page.line(40, 766, 1240, 766, LINE)
    page.text(40, 800, "Target    12.5% of the moth", 20, TEAL, True)
    page.end(
        1240, 800, "First pose at each depth. Same 192 × 112 crop, enlarged twice.", 20, TEXT
    )
    return page.finish()


def grid(page, x, y, bit):
    colours = {4: INK, 2: "#147c72", 1: YELLOW, 0: BACK}
    for j in range(4):
        for i in range(4):
            state = vote(i, j, i, j, 2)
            q = (
                (state & bit)
                if bit
                else (4 if state & 4 else 2 if state & 2 else 1 if state & 1 else 0)
            )
            page.rect(x + 44 * i, y + 44 * j, 41, 41, colours[q])


def registration_plate(data):
    page = Page(
        2,
        862,
        "Every pair passes, yet the amber layer vanishes",
        "Three half masks claim eight squares each. Every pair shares four. The rear misses "
        "all four openings at the first offset. Across 12 positions both checker sizes "
        "average 12.5 percent, but the two-texel checker reaches zero three times.",
        "Each mask keeps 8 of 16 samples. Every pair shares 4. The front and middle leave the top left open.",
    )
    for x, label, bit in (
        (79, "Front", 4),
        (369, "Middle", 2),
        (659, "Rear", 1),
        (1024, "Visible stack", 0),
    ):
        page.mid(x + 86, 190, label, 23, INK, True)
        grid(page, x, 209, bit)
    for x in (310, 600):
        page.line(x - 15, 295, x + 15, 295, TEXT, 4)
        page.line(x, 280, x, 310, TEXT, 4)
    page.line(899, 295, 956, 295, TEXT, 4)
    page.line(956, 295, 941, 281, TEXT, 4)
    page.line(956, 295, 941, 309, TEXT, 4)
    page.mid(165, 416, "8 kept", 21, TEXT)
    page.mid(455, 416, "8 kept", 21, TEXT)
    page.mid(745, 416, "8 kept", 21, TEXT)
    page.mid(1110, 416, "0 amber samples", 21, RUST, True)
    page.line(40, 448, 1240, 448, LINE)
    page.text(40, 496, "Rear share during a horizontal pan", 29, INK, True)
    page.dot(817, 489, 7, PAPER, RUST, 3)
    page.text(834, 496, "A    2 texels", 21, RUST, True)
    page.rect(1043, 482, 14, 14, TEAL)
    page.text(1068, 496, "B    3 texels", 21, TEAL, True)
    page.text(
        40,
        529,
        "All three layers fill a 12 × 12 test patch. Each step shifts the rear mask by one pixel.",
        20,
        TEXT,
    )
    for y, label in ((579, "25%"), (668, "12.5%"), (757, "0%")):
        page.end(108, y + 7, label, 20, TEXT)
        page.line(127, y, 1234, y, LINE, 1.5)

    def x(i):
        return 148 + 96 * i

    def y(v):
        return round(757 - 712 * v, 3)

    for i in range(12):
        page.mid(x(i), 792, i, 19, TEXT)
    for p in (2, 3):
        rows = [r for r in data["observations"] if r["case"] == "walk" and r["p"] == p]
        points = [(x(r["offset"]), y(r["n001"] / r["n"])) for r in rows]
        for a, b in zip(points, points[1:]):
            page.line(*a, *b, RUST if p == 2 else TEAL, 3.5, "" if p == 2 else "9 6")
        for px, py in points:
            if p == 2:
                page.dot(px, py, 10, PAPER, RUST, 3)
            else:
                page.rect(px - 5, py - 5, 10, 10, TEAL)
    page.mid(676, 830, "Horizontal offset in pixels", 20, TEXT)
    return page.finish()


def plates(art, data):
    return {"moth.svg": moth_plate(art, data), "registration.svg": registration_plate(data)}
