"""Original vector drawings generated from the scored trial coordinates."""

from html import escape
from math import hypot

import turn as sim

INK = "#142e47"
MUTED = "#395166"
PASS = "#006858"
MISS = "#ac351e"
RULE = "#cedbdc"
PAPER = "#f0f5f2"
WHITE = "#ffffff"
WIDTH = 1112


def number(x):
    return f"{float(x):.2f}".rstrip("0").rstrip(".")


class Page:
    def __init__(self, height, title, description):
        self.lines = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" width="{WIDTH}" height="{height}" role="img" aria-labelledby="title desc">',
            f'  <title id="title">{escape(title)}</title>',
            f'  <desc id="desc">{escape(description)}</desc>',
            f'  <rect width="{WIDTH}" height="{height}" fill="{PAPER}"/>',
            '  <g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.text(28, 44, title, size=31, heavy=True)

    def add(self, svg):
        self.lines.append(f"    {svg}")

    def text(self, x, y, label, size=19, color=INK, heavy=False, anchor="start"):
        weight = "bold" if heavy else "normal"
        self.add(
            f'<text x="{number(x)}" y="{number(y)}" font-size="{size}" font-weight="{weight}" '
            f'fill="{color}" text-anchor="{anchor}">{escape(label)}</text>'
        )

    def panel(self, x, y, w, h):
        self.add(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{WHITE}" stroke="{RULE}"/>'
        )

    def line(self, p, q, color=RULE, width=2, broken=False):
        x, y = p
        u, v = q
        dots = ' stroke-dasharray="6 6"' if broken else ""
        self.add(
            f'<line x1="{number(x)}" y1="{number(y)}" x2="{number(u)}" y2="{number(v)}" '
            f'stroke="{color}" stroke-width="{width}" stroke-linecap="round"{dots}/>'
        )

    def arrow(self, p, q, color, progress=1, width=5):
        self.line(p, q, color, width)
        x, y = p
        dx, dy = q[0] - x, q[1] - y
        length = hypot(dx, dy)
        x, y = x + dx * progress, y + dy * progress
        dx, dy = dx / length, dy / length
        for sign in (-1, 1):
            self.line(
                (x - 12 * dx + sign * 8 * dy, y - 12 * dy - sign * 8 * dx), (x, y), color, width
            )

    def circle(self, point, radius, fill, outline, width):
        x, y = point
        self.add(
            f'<circle cx="{number(x)}" cy="{number(y)}" r="{number(radius)}" '
            f'fill="{fill}" stroke="{outline}" stroke-width="{width}"/>'
        )

    def goal(self, point, radius):
        self.circle(point, radius, "#ddf4e9", PASS, 2.5)

    def start(self, point):
        self.circle(point, 6, WHITE, INK, 4)

    def result(self, point, passed):
        x, y = point
        if passed:
            self.circle(point, 11, PASS, WHITE, 2)
            self.line((x - 5, y), (x - 1, y + 4), WHITE, 2.8)
            self.line((x - 1, y + 4), (x + 5, y - 4), WHITE, 2.8)
        else:
            self.circle(point, 12, WHITE, WHITE, 1)
            for s in (-1, 1):
                self.line((x - 7, y - 7 * s), (x + 7, y + 7 * s), MISS, 4.5)

    def finish(self):
        return "\n".join([*self.lines, "  </g>", "</svg>", ""])


def gates():
    case = sim.Case(sim.HALVES[7], (False, True), (1, 1))
    targets = sim.goals(case)
    page = Page(
        440,
        "The average improves. Both couriers miss.",
        "A 2D replay. With the older heading one courier arrives. Sharing the halfway heading "
        "lowers the mean squared error from 18 to 10 but both miss. Each keeping its own heading brings both home.",
    )
    page.text(28, 78, "One holds right through a 73.7° turn. The other starts after it.", 20, MUTED)
    page.goal((775, 71), 10)
    page.text(793, 78, "Gate", 18)
    page.result((890, 71), True)
    page.text(908, 78, "Hit", 18)
    page.result((992, 71), False)
    page.text(1010, 78, "Miss", 18)
    panels = (
        ("First", "Keep the older heading"),
        ("Half", "Split the angle"),
        ("Own", "Keep separate headings"),
    )
    for i, (method, label) in enumerate(panels):
        left = 24 + 360 * i
        page.panel(left, 103, 344, 315)
        page.text(left + 19, 138, label, 23, INK, True)
        page.line((left + 20, 157), (left + 324, 157))
        actual = sim.drive(case, method)
        got = sim.hits(actual, targets)
        mse = sum(sim.dist2(p, q) for p, q in zip(actual, targets, strict=True)) / 2

        def place(pos, left=left):
            x, y = sim.project(pos, case.right, False)
            return left + 31 + 0.8 * (float(x) - 340), 180 + 0.8 * (float(y) - 245)

        for role, age in enumerate(("Held", "Fresh")):
            start, goal, end = map(place, (sim.ORIGINS[role], targets[role], actual[role]))
            page.text(start[0] - 16, start[1] - 17, age, 17, MUTED, True)
            page.line(start, goal, "#67847d", 2, True)
            page.goal(goal, 20)
            page.arrow(start, end, INK, 0.53)
            page.start(start)
            page.result(end, got[role])
        page.line((left + 20, 369), (left + 324, 369))
        page.text(left + 19, 399, f"{sum(got)} of 2", 21, PASS if all(got) else MISS, True)
        page.text(left + 325, 399, f"Mean squared error {number(mse)}", 18, INK, False, "end")
    return page.finish()


def drift():
    half = sim.HALVES[9]
    right = sim.rotation(half)
    page = Page(
        404,
        "A held right input can drift left in perspective",
        "After an 87.2 degree turn, both chart traces advance 4.88 pixels horizontally. "
        "On the 3D floor the first moves 16.44 pixels right and the second moves 6.15 pixels left.",
    )
    page.text(
        28,
        78,
        "The same five-unit step after an 87.2° turn. Starts aligned, both axes at the same scale.",
        20,
        MUTED,
    )
    scale = 1.45
    for j, (perspective, title) in enumerate(((False, "2D chart"), (True, "3D floor"))):
        left = 24 + 540 * j
        page.panel(left, 103, 524, 280)
        page.text(left + 20, 138, title, 23, INK, True)
        page.line((left + 20, 157), (left + 504, 157))
        for role, start in enumerate(sim.ORIGINS):
            case = sim.Case(half, (role == 1, role == 0), (1, 1))
            end = sim.drive(case, "Own")[role]
            before = sim.project(start, right, perspective)
            after = sim.project(end, right, perspective)
            dx, dy = [float(b - a) for a, b in zip(before, after, strict=True)]
            x0, y0 = left + 69 + 247 * role, 192
            color = MISS if dx < 0 else PASS
            page.line((x0, 174), (x0, 363), "#738594", 2, True)
            page.arrow((x0, y0), (x0 + scale * dx, y0 + scale * dy), color)
            page.start((x0, y0))
            page.text(x0 + 56, 228, f"z = {start[1]:+d}".replace("-", "\N{MINUS SIGN}"), 19, MUTED)
            page.text(x0 + 56, 265, f"{dx:+.2f} px".replace("-", "\N{MINUS SIGN}"), 25, color, True)
            page.text(x0 + 56, 292, "horizontal", 18, MUTED)
    return page.finish()
