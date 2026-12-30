"""Original vector illustrations computed from the same geometry and pixel reads."""

from fractions import Fraction
from xml.sax.saxutils import escape

from edges import CAP, RAMPS, normalized_rate
from fixture import BOUNDED, CUT, DEPTHS, LANES, NARROW, SOURCES, Fixture
from follow import FULL
from raster import area, pixel_area, sample_grid, spans

INK = "#112f3c"
BODY = "#405d66"
GREEN = "#006959"
RED = "#ad411f"
PAPER = "#fbf9f2"
WASH = "#ebeee8"
GRID = "#c4cfca"
SEA = "#133f49"
BLUE = "#233954"
SHADE = "#172731"
COLD = "#56808a"
PALE = "#dce5e6"
GOLD = "#ffd278"
MINT = "#74ecd3"


class Canvas:
    def __init__(self, h, title, desc):
        self.parts = [
            '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" '
            f'width="1160" height="{h}" viewBox="0 0 1160 {h}">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
            f'<rect width="1160" height="{h}" fill="{PAPER}"/>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]

    def text(self, x, y, value, size=20, color=INK, bold=False, anchor="start"):
        self.parts.append(
            f'<text x="{x:.2f}" y="{y:.2f}" text-anchor="{anchor}" fill="{color}" '
            f'font-size="{size}" font-weight="{700 if bold else 400}">{escape(str(value))}</text>'
        )

    def mid(self, x, y, value, *style):
        self.text(x, y, value, *style, anchor="middle")

    def end(self, x, y, value, *style):
        self.text(x, y, value, *style, anchor="end")

    def box(self, x, y, w, h, color):
        self.parts.append(
            f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{color}"/>'
        )

    def path(self, points, color, stroke=2, dash="", fill="none"):
        d = "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in points)
        extra = f' stroke-dasharray="{dash}"' if dash else ""
        self.parts.append(
            f'<path d="{d}" stroke="{color}" stroke-width="{stroke}" fill="{fill}" '
            f'stroke-linejoin="round"{extra}/>'
        )

    def rule(self, x1, y1, x2, y2, *args):
        self.path(((x1, y1), (x2, y2)), *args)

    def dot(self, x, y, radius, color, border="none", stroke=0):
        self.parts.append(
            f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{radius}" fill="{color}" '
            f'stroke="{border}" stroke-width="{stroke}"/>'
        )

    def label(self, x, y, name, color, dash=""):
        self.rule(x, y - 6, x + 41, y - 6, color, 4, dash)
        self.text(x + 51, y, name, 18, color, True)

    def heading(self, n, qualifier, title):
        self.text(36, 40, f"SHARED VIEW   /   {n:02d}", 18, GREEN, True)
        self.end(1124, 40, qualifier, 18, BODY)
        self.text(36, 89, title, 38, INK, True)

    def finish(self):
        return "\n".join([*self.parts, "</g>", "</svg>", ""])


def glyph(c, x, y, z):
    """Different silhouettes encode depth even in grayscale."""
    if z == 2:
        c.dot(x, y, 12, SHADE, GOLD, 4)
        c.dot(x, y, 4, GOLD)
    elif z == 3:
        c.box(x - 12, y - 12, 24, 24, PAPER)
        c.box(x - 8, y - 8, 16, 16, SHADE)
        c.box(x - 3, y - 3, 6, 6, PAPER)
    else:
        c.path(
            [(x, y - 15), (x + 15, y), (x, y + 15), (x - 15, y), (x, y - 15)],
            MINT,
            4,
            "",
            SHADE,
        )
        c.dot(x, y, 4, MINT)


def signals():
    c = Canvas(
        842,
        "One signal per depth in each camera",
        "A projects the three signals to +24, 0 and −24 px. B projects them to −24, 0 "
        "and +24 px. Cutting at zero loses the near ring and repeats the far diamond. "
        "Below, the far chart coordinate crosses zero three times for the narrow cubic camera.",
    )
    c.heading(
        1,
        "Synthetic projections   /   center of the chart",
        "A near signal vanishes. A far one appears twice.",
    )
    c.text(36, 133, "Depth", 20, INK, True)
    c.text(36, 157, "Scroll", 17, BODY)
    lanes = {z: 191 + i * 67 for i, z in enumerate(DEPTHS)}
    for z, y in lanes.items():
        c.text(36, y + 3, f"{z} m", 24, INK, True)
        c.text(36, y + 26, f"{3 / z:g}×", 19, BODY)
        glyph(c, 129, y, z)
    for i, rule in enumerate((*SOURCES, CUT)):
        x0 = 177 + 322 * i
        cx = x0 + 151
        c.text(x0, 133, ("Camera A", "Camera B", "Hard cut")[i], 22, INK, True)
        c.end(x0 + 302, 133, ("keep left", "keep right", "A + B")[i], 18, BODY)
        c.box(x0, 147, 151, 237, SHADE if i == 1 else SEA)
        c.box(cx, 147, 151, 237, SHADE if i == 0 else BLUE)
        for a, label in ((-24, "−24"), (0, "0"), (24, "+24")):
            x = cx + a * 4
            c.rule(x, 155, x, 349, COLD if a else PALE, 1.5, "5 5" if not a else "")
            c.mid(x, 373, label, 18, PALE, True)
        for z, y in lanes.items():
            marks = Fixture(z).join(rule).contributions((0, LANES[z]))
            c.rule(x0 + 12, y, x0 + 290, y, COLD, 1)
            if not marks:
                c.box(cx - 56, y - 15, 112, 30, SHADE)
                c.mid(cx, y + 6, "no center", 18, GOLD, True)
            for mark in marks:
                glyph(c, cx + mark.position[0] * 4, y, z)
    c.text(36, 417, "The dashed line belongs to B.", 20, BODY)
    c.end(1124, 417, "Horizontal position in output pixels", 19, BODY)
    c.rule(36, 442, 1124, 442, GRID, 2)
    c.text(36, 488, "A smooth camera can draw three copies", 34, INK, True)
    c.text(36, 529, "Far layer · chart position (px)", 19, BODY, True)
    c.label(394, 529, "Linear 30", INK, "8 6")
    c.label(558, 529, "Cubic 30", RED)

    def screen(x, q):
        return 379 + x * 9.5, 651 - q * 13

    for q in (-6, -3, 0, 3, 6):
        x, y = screen(-32, q)
        c.end(x - 16, y + 6, str(q).replace("-", "−"), 17, BODY)
        c.rule(x, y, screen(32, q)[0], y, GRID if q else COLD, 1.5 if q else 2.5)
    for x in (-30, 0, 30):
        a, b = screen(x, 8)
        c.rule(a, b, a, screen(x, -8)[1], GRID, 1.5)
        c.mid(a, 781, str(x).replace("-", "−"), 18, BODY)
    for rule, color, dash in ((NARROW[0], INK, "8 6"), (NARROW[1], RED, "")):
        j = Fixture(6).join(rule)
        c.path((screen(x / 2, j.axis(x / 2)) for x in range(-64, 65)), color, 4, dash)
    for root in j.roots(0):
        x, y = screen(root, 0)
        c.dot(x, y, 8, PAPER, RED, 4)
        if root:
            c.rule(x, y + 11, x, screen(root, -8)[1], RED, 1.5, "4 5")
            c.mid(x, 781, f"{root:.1f}".replace("-", "−"), 18, RED, True)
    c.mid(379, 818, "Output position (px)", 19, BODY)
    c.box(733, 545, 391, 219, WASH)
    c.text(754, 577, "Ramp", 18, BODY, True)
    c.end(1001, 577, "Min slope", 18, BODY, True)
    c.end(1104, 577, "Copies", 18, BODY, True)
    for i, rule in enumerate((*NARROW, BOUNDED[1])):
        j = Fixture(6).join(rule)
        y = 625 + i * 55
        color = RED if i == 1 else INK
        c.rule(754, y - 34, 1104, y - 34, GRID, 1)
        c.text(754, y, f"{rule.kind.title()} {rule.half}", 21, color, True)
        c.end(1001, y, f"{j.min_slope:.1f}".replace("-", "−"), 21, color, True)
        c.end(1104, y, len(j.roots(0)), 21, color, True)
    c.text(735, 792, "Each zero crossing places a copy.", 19, INK, True)
    c.text(735, 818, "Ramp sizes are half-widths in pixels.", 18, BODY)
    return c.finish()


def phase():
    c = Canvas(
        828,
        "A stripe can fall between the samples",
        "The same 0.667 px stripe covers one pixel center on the integer grid and none "
        "after a half-pixel shift. At a scan radius of 80 px the cubic misses 181 positions. "
        "At 160 px all three joins miss exactly 192, for different reasons.",
    )
    c.heading(
        2,
        "Near layer   /   1 px stripe   /   cubic half-width 72 px",
        "One stripe can fall between the samples",
    )
    pieces = spans(Fixture(2).join(BOUNDED[1]), 0)
    for i, offset in enumerate((0, 0.5)):
        x0 = 36 + 556 * i
        cx = x0 + 266
        c.text(x0, 141, ("Integer centers", "Half-integer centers")[i], 22, INK, True)
        c.end(x0 + 532, 141, ("1 hit", "0 hits")[i], 22, GREEN if i == 0 else RED, True)
        c.box(x0, 157, 532, 154, SEA)
        for a, b in pieces:
            c.box(cx + 160 * a, 157, 160 * (b - a), 154, GOLD)
        for tick in range(-2, 3):
            x = tick + offset
            if abs(x + 0.5) < 1.55:
                p = cx + (x + 0.5) * 160
                c.rule(p, 157, p, 311, COLD, 2)
            if abs(x) < 1.55:
                p = cx + x * 160
                inside = any(a <= x < b for a, b in pieces)
                c.dot(p, 234, 10, INK if inside else SEA, INK if inside else PAPER, 3)
                if inside:
                    c.dot(p, 234, 3, GOLD)
                c.mid(p, 338, f"{x:g}".replace("-", "−"), 18, BODY)
        if i == 0:
            label = f"One pixel covers {area(pieces):.3f} px of the stripe."
        else:
            label = f"Two pixels each cover {pixel_area(pieces, 0.5):.3f} px."
        c.mid(cx, 373, label, 20, BODY)
    c.rule(36, 400, 1124, 400, GRID, 2)
    c.text(36, 446, "Widen the scan before counting misses", 34, INK, True)
    c.text(36, 488, "Empty positions", 19, BODY, True)
    c.label(243, 488, "Cut", BODY, "3 4")
    c.label(347, 488, "Linear 48", GREEN, "9 6")
    c.label(513, 488, "Cubic 72", RED)

    def plot(radius, count):
        return 86 + radius * 3.8, 724 - 1.025 * count

    for n in (0, 48, 96, 144, 192):
        x, y = plot(0, n)
        c.end(x - 15, y + 6, n, 18, BODY)
        c.rule(x, y, plot(160, n)[0], y, GRID, 1.4)
    for r in (0, 40, 80, 120, 160):
        x, y = plot(r, 0)
        c.rule(x, y, x, plot(r, 202)[1], GRID if r != 80 else COLD, 1.4, "4 4" if r == 80 else "")
        c.mid(x, 753, r, 18, BODY)
    c.box(743, 517, 381, 220, WASH)
    c.text(764, 550, "Range", 18, BODY, True)
    for x, radius in ((988, 80), (1104, 160)):
        c.end(x, 550, f"±{radius} px", 18, BODY, True)
    for i, (rule, color, label, dash) in enumerate(
        (
            (CUT, BODY, "Cut", "3 4"),
            (BOUNDED[0], GREEN, "Linear 48", "9 6"),
            (BOUNDED[1], RED, "Cubic 72", ""),
        )
    ):
        hits = sample_grid(rule, Fixture(2).delta, Fraction(1, 2), FULL, Fraction(1))
        lost = [abs(iq) for iq, indices in hits.items() if not indices]
        series = [sum(q <= r * 4 for q in lost) for r in range(161)]
        c.path((plot(r, n) for r, n in enumerate(series)), color, 4, dash)
        y = 599 + i * 54
        c.rule(764, y - 34, 1104, y - 34, GRID, 1)
        c.text(764, y, label, 21, color, True)
        for x, radius in ((988, 80), (1104, 160)):
            c.end(x, y, series[radius], 21, color, True)
    c.dot(*plot(80, series[80]), 6, PAPER, RED, 3)
    c.mid(390, 794, "Distance scanned on each side (px)", 19, BODY)
    c.text(744, 767, "Half-integer centers · 0.25 px steps", 19, BODY)
    c.text(744, 794, "The wider scan adds 11 cubic misses.", 19, INK, True)
    return c.finish()


def edges():
    c = Canvas(
        508,
        "How to ease the ends of a fixed-width join",
        "With 30 px of shift over a half-width of 72 px, linear stays below the "
        "0.5 budget but has a sudden jump at the edge. Cubic exceeds the budget. "
        "A linear center and two quadratic ends meet both conditions.",
    )
    shift = float(abs(Fixture(12, 2, 15).delta))
    c.heading(3, "30 px shift   /   half-width 72 px", "Where can the camera ease in?")
    c.text(36, 134, "Change in slope", 19, BODY, True)
    c.label(245, 134, "Linear", BODY, "8 6")
    c.label(390, 134, "Cubic", RED)
    c.label(526, 134, "Eased ends", GREEN)

    def plot(x, amount):
        return 100 + 7.08 * x, 414 - 364 * amount

    for n in (0, 0.25, 0.5, 0.625):
        x, y = plot(0, n)
        c.end(x - 15, y + 6, f"{n:g}", 18, BODY)
        c.rule(x, y, plot(84, n)[0], y, COLD if n == 0.5 else GRID, 1.6, "4 4" if n == 0.5 else "")
    for r in (0, 24, 48, 72):
        x, y = plot(r, 0)
        c.rule(x, y, x, plot(r, 0.66)[1], GRID, 1.5)
        c.mid(x, 444, r, 18, BODY)
    c.end(692, 232 - 9, "Limit", 18, BODY, True)
    c.box(740, 165, 384, 218, WASH)
    c.text(760, 199, "Ramp", 18, BODY, True)
    c.end(950, 199, "Peak", 18, BODY, True)
    c.end(1104, 199, "Edge jump", 18, BODY, True)
    for i, rule in enumerate(RAMPS):
        color, label = ((BODY, "Linear"), (RED, "Cubic"), (GREEN, "Eased ends"))[i]
        series = [normalized_rate(rule, x / CAP) * shift / CAP for x in range(CAP + 1)]
        c.path([plot(x, v) for x, v in enumerate(series)], color, 4, "8 6" if i == 0 else "")
        if series[-1]:
            c.dot(*plot(CAP, series[-1]), 6, PAPER, color, 3)
            c.path((plot(CAP, series[-1]), plot(CAP, 0)), color, 2, "3 5")
        y = 247 + i * 53
        c.rule(760, y - 34, 1104, y - 34, GRID, 1)
        c.text(760, y, label, 20, color, True)
        c.end(950, y, f"{max(series):.3f}", 20, color, True)
        c.end(1104, y, f"{series[-1]:.3f}" if series[-1] else "0", 20, color, True)
    c.dot(*plot(48, 0.5), 6, GREEN)
    c.dot(*plot(CAP, 0), 6, GREEN)
    c.mid(394, 482, "Distance from the split (px)", 19, BODY)
    c.text(741, 423, "The slope must change by at most", 20, BODY)
    c.text(741, 451, "0.5 and meet the outer camera", 20, BODY)
    c.text(741, 479, "without a jump at 72 px.", 20, BODY)
    return c.finish()


def drawings():
    return {"signals.svg": signals(), "phase.svg": phase(), "edges.svg": edges()}
