"""Draw the return to one bin and the room left by the opposite approaches."""

from html import escape

import crop as c

PAPER = "#fcf9f1"
INK = "#143a3c"
FAINT = "#536765"
FLOOR = "#153638"
TEAL = "#286257"
FILL = "#a6e7ca"
SUN = "#ffda74"
RED = "#b83e22"
LOSS = "#ef7951"


def number(x):
    return f"{x:g}"


class Drawing:
    def __init__(
        self,
        height=740,
        title="Returning to the same bin",
        desc="On return from the left, the right end of the row is cut. On return from the right, the left end is cut. A stack fits both crops. Approaching along a column reverses the result.",
    ):
        self.lines = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 {height}" width="1160" height="{height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.rect(0, 0, 1160, height, PAPER)

    def poly(self, points, color):
        vertices = " ".join(f"{number(x)},{number(y)}" for x, y in points)
        self.lines.append(f'<polygon points="{vertices}" fill="{color}"/>')

    def rect(self, x, y, w, h, color, radius=0):
        self.lines.append(
            f'<rect x="{number(x)}" y="{number(y)}" width="{number(w)}" height="{number(h)}" rx="{radius}" fill="{color}"/>'
        )

    def text(self, x, y, text, size, color=INK, weight=700, anchor="middle"):
        self.lines.append(
            f'<text x="{number(x)}" y="{number(y)}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(text)}</text>'
        )

    def begin(self, x, y, scale=1.5):
        self.lines.append(f'<g transform="translate({number(x)} {number(y)}) scale({scale})">')

    def end(self):
        self.lines.append("</g>")


def bin_front(d, x, y):
    # Handmade bins in the same world grid in both crops.
    d.rect(x - 18, y - 13, 36, 28, "#102b2f", 3)
    d.rect(x - 18, y - 15, 36, 26, "#437071", 3)
    d.rect(x - 16, y - 13, 32, 22, "#254e4e", 2)
    d.rect(x - 13, y - 11, 26, 13, "#2f5b57", 2)
    d.rect(x - 5, y + 3, 10, 3, "#72938a", 1)


def cells(d, x, y, layout):
    w, h = c.CELL
    for i, label in enumerate(("A-17", "× 24")):
        u, v = (x + i * w, y) if layout == "row" else (x, y + i * h)
        d.rect(u, v, w, h, INK)
        d.rect(u + 1, v + 1, w - 2, h - 2, SUN if i == 0 else FILL, 2)
        d.text(u + w / 2, v + 18, label, 17)


def returned(d, route, origin, title):
    stop = c.inspect("board", route, "row", "edge")[1]
    left, top, _, _ = stop.view
    d.text(origin + 240, 86, title, 22)
    d.begin(origin, 104)
    d.rect(0, 0, *stop.view.size, FLOOR)
    for x in range(0, 961, 48):
        if -18 < x - left < 338:
            for y in (210, 332):
                bin_front(d, x - left, y - top)
    # The frame is the same before the final crop, including the inactive bins.
    for y in (55, 127):
        d.rect(0, y, 320, 1, "#46716b")
    for x in range(0, 950, 16):
        if 0 <= x - left <= 312:
            d.rect(x - left, 89, 8, 2, "#668b7a")
    for r in c.ROUTES[:2]:
        x = r.board[0] - left
        if 18 <= x <= 302:
            bin_front(d, x, 90)
    mx, my = stop.marker.left - left, stop.marker.top - top
    d.rect(mx, my, *stop.marker.size, SUN, 2)
    d.rect(mx + 3, my + 3, 10, 10, INK, 1)
    d.rect(mx + 6, my + 6, 4, 4, SUN)
    cells(d, stop.label.left - left, stop.label.top - top, "row")
    # Draw the union of all intersecting shapes, including partly visible bins.
    # Opaque paper cuts both edges back to the actual source rectangle.
    missing = max(stop.view.losses(stop.label))
    side = 320 if stop.pan[0] > 0 else 0
    d.rect(-36, 0, 36, 180, PAPER)
    d.rect(320, 0, 36, 180, PAPER)
    d.rect(side if side else -3, stop.label.top - top - 4, 3, c.CELL[1] + 8, LOSS)
    d.end()
    where = "right" if side else "left"
    d.text(origin + 240, 405, f"{missing} px missing on the {where}", 21, RED)


def compare(d, origin, axis):
    routes = c.ROUTES[:2] if axis == 0 else c.ROUTES[2:]
    views = [c.inspect("board", r, "row", "edge")[1].view for r in routes]
    span = c.intersection(*views).size[axis]
    title = "Across" if axis == 0 else "Up or down"
    dim = "wide" if axis == 0 else "high"
    d.text(origin + 240, 504, f"{title}  ·  {span} px {dim}", 22, TEAL)
    for i, layout in enumerate(c.LAYOUTS):
        stop = c.inspect("board", routes[0], layout, "edge")[1]
        w, h = stop.label.size
        x = origin + 114 + i * 252
        d.begin(x, 596)
        d.rect(-76, -44, 152, 88, "#e3e6e0", 5)
        if axis == 0:
            d.rect(-span / 2, -44, span, 88, "#84afaa")
        else:
            d.rect(-76, -span / 2, 152, span, "#84afaa")
        cells(d, -w / 2, -h / 2, layout)
        loss = max(stop.view.losses(stop.label))
        if loss:
            for side in (-1, 1):
                if axis == 0:
                    d.rect(-w / 2 if side < 0 else w / 2 - loss, -h / 2, loss, h, LOSS)
                else:
                    d.rect(-w / 2, -h / 2 if side < 0 else h / 2 - loss, w, loss, LOSS)
        d.end()
        label = f"{layout.title()} fits" if not loss else f"{layout.title()} loses {loss} px"
        d.text(x, 695, label, 21, TEAL if not loss else RED)


def scene():
    d = Drawing()
    d.text(580, 45, "Return to the same bin", 32)
    returned(d, c.ROUTES[0], 52, "From the left")
    returned(d, c.ROUTES[1], 628, "From the right")
    d.rect(52, 431, 1056, 2, "#cdd5cc")
    d.text(580, 468, "What fits in the overlap of opposite views?", 25)
    compare(d, 52, 0)
    compare(d, 628, 1)
    d.text(
        580,
        727,
        "Teal marks the shared span. Orange shows the two possible cuts, one per approach.",
        18,
        FAINT,
        400,
    )
    return "\n".join([*d.lines, "</g>", "</svg>", ""])


def shelf_bin(d, anchor):
    """Project an illustrative open bin around its measured front center."""
    x, y, z = anchor

    def point(u, v, depth=0):
        return (480 + 432 * (x + u) / (z + depth), 270 - 432 * (y + v) / (z + depth))

    corners = [(-1, 0.75), (1, 0.75), (1, -0.75), (-1, -0.75)]
    front = [point(u, v) for u, v in corners]
    back = [point(u, v, 1.5) for u, v in corners]
    for i in [0, 1, 2, 3]:
        j = (i + 1) % 4
        d.poly([back[i], back[j], front[j], front[i]], "#3a686b" if i % 2 == 0 else "#2a5458")
    d.poly(front, "#527b78")
    d.poly([point(u * 0.89, v * 0.82) for u, v in corners], "#24484a")
    d.poly([point(u * 0.3, v * 0.09 - 0.42) for u, v in corners], "#779588")


def views():
    d = Drawing(
        450,
        "Four returns to one position",
        "The two horizontal views share a tall narrow strip on the board. The two vertical views share a narrow horizontal strip on the projected shelf. Both routes run on both scenes.",
    )
    for scene, base, heading, routes in (
        ("board", 52, "Across the board", c.ROUTES[:2]),
        ("shelf", 628, "Down or up the shelf", c.ROUTES[2:]),
    ):
        d.text(base + 240, 45, heading, 26)
        d.begin(base, 68, 0.5)
        d.rect(0, 0, 960, 540, FLOOR)
        if scene == "board":
            for i in range(1, 10):
                for j in range(5):
                    x, y = 96 * i, 54 + j * 108
                    d.begin(x, y, 1.9)
                    bin_front(d, 0, 0)
                    d.end()
        else:
            for anchor in (
                (0, 0, 10),
                *(r.shelf for r in c.ROUTES),
                (-6, 3, 12),
                (6, 3, 12),
                (-4, -2, 8),
                (4, -2, 8),
            ):
                shelf_bin(d, anchor)

        crops = [c.inspect(scene, r, "row", "edge")[1].view for r in routes]
        overlap = c.intersection(*crops)
        d.rect(overlap.left, overlap.top, *overlap.size, "#42796c")
        for view, tone in zip(crops, (FILL, "#f8a881"), strict=True):
            d.lines.append(
                f'<rect x="{view.left}" y="{view.top}" width="320" height="180" fill="none" stroke="{tone}" stroke-width="5"/>'
            )
        for r in routes:
            x, y = r.board if scene == "board" else c.project(r.shelf)
            d.rect(x - 8, y - 8, 16, 16, "#ebf3ee", 2)
        d.rect(472, 262, 16, 16, SUN, 2)
        d.end()
        w, h = overlap.size
        d.text(base + 240, 375, f"Overlap  ·  {w} × {h} px", 22, TEAL)
    d.text(
        580,
        422,
        "White squares mark the distant stops. The outlines show the two crops after returning to gold.",
        19,
        FAINT,
        400,
    )
    return "\n".join([*d.lines, "</g>", "</svg>", ""])
