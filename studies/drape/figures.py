"""Draw the sampled responses and the three-mark failure as accessible SVG."""

from html import escape

from cloth import COUNT, SIDE, bow

PAPER = "#f3efe5"
CARD = "#fffdf7"
INK = "#143942"
MUTED = "#47646a"
TEAL = "#007369"
GOLD = "#ad490e"
HAIR = "#d7ded8"


class Plot:
    def __init__(self, h, title, desc):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="{h}" '
            f'viewBox="0 0 1060 {h}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
            f'<rect width="1060" height="{h}" fill="{PAPER}"/>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]

    def label(self, x, y, s, size=18, color=INK, bold=False, anchor="start"):
        self.parts.append(f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{anchor}" '
                          f'font-size="{size}" font-weight="{700 if bold else 400}">'
                          f'{escape(s)}</text>')

    def card(self, x, y, w, h):
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" '
                          f'fill="{CARD}" rx="18"/>')

    def path(self, points, color, width=2, dash=False):
        d = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        extra = ' stroke-dasharray="8 8"' if dash else ""
        self.parts.append(f'<polyline points="{d}" stroke="{color}" stroke-width="{width}" '
                          f'fill="none" stroke-linecap="round" stroke-linejoin="round"{extra}/>')

    def ring(self, x, y, color, radius=5):
        self.parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{radius}" '
                          f'fill="{CARD}" stroke="{color}" stroke-width="3"/>')

    def svg(self):
        return "\n".join([*self.parts, "</g>", "</svg>", ""])


def swings(history):
    p = Plot(462, "False pulse, missing pulse",
             "Light response across 32 poses. The thread direction adds a pulse "
             "on horizontal ribs. Both shortcuts miss one when the ribs turn 90 degrees.")
    p.label(30, 48, "Light at one material mark", 34, bold=True)
    p.path([(603, 40), (649, 40)], TEAL, 4)
    p.ring(626, 40, TEAL, 4)
    p.label(664, 47, "3D reference", 20, TEAL, True)
    p.path([(821, 40), (876, 40)], GOLD, 4, True)
    p.label(889, 47, "Shortcut", 20, GOLD, True)
    for axis, x in (("v", 22), ("u", 540)):
        first = axis == "v"
        p.card(x, 77, 498, 333)
        p.label(x + 24, 117, "Horizontal ribs" if first else "Ribs turned 90°", 27, bold=True)
        message = "Follow adds a pulse" if first else "Square and Follow lose a pulse"
        p.label(x + 24, 148, message, 20, MUTED)
        clock = history["slide", axis]
        shortcut = clock["follow"]
        ref = clock["reference"]
        lo = x + 76
        hi = lo + 388

        def y(value):
            return 243 - 1250 * (value - 0.36)

        for tick in (0.31, 0.36, 0.41):
            p.label(lo - 10, y(tick) + 6, f"{tick:.2f}", 17, MUTED, anchor="end")
            p.path([(lo, y(tick)), (hi, y(tick))], HAIR, 1.5)
        for j, label in enumerate(("0°", "+8°", "0°", "−8°", "0°")):
            t = lo + j * (hi - lo) / 4
            p.path([(t, 180), (t, 309)], HAIR, 1.2)
            p.label(t, 336, label, 17, MUTED, anchor="middle")
        for series, color, dashed in ((ref, TEAL, False), (shortcut, GOLD, True)):
            points = [(lo + (hi - lo) * i / COUNT, y(series[i % COUNT]))
                      for i in range(COUNT + 1)]
            p.path(points, color, 4, dashed)
            if not dashed:
                for xx, yy in points[::4]:
                    p.ring(xx, yy, color, 4)
        p.label(x + 24, 384, "Range", 18, MUTED, True)
        for left, s, c in ((111, ref, TEAL), (307, shortcut, GOLD)):
            p.label(x + left, 384, f"{min(s):.3f} – {max(s):.3f}", 21, c, True)
    p.label(530, 445, "Shear angle over one cycle   ·   Fixed raking light in each panel   ·   Linear cosine response",
            18, MUTED, anchor="middle")
    return p.svg()


def bowed(rows):
    p = Plot(364, "Three marks can all agree",
             "The two ends and the middle agree with a straight line. The centerline "
             "moves sideways by up to 1.12 mm in between. The vertical scale is enlarged.")
    p.label(30, 47, "Three marks can all agree", 34, bold=True)
    p.label(1030, 44, "Sideways motion enlarged", 19, MUTED, anchor="end")
    p.card(22, 72, 664, 270)
    p.card(706, 72, 332, 270)
    lo, hi = 98, 651
    y = 190
    for tick in (1, 0, -1):
        ty = y - 68 * tick
        p.label(81, ty + 6, ("+1", "0", "−1")[1-tick], 18, MUTED, anchor="end")
        p.path([(lo, ty), (hi, ty)], HAIR, 1.5)
    for i, label in enumerate(("0", "12.5", "25", "37.5", "50")):
        t = lo + i * (hi - lo) / 4
        p.path([(t, y - 85), (t, y + 85)], HAIR, 1)
        p.label(t, 292, label, 17, MUTED, anchor="middle")
    points = [(lo + (hi-lo) * i / 160, y - 68 * bow(SIDE * i / 160, 0))
              for i in range(161)]
    p.path(points, TEAL, 4.5)
    p.path([(lo, y), (hi, y)], GOLD, 3, True)
    for xx, yy in points[::80]:
        p.ring(xx, yy, GOLD, 6)
    p.label(354, 325, "Distance along V and sideways offset in mm", 17, MUTED, anchor="middle")
    p.label(732, 112, "Peak miss at 2 px/mm", 22, bold=True)
    data = {spans: peak for phase, spans, _, _, peak, _, _ in rows if phase == "zero"}
    for i, count in enumerate((2, 4, 8, 16)):
        ty = 161 + 47*i
        p.label(732, ty, f"{count+1} marks", 20, MUTED)
        c = TEAL if 2 * data[count] < 0.25 else GOLD
        p.label(1010, ty, f"{2*data[count]:.3f} px", 22, c, True, "end")
    return p.svg()
