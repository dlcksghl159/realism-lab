"""Original diagrams drawn from the pinhole example and one scheduled trace."""

from math import dist, hypot
from xml.sax.saxutils import escape

from geometry import SHIFTS, alignment, minus
from measure import DEMO, signature
from replay import E, T, X, flags, run

PAPER = "#fbf8f0"
INK = "#152f38"
MUTED = "#435f66"
TEAL = "#006d61"
RUST = "#a54224"
MINT = "#72efd0"
GOLD = "#ffbf65"


class Drawing:
    def __init__(self, height, title, description):
        self.parts = [
            '<svg xmlns="http://www.w3.org/2000/svg" width="1080" '
            f'height="{height}" viewBox="0 0 1080 {height}" role="img" '
            'aria-labelledby="title description">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="description">{escape(description)}</desc>',
            f'<rect width="1080" height="{height}" fill="{PAPER}"/>',
            '<g font-family="Arial, sans-serif">',
        ]

    def text(self, x, y, value, size=20, color=INK, weight=400, align="start"):
        self.parts.append(
            f'<text x="{x:.2f}" y="{y:.2f}" font-size="{size}" font-weight="{weight}" '
            f'fill="{color}" text-anchor="{align}">{escape(str(value))}</text>'
        )

    def box(self, x, y, w, h, color, radius=0):
        self.parts.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" rx="{radius}"/>'
        )

    def line(self, a, b, color, width=2, dash=""):
        style = f' stroke-dasharray="{dash}"' if dash else ""
        self.parts.append(
            f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" '
            f'stroke="{color}" stroke-width="{width}"{style}/>'
        )

    def arrow(self, a, b, color):
        self.line(a, b, color, 2.5)
        dx, dy = b[0] - a[0], b[1] - a[1]
        scale = 1 / hypot(dx, dy)
        u, v = dx * scale, dy * scale
        for sign in (-1, 1):
            wing = b[0] - 13 * u + sign * 6 * v, b[1] - 13 * v - sign * 6 * u
            self.line(b, wing, color, 2.5)

    def dot(self, xy, radius, color, stroke="none", thickness=0):
        self.parts.append(
            f'<circle cx="{xy[0]:.2f}" cy="{xy[1]:.2f}" r="{radius}" '
            f'fill="{color}" stroke="{stroke}" stroke-width="{thickness}"/>'
        )

    def diamond(self, xy, color, r=12):
        x, y = xy
        self.parts.append(
            f'<path d="M{x:.2f} {y - r:.2f}l{r} {r} -{r} {r} -{r} -{r}Z" '
            f'fill="none" stroke="{color}" stroke-width="3"/>'
        )

    def finish(self):
        return "\n".join(self.parts + ["</g>", "</svg>", ""])


def registration():
    a, b = alignment(250, 60, SHIFTS[1])
    gap = dist(b.tip_pixel, b.guide_pixel)
    displacement = minus(b.tip, a.tip)
    d = Drawing(
        697,
        "The ring stays on the pen",
        "Two equal crops. The tip projects to the same point. Omitting the app offset "
        f"moves the estimated eye and pen by {1000 * dist(a.tip, b.tip):.0f} mm. "
        f"The room guide misses by {gap:.2f} pixels.",
    )
    d.text(36, 50, "The ring stays on the pen", 39, INK, 700)
    d.text(1044, 45, "SYNTHETIC   /   01", 18, TEAL, 700, "end")
    d.text(36, 88, "60° origin turn · 250 mm app offset", 22, MUTED)
    d.dot((613, 80), 11, "none", TEAL, 3)
    d.dot((613, 80), 3, TEAL)
    d.text(635, 87, "Pen tip", 21)
    d.diamond((808, 80), RUST, 10)
    d.text(831, 87, "Fixed room guide", 21)

    for x0, point, title in ((36, a, "A · Offset included"), (553, b, "B · Offset omitted")):
        d.box(x0, 114, 491, 232, INK, 9)
        for col in range(1, 10):
            d.line((x0 + col * 49, 162), (x0 + col * 49, 293), "#2e4b55", 1)
        for y in (176, 225, 274):
            d.line((x0 + 9, y), (x0 + 482, y), "#2e4b55", 1)
        d.text(x0 + 20, 147, title, 22, PAPER, 700)
        # Equal crops, same scale. Map (400, 300) to the upper left of each plot.
        tx, ty = point.tip_pixel
        gx, gy = point.guide_pixel
        tip = (x0 + tx - 400, 132 + ty - 300)
        marker = (x0 + gx - 400, 132 + gy - 300)
        if dist(tip, marker) > 1:
            d.line(marker, tip, PAPER, 2, "5 6")
        d.diamond(marker, GOLD, 14)
        d.dot(tip, 25, "none", MINT, 3)
        d.dot(tip, 4.5, MINT)
        for i in (-1, 1):
            d.line((tip[0] + i * 27, tip[1]), (tip[0] + i * 35, tip[1]), MINT, 3)
            d.line((tip[0], tip[1] + i * 27), (tip[0], tip[1] + i * 35), MINT, 3)
        d.text(x0 + 19, 326, f"Gap   {dist(tip, marker):.2f} px", 21, GOLD, 700)
        d.text(x0 + 470, 326, f"Tip   ({tx:.2f}, {ty:.2f})", 19, MINT, 400, "end")

    d.box(36, 371, 565, 295, "#e8eee9", 9)
    d.text(58, 409, "Estimated poses from above", 22, INK, 700)
    d.text(580, 408, "−Z right, +X down", 17, MUTED, 400, "end")

    def plan(p):
        return 221 - 560 * p[2], 451 + 560 * p[0]

    eye_a, eye_b = plan((0, 0, 0)), plan(displacement)
    tip_a, tip_b = plan(a.tip), plan(b.tip)
    d.line(eye_a, tip_a, TEAL, 3)
    d.line(eye_b, tip_b, RUST, 3, "9 6")
    d.arrow(eye_a, (eye_b[0] + 9, eye_b[1] - 5.2), MUTED)
    d.arrow(tip_a, (tip_b[0] + 9, tip_b[1] - 5.2), MUTED)
    for p, name, c, dx, dy in (
        (eye_a, "Eye A", TEAL, 10, -7),
        (eye_b, "Eye B", RUST, -25, 34),
        (tip_a, "Tip A", TEAL, -15, -25),
        (tip_b, "Tip B", RUST, 14, 16),
    ):
        d.dot(p, 6.5, c)
        d.text(p[0] + dx, p[1] + dy, name, 19, c, 700)
    d.diamond(tip_a, RUST, 15)

    d.text(635, 412, "A shared translation", 24, INK, 700)
    d.text(635, 472, f"{1000 * dist(a.tip, b.tip):.0f} mm", 48, RUST, 700)
    d.text(635, 511, f"{1000 * displacement[0]:.1f} mm right", 23, MUTED)
    d.text(635, 545, f"{1000 * displacement[2]:.1f} mm back", 23, MUTED)
    d.text(635, 601, "The eye and pen shift together.", 22)
    d.text(635, 634, "The room guide stays put.", 22)
    return d.finish()


