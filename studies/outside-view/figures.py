"""Two original diagrams. Use calculated distances and angle bounds throughout."""

from html import escape
from math import atan2, degrees

import optics as o

INK = "#142945"
PAPER = "#f1f5f5"
MUTED = "#3c5470"
WHITE = "#ffffff"
MINT = "#83edc8"
DARK = "#0d213b"
WIDTH = 1120


def n(x):
    return f"{x:.3f}".rstrip("0").rstrip(".")


class Page:
    def __init__(self, height, title, description, sub):
        self.lines = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{height}" viewBox="0 0 {WIDTH} {height}" role="img" aria-labelledby="name desc">',
            f'<title id="name">{escape(title)}</title>',
            f'<desc id="desc">{escape(description)}</desc>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.box(0, 0, WIDTH, height, PAPER)
        self.text(28, 48, title, 35, bold=True)
        self.text(29, 83, sub, 21, MUTED)

    def add(self, text):
        self.lines.append("  " + text)

    def text(self, x, y, label, size=20, color=INK, anchor="start", bold=False):
        weight = "bold" if bold else "normal"
        self.add(
            f'<text x="{n(x)}" y="{n(y)}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}">{escape(str(label))}</text>'
        )

    def box(self, x, y, w, h, color, radius=0):
        self.add(
            f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{radius}" fill="{color}"/>'
        )

    def dot(self, x, y, r, color):
        self.add(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{color}"/>')

    def path(self, d, color, stroke=0, dashes=""):
        style = (
            f'fill="none" stroke="{color}" stroke-width="{stroke}"' if stroke else f'fill="{color}"'
        )
        if dashes:
            style += f' stroke-dasharray="{dashes}"'
        self.add(f'<path d="{d}" {style}/>')

    def end(self):
        return "\n".join([*self.lines, "</g>", "</svg>", ""])


def sign(p, x, y, center):
    """Identical neighbor arrows in both layouts. Art stays inside the circular footprints."""
    direction = 1 if center else -1
    p.add(f'<g transform="translate({n(x)} {n(y)}) scale({direction} 1)">')
    p.dot(0, 0, 30, "#ffb451" if center else "#aed8fc")
    p.dot(0, 0, 25, "#ffd57c" if center else "#d8ecfd")
    p.path("M -17 -6 H 0 V -16 L 19 0 L 0 16 V 6 H -17 Z", DARK)
    p.add("</g>")


def pair():
    d = o.distance(o.SEATS_MM[0])
    x = o.EDGE
    gaze = o.look_points(x, d)
    spacing = o.PITCH
    gaps = tuple(map(o.degree, o.angles(x, d, spacing, spacing, spacing)))
    angle = o.degree(atan2(160, d))
    p = Page(
        612,
        "The same gap in pixels gives three angles",
        "At the same spacing, the left, right and vertical centers make different angles. "
        "Looking left of the beacon makes the row radial. Looking above makes the stack radial.",
        f"Neighbors stay {spacing} px from the beacon, center to center. Each disk is {2 * o.RADIUS} px wide.",
    )
    scale = 1.5
    gap = spacing * scale
    for column, title in enumerate(("Row", "Stack")):
        x0 = 24 + 548 * column
        cx = x0 + 524 - (o.WIDTH / 2 - x) * scale
        cy = 426
        edge = cx + (o.RIGHT + o.RADIUS - x) * scale
        p.box(x0, 109, 524, 438, DARK, 15)
        p.box(edge, 109, o.INSET * scale, 438, "#2c4768")
        p.box(edge, 109, 1.7, 438, "#b5c8e3")
        p.add(f'<g transform="translate({n(edge + 12)} 325) rotate(90)">')
        p.text(0, 0, f"{o.INSET} px inset", 18, WHITE, "middle")
        p.add("</g>")
        p.text(x0 + 26, 160, title, 31, WHITE, bold=True)
        for i, ((a, b), name) in enumerate(zip(gaze, ("A", "B"), strict=True)):
            px = cx + (a - x) * scale
            py = cy - b * scale
            p.path(f"M {n(px)} {n(py)} L {n(cx)} {n(cy)}", "#5d8f98", 2, "7 7")
            p.dot(px, py, 21, MINT)
            p.text(px, py + 7, name, 21, DARK, "middle", True)
            p.text(x0 + 28, 219 + 39 * i, name, 21, MINT, bold=True)
            p.text(x0 + 65, 219 + 39 * i, "Radial" if i == column else "Tangential", 22, WHITE)
        for j in (-1, 0, 1):
            sign(p, cx + (0 if column else j * gap), cy + (j * gap if column else 0), j == 0)
        if not column:
            y = cy + 55
            p.box(cx - gap, y, 2 * gap, 2, "#b6c8dc")
            for i in (-1, 0, 1):
                p.box(cx + i * gap - 1, y - 6, 2, 14, WHITE)
            for i in (0, 1):
                p.text(cx + (i - 0.5) * gap, y + 34, gaps[i], 19, WHITE, "middle", True)
        else:
            ax = cx - 55
            p.box(ax, cy - gap, 2, gap * 2, "#b6c8dc")
            for i in (-1, 0, 1):
                p.box(ax - 6, cy + i * gap - 1, 14, 2, WHITE)
            for i in (-1, 1):
                p.text(ax - 15, cy + i * gap / 2 + 7, gaps[2], 19, WHITE, "end", True)
    p.text(
        28,
        586,
        f"A and B are possible look points, each {angle} from the beacon at the 480 mm seat.",
        20,
        MUTED,
    )
    return p.end()


def clip():
    d = o.distance(720)
    positions = o.targets(90)
    start, end = positions[0], positions[-1]
    a, b = o.allowed(start, d), o.allowed(end, d)
    p = Page(
        472,
        "One angle cannot serve the whole approach",
        "All 61 frames have an interval. The first frame requires a larger angle than the last frame allows.",
        "At 720 mm with a 90° camera, every frame allows a match. No angle works throughout.",
    )

    def axis(value):
        return 246 + 5100 * (value - 1.46)

    p.box(24, 106, 1072, 317, WHITE, 14)
    lo = axis(degrees(b.high))
    hi = axis(degrees(a.low))
    p.box(lo, 126, hi - lo, 230, "#fff1da")
    for tick in range(146, 163, 2):
        px = axis(tick / 100)
        p.box(px, 126, 1.5, 230, "#dfe6ec")
        p.text(px, 393, f"{tick / 100:.2f}°", 18, MUTED, "middle")
    for index, (pos, y) in enumerate(((start, 193), (end, 316))):
        p.text(49, y - 2, ("Start", "End")[index], 24, bold=True)
        p.text(49, y + 26, f"x = {pos:.0f} px", 19, MUTED)
    p.text((lo + hi) / 2, 235, "No shared", 23, "#81441d", "middle", True)
    p.text((lo + hi) / 2, 264, "angle", 23, "#81441d", "middle", True)
    right = axis(1.62)
    height = 38
    p.box(hi, 193 - height / 2, right - hi, height, "#235a83")
    p.path(f"M {n(right - 1)} 174 l 20 19 l -20 19 Z", "#235a83")
    p.text(hi, 157, "From " + o.degree(a.low), 20, INK, bold=True)
    p.text((hi + right) / 2, 200, "to " + o.degree(a.high), 20, WHITE, "middle", True)
    left = axis(degrees(b.low))
    p.box(left, 316 - height / 2, lo - left, height, "#04745f")
    p.text(
        (left + lo) / 2, 282, f"{o.degree(b.low)} to {o.degree(b.high)}", 20, INK, "middle", True
    )
    p.text(
        28,
        455,
        "Angular center spacing at the eye. The first interval continues past the right edge of the plot.",
        20,
        MUTED,
    )
    return p.end()
