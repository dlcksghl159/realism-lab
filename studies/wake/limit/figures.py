"""Original SVGs from the retained measurements. No browser, fonts or image assets."""

from math import hypot, sqrt
from xml.sax.saxutils import escape

PAPER = "#fbf9f2"
INK = "#122f3d"
SUB = "#46606a"
SEA = "#113648"
TIDE = "#275164"
FOG = "#d5e3e5"
MINT = "#73ead9"
GOLD = "#ffc575"
PINK = "#ffa28c"
TEAL = "#00685e"
RED = "#a33c20"
LINE = "#c8d1cb"


class Chart:
    def __init__(self, height, title, desc, n, context):
        self.body = [
            '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" '
            f'width="1160" height="{height}" viewBox="0 0 1160 {height}">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
            f'<rect width="1160" height="{height}" fill="{PAPER}"/>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.text(36, 40, f"WAKE   /   PENNANT   /   {n:02d}", 18, TEAL, True)
        self.end(1124, 40, context, 18, SUB)
        self.text(36, 89, title, 38, INK, True)

    def text(self, x, y, value, size=20, color=INK, bold=False, align="start"):
        self.body.append(
            f'<text x="{x:.2f}" y="{y:.2f}" font-size="{size}" font-weight="{700 if bold else 400}" '
            f'text-anchor="{align}" fill="{color}">{escape(str(value))}</text>'
        )

    def mid(self, x, y, value, *style):
        self.text(x, y, value, *style, align="middle")

    def end(self, x, y, value, *style):
        self.text(x, y, value, *style, align="end")

    def box(self, x, y, w, h, color):
        self.body.append(
            f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{color}"/>'
        )

    def path(self, points, color, stroke=2, dash=""):
        d = "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in points)
        extra = f' stroke-dasharray="{dash}"' if dash else ""
        self.body.append(
            f'<path d="{d}" stroke="{color}" stroke-linejoin="round" '
            f'stroke-width="{stroke}" fill="none"{extra}/>'
        )

    def line(self, x0, y0, x1, y1, *args):
        self.path([(x0, y0), (x1, y1)], *args)

    def disk(self, x, y, r, color, edge="none", width=0):
        self.body.append(
            f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="{color}" '
            f'stroke="{edge}" stroke-width="{width}"/>'
        )

    def cross(self, x, y, r, color):
        self.line(x - r, y, x + r, y, color, 4)
        self.line(x, y - r, x, y + r, color, 4)

    def diamond(self, x, y, r, color):
        self.path([(x, y - r), (x + r, y), (x, y + r), (x - r, y), (x, y - r)], color, 3.5)

    def arrow(self, x0, y0, x1, y1, color, width=2.5):
        self.line(x0, y0, x1, y1, color, width)
        d = hypot(x1 - x0, y1 - y0)
        dx, dy = (x1 - x0) / d, (y1 - y0) / d
        for s in (-1, 1):
            self.line(x1, y1, x1 - 11 * dx + s * 5 * dy, y1 - 11 * dy - s * 5 * dx, color, width)

    def finish(self):
        return "\n".join([*self.body, "</g>", "</svg>", ""])


def pilot(table):
    return [r for r in table if (r["s"], r["cross"], r["hz"]) == (90, 60, 60)]


def readout(data):
    c = Chart(
        795,
        "Same pennant. Different reference.",
        "At tick 209 the displayed B tip is 33.83 mm from Wake’s reference and 120.51 mm "
        "from the spring integration. Whole-loop RMS distances are 12.55 and 25.12 mm. "
        "B is closer than A to all three tested references.",
        1,
        "90% steepness   /   60° crossing   /   60 Hz",
    )
    pose = data["pose"]
    r = data["pilot"][pose[0]["i"]]

    def project(p, name):
        return 80 + 900 * (p[name + "_x"] - r["pin_x"]), 318 - 900 * (p[name + "_y"] - r["pin_y"])

    c.box(36, 118, 751, 297, SEA)
    for j in range(8):
        c.line(80 + 90 * j, 136, 80 + 90 * j, 397, TIDE, 1.5)
    for j in (-1, 0, 1):
        c.line(56, 318 - 90 * j, 767, 318 - 90 * j, TIDE, 1.5)
    c.box(54, 134, 281, 37, SEA)
    c.text(62, 159, f"Side view   /   {r['i'] / 60:.3f} s", 21, PAPER, True)
    c.line(80, 318, 80, 362, FOG, 6)
    for label, color, dash in (("A", GOLD, "10 7"), ("B", MINT, "")):
        points = [project(p, label) for p in pose]
        c.path(points, color, 4, dash)
        for x, y in points[1:-1]:
            c.disk(x, y, 5, SEA, color, 2.5)
        x, y = points[-1]
        c.disk(x, y, 8, SEA if label == "A" else color, color, 3)
        c.text(x + 17, y + 8, label, 23, color, True)
    c.disk(80, 318, 9, SEA, PAPER, 4)
    c.text(60, 292, "Pin", 17, FOG, True)
    x, y = project(pose[-1], "R")
    c.cross(x, y, 10, PAPER)
    c.text(x + 16, y - 2, "R", 22, PAPER, True)
    x, y = project(r, "T")
    c.diamond(x, y, 11, PINK)
    c.mid(x, y - 21, "T", 22, PINK, True)
    c.line(80, 382, 170, 382, FOG, 2)
    for xx in (80, 170):
        c.line(xx, 377, xx, 387, FOG, 2)
    c.text(184, 389, "10 cm", 18, FOG)
    c.end(758, 389, "X and Y at equal scale", 18, FOG)
    c.text(814, 146, "At this instant", 24, INK, True)
    c.text(814, 183, "B to the displayed cross R", 20, SUB)
    c.text(814, 226, f"{r['B_R']:.2f} mm", 34, TEAL, True)
    c.line(814, 247, 1124, 247, LINE, 1.5)
    c.text(814, 282, "B to the spring tip T", 20, SUB)
    c.text(814, 325, f"{r['B_T']:.2f} mm", 34, RED, True)
    c.text(814, 370, "The gaps include depth.", 19, SUB)
    c.text(814, 396, "The drawing shows a side view.", 19, SUB)
    c.text(36, 468, "Over 480 ticks, B stays closer", 32, INK, True)
    c.end(1124, 466, "Root mean square tip distance", 20, SUB)
    rows = pilot(data["scores"])
    x0 = 257

    def axis(mm):
        return x0 + mm * 9.65

    for i in range(0, 61, 10):
        c.line(axis(i), 536, axis(i), 737, LINE, 1.5)
        c.mid(axis(i), 767, i, 17, SUB)
    c.line(axis(14.4), 531, axis(14.4), 738, RED, 2, "5 4")
    c.mid(axis(14.4), 517, "14.4 mm example limit", 18, RED, True)
    c.text(36, 519, "Target", 19, SUB, True)
    c.end(974, 519, "A (mm)", 19, RED, True)
    c.end(1124, 519, "B (mm)", 19, TEAL, True)
    for j, (row, name) in enumerate(zip(rows, ("36 × 2", "144 × 4", "Spring forces"))):
        y = 566 + j * 70
        c.text(36, y + 7, row["target"], 22, INK, True)
        c.text(76, y + 7, name, 21, INK, True)
        for label, dy, color, dash in (("A", -8, RED, "10 6"), ("B", 8, TEAL, "")):
            x = axis(row[label])
            c.line(x0, y + dy, x, y + dy, color, 4, dash)
            c.disk(x, y + dy, 6, PAPER if label == "A" else color, color, 3)
            c.end(974 if label == "A" else 1124, y + 8, f"{row[label]:.2f}", 22, color, True)
    return c.finish()


def margin(data):
    c = Chart(
        579,
        "How far can the reference move?",
        "The RMS distance from R to the boundary where A and B tie is 25.94 mm. "
        "A shift of 16.02 mm in any direction stays on B’s side. The circle is a "
        "slice of the possible shifts and does not plot another measured target.",
        2,
        "Pilot   /   480 positions per trace   /   RMS in mm",
    )
    r, _, t = pilot(data["scores"])
    panel = pilot(data["panel"])[0]
    d = panel["AB"] / 2
    m = r["margin"]
    h = sqrt(r["B"] ** 2 - (m - d) ** 2)
    cx, cy, scale = 319, 398, 10
    ax, bx = cx - scale * d, cx + scale * d
    x, y = cx + scale * m, cy - scale * h
    radius = panel["RT"] * scale
    c.box(36, 121, 724, 365, SEA)
    c.disk(x, y, radius, "#17515c", MINT, 2.5)
    c.line(cx, 135, cx, 472, PAPER, 2, "7 6")
    c.mid(159, 163, "A closer", 20, GOLD, True)
    c.mid(398, 163, "B closer", 20, MINT, True)
    c.line(67, cy, 732, cy, "#668994", 1.5)
    c.path([(ax, cy), (x, y), (bx, cy)], "#95b8bb", 2)
    c.line(ax, cy, bx, cy, FOG, 2.5)
    c.arrow(x - 4, y, cx + 3, y, PAPER)
    c.line(x - radius, y - 7, x - radius, y + 8, MINT, 3)
    c.mid(x - 77, y - 15, f"{m:.2f} mm to a tie", 18, PAPER, True)
    c.disk(ax, cy, 8, SEA, GOLD, 3.5)
    c.disk(bx, cy, 8, MINT)
    c.mid(ax, cy + 37, "A", 23, GOLD, True)
    c.mid(bx, cy + 37, "B", 23, MINT, True)
    c.box(cx - 21, cy + 16, 42, 29, SEA)
    c.mid(cx, cy + 37, "Tie", 18, PAPER, True)
    c.cross(x, y, 10, PAPER)
    c.text(x + 19, y + 7, "R", 23, PAPER, True)
    c.text(790, 155, "From R to the tie", 20, SUB)
    c.text(790, 192, f"{m:.2f} mm", 29, INK, True)
    c.text(790, 238, "Measured shift from R to T", 20, SUB)
    c.text(790, 275, f"{panel['RT']:.2f} mm", 29, TEAL, True)
    c.line(790, 297, 1123, 297, LINE, 2)
    c.text(790, 335, "Clearance in the worst direction", 19, SUB)
    c.text(790, 372, f"{m - panel['RT']:.2f} mm", 29, INK, True)
    c.text(790, 420, "Actual distance from T to the tie", 19, SUB)
    c.text(790, 457, f"{t['margin']:.2f} mm", 29, TEAL, True)
    c.text(
        36,
        525,
        "Each point represents an entire trajectory. The circle shows a slice through all possible shifts of this size.",
        20,
        INK,
    )
    c.text(
        36,
        553,
        "Even the shortest route to the tie line exceeds this distance. Every shift of this size keeps B closer.",
        20,
        INK,
    )
    return c.finish()


def steps(data):
    c = Chart(
        599,
        "The largest miss falls while RMS rises",
        "At 90 Hz, increasing the step count from 144 to 288 raises RMS from 7.66 "
        "to 8.11 mm. The peak falls from 47.40 to 40.47 mm. Further refinements "
        "decrease both measures.",
        3,
        "90% steepness   /   60° crossing   /   90 Hz",
    )
    rows = [r for r in data["deep"] if r["hz"] == 90]
    for i, (label, name, unit, color) in enumerate(
        (("to_Q", "RMS distance", 2, RED), ("peak_Q", "Largest tick distance", 10, TEAL))
    ):
        x0 = 85 + 555 * i
        c.text(x0 - 47, 148, name + " (mm)", 22, INK, True)
        for n in range(6):
            y = 442 - 50 * n
            c.end(x0 - 14, y + 6, n * unit, 17, SUB)
            c.line(x0, y, x0 + 462, y, LINE, 1.5)
        pts = []
        for j, row in enumerate(rows):
            x = x0 + 20 + j * 105
            y = 442 - 50 * row[label] / unit
            pts.append((x, y))
            c.mid(x, 473, f"{row['steps']:,}", 18, SUB)
            c.mid(x, y - 18, f"{row[label]:.2f}", 18, color, True)
        c.path(pts, color, 4)
        for j, (x, y) in enumerate(pts):
            c.disk(x, y, 7, color if j == 1 else PAPER, color, 3)
        c.mid(x0 + 232, 511, "Substeps per tick", 20, SUB)
    c.line(36, 533, 1124, 533, LINE, 2)
    c.text(
        36,
        571,
        "Four passes per substep. Both panels use the same spring trajectory at 23,040 steps per second.",
        20,
        INK,
    )
    return c.finish()


def drawings(data):
    return {"readout.svg": readout(data), "margin.svg": margin(data), "steps.svg": steps(data)}