def recovery():
    d = Drawing(
        693,
        "The ring returns before the room link",
        "At 130 ms a bearing is available without a view position. At 160 ms no "
        "packet arrives for the target. At 170 ms the ring is tracked. The room "
        "guide requires a new calibration at 180 ms. The last row shows the "
        "target that arrival order alone would select.",
    )
    d.text(36, 52, "The ring returns before the room link", 37, INK, 700)
    d.text(1044, 46, "SYNTHETIC   /   02", 18, TEAL, 700, "end")
    colors = {T: (TEAL, "#ffffff"), E: ("#ffce82", INK), X: ("#e4e9e7", MUTED)}
    for x, mark, name in ((36, T, "Tracked"), (230, E, "Estimated"), (455, X, "Unavailable")):
        bg, fg = colors[mark]
        d.box(x, 76, 34, 31, bg, 5)
        d.text(x + 17, 99, mark, 20, fg, 700, "middle")
        d.text(x + 44, 99, name)
    d.box(722, 76, 34, 31, "#e4e9e7", 5)
    d.text(739, 99, "×", 21, RUST, 700, "middle")
    d.text(766, 99, "No packet by cutoff")

    left, stride = 242, 62
    d.text(36, 155, "Target in ms", 19, INK, 700)
    for i, label in enumerate(("View position", "View rotation", "Hand position", "Hand rotation")):
        d.text(36, 197 + i * 39, label, 19)
    d.text(36, 363, "Room link", 19, INK, 700)
    for i, label in enumerate(("Tip ring", "Bearing only", "Tip in room", "Projected guide")):
        d.text(36, 415 + i * 39, label, 19, INK, 700)
    d.line((36, 559), (1044, 559), "#adbfbe")
    d.text(36, 593, "Last packet target", 19, INK, 700)
    d.text(36, 643, "The last row gives the target time of the last packet received.", 20)
    d.text(
        36,
        673,
        "Underlined cells point to an older target. The rows above use the requested target.",
        20,
        MUTED,
    )
    for begin, count, label, bg, fg in (
        (0, 3, "Initial", "#c5e2db", TEAL),
        (3, 9, "Unknown even after the second change", "#f5dfd5", RUST),
        (12, 1, "New", "#c5e2db", TEAL),
    ):
        x = left + begin * stride
        d.box(x, 339, count * stride - 4, 34, bg, 5)
        d.text(x + (count * stride - 4) / 2, 363, label, 18, fg, 700, "middle")

    frames = list(run(DEMO))[6:19]
    for i, frame in enumerate(frames):
        x = left + i * stride
        center = x + 29
        d.text(center, 155, frame.k * 10, 20, INK, 700, "middle")
        states = "".join(flags(DEMO, frame.k)) if frame.key is not None else "×" * 4
        states += signature(frame.choices["paired"][1])
        for j, state in enumerate(states):
            y = 173 + j * 39 if j < 4 else 391 + (j - 4) * 39
            bg, fg = colors.get(state, ("#e4e9e7", RUST))
            d.box(x, y, 58, 34, bg, 5)
            d.text(center, y + 24, state, 20, fg, 700, "middle")
        stamp = frame.choices["arrival"][0][0]
        old = stamp != 10 * frame.k
        if old:
            d.box(x, 569, 58, 34, "#f5dfd5", 5)
            d.line((center - 18, 598), (center + 18, 598), RUST)
        d.text(center, 593, stamp, 19, RUST if old else MUTED, 700 if old else 400, "middle")
    return d.finish()
