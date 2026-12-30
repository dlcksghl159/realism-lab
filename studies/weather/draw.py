"""Original static diagrams built from the scored geometry. Writes only stdout."""

import sys

from math import hypot

from rain import (BASE, BRAKE, FALL, H, ROOF, DECK, F, actual, intercepted,
                  minus, predicted, require, scale, strokes)


PAPER = "#fbf5de"
SUB = "#c0d5da"
SKY = "#204458"
BLUE = "#75e6ed"
GOLD = "#ffc168"
INK = "#0c2232"
DEEP = "#102e40"


def num(x):
    return f"{float(x):.3f}".rstrip("0").rstrip(".")


class Art:
    def __init__(self, width, height, title, desc):
        self.lines = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
            f'viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{title}</title>',
            f'<desc id="desc">{desc}</desc>',
            '<g font-family="Arial, sans-serif">',
        ]
        self.box(0, 0, width, height, INK)

    def show(self):
        return "\n".join(self.lines + ["</g>", "</svg>", ""])

    def box(self, x, y, w, h, color, r=0, extra=""):
        self.lines.append(f'<rect x="{num(x)}" y="{num(y)}" width="{num(w)}" '
                          f'height="{num(h)}" rx="{r}" fill="{color}"{extra}/>')

    def text(self, x, y, label, size=20, color=PAPER, weight=400, anchor="start"):
        self.lines.append(f'<text x="{num(x)}" y="{num(y)}" text-anchor="{anchor}" '
                          f'font-weight="{weight}" fill="{color}" font-size="{size}">{label}</text>')

    def line(self, x, y, u, v, color, thickness=2, dash=""):
        mark = f' stroke-dasharray="{dash}"' if dash else ""
        self.lines.append(f'<path d="M{num(x)} {num(y)}L{num(u)} {num(v)}" '
                          f'stroke="{color}" stroke-width="{thickness}"{mark}/>')

    def dot(self, x, y, radius, color):
        self.lines.append(f'<circle cx="{num(x)}" cy="{num(y)}" r="{num(radius)}" fill="{color}"/>')

    def path(self, path, color):
        self.lines.append(f'<path d="{path}" fill="{color}"/>')

    def begin(self, x, y):
        self.lines.append(f'<g transform="translate({num(x)} {num(y)})">')

    def end(self):
        self.lines.append('</g>')


def harbor(c):
    """Quiet port backdrop. All positions below are in the local panel."""
    c.box(0, 0, 520, 310, SKY)
    c.box(0, 126, 520, 147, "#294f61")
    c.box(0, 194, 520, 79, "#32586a")
    c.path("M0 165L42 158L54 163L85 148L112 153L158 135L211 163L260 146"
           "L282 158L311 151L372 163L440 130L489 145L520 140V278H0Z", "#1b3b4f")
    # A gantry, a quay lamp and two lit warehouse windows.
    c.path("M26 238L43 139H55L74 238H65L49 154L34 238Z", DEEP)
    c.path("M13 141H125V145H13ZM46 142V114H52V142Z", DEEP)
    c.line(51, 116, 120, 142, DEEP)
    c.line(47, 116, 19, 142, DEEP)
    c.line(112, 142, 112, 174, DEEP)
    c.box(109, 172, 6, 5, GOLD)
    c.path("M400 230V173L429 153L458 173V185L483 168L520 191V230Z", DEEP)
    for k in range(4):
        c.box(412 + k * 13, 182, 7, 7, "#758579" if k % 3 else "#ceab7f")
    c.line(479, 208, 479, 148, DEEP, 4)
    c.line(479, 148, 466, 148, DEEP, 3)
    c.box(464, 148, 7, 4, PAPER)
    c.box(0, 245, 520, 65, "#123749")
    c.path("M0 272L70 266L199 278L370 267L520 276V310H0Z", "#164253")
    for x, y, length in [(12, 289, 64), (81, 292, 36), (173, 279, 36),
                         (320, 295, 64), (426, 281, 70), (392, 286, 26)]:
        c.line(x, y, x + length, y, "#417180", 2)


def pontoon(c, x, y, k):
    c.begin(x, y)
    half = num(DECK[0] * k)
    c.path(f"M-{half} 2H{half}L207 35H-207Z", "#081c29")
    c.box(-226, 8, 452, 9, "#be6849")
    c.box(-DECK[0] * k, 0, 2 * DECK[0] * k, 6, PAPER)
    for side in (-1, 1):
        for t in (91, 149, 201):
            c.dot(side * t, 17, 13, "#061924")
            c.dot(side * t, 17, 8, "#345361")
            c.dot(side * t, 17, 4, INK)
        c.box(side * 203 - 5, -11, 10, 11, INK)
        c.box(side * 203 - 9, -13, 18, 5, INK)
    c.end()


def brake():
    c = Art(1160, 646, "A splash under a stopped roof",
            "The awning has stopped. At the same center point a slow drop gets through. "
            "A faster drop met the moving awning on its way down.")
    c.text(42, 54, "A splash under a stopped roof", 36, PAPER, 700)
    c.text(1117, 51, f"+{float(BRAKE.time):.2f} s   /   AFTER THE STOP", 19, BLUE, 700, "end")
    c.text(43, 91, "Deck and posts are shown now. The striped canopy marks the roof position when each drop reached its height.", 21, SUB)
    k, x, y = 78, 260, 234
    level = y - k * H
    for index, fall in enumerate(FALL):
        c.begin(41 + index * 558, 120)
        c.box(0, 0, 520, 435, DEEP, 12)
        delay = H / fall
        old = x + k * actual(BRAKE, fall)[0]
        r = k * ROOF[0]
        stopped = intercepted(BRAKE, fall, (F(0),))
        c.text(19, 37, f"{fall} m/s", 25, PAPER, 700)
        c.text(501, 36, f"At roof height  −{float(delay - BRAKE.time):.2f} s", 20, SUB, 400, "end")
        c.begin(0, 57)
        harbor(c)
        pontoon(c, x, y, k)
        # Solid historic roof and the present open-sided canopy.
        for dx in (-r, r):
            c.line(x + dx, level + 4, x + dx, y, "#a7c3c4", 3)
            c.line(x + dx, level + 31, x + dx / 2, level + 5, "#a7c3c4", 3)
        c.box(old - r, level - 12, 2 * r, 13, GOLD)
        for j in range(4):
            c.box(old - r + j * r / 2, level - 12, r / 4, 11, "#f1944e")
        c.line(old - r, level, old + r, level, GOLD, 5)
        c.line(x - r, level + 5, x + r, level + 5, PAPER, 3, "8 5")
        # The candidate is vertically above the center. No travel through a hit.
        end = level if stopped else y
        c.line(x, 1, x, end, INK, 7)
        c.line(x, 1, x, end, BLUE, 3)
        c.dot(x, end, 9, INK)
        c.dot(x, end, 6, BLUE)
        for side in (-1, 1):
            c.line(x + 8 * side, end - 5, x + 18 * side, end - 15, BLUE, 3)
            c.dot(x + 23 * side, end - 22, 2, BLUE)
        if stopped:
            c.dot(x, y, 8, INK)
            c.dot(x, y, 5, PAPER)
        c.line(x, y + 10, x, y + 36, PAPER, 2)
        c.text(x, y + 61, "Deck center", 17, SUB, 400, "middle")
        c.end()
        c.text(19, 409, "Caught at the roof" if stopped else "Reaches the deck", 24,
               GOLD if stopped else BLUE, 700)
        delta = actual(BRAKE, fall)[0] + ROOF[0]
        edge = "past edge" if delta < 0 else "in from edge"
        c.text(501, 407, f"{abs(float(delta)):.3f} m {edge}", 18, PAPER, 400, "end")
        c.end()
    for x0, color, pattern, label in [(45, GOLD, "", "Roof at crossing"),
                                      (425, PAPER, "8 5", "Roof now"),
                                      (778, BLUE, "", "Drop path")]:
        c.line(x0, 600, x0 + 60, 600, color, 4, pattern)
        c.text(x0 + 78, 607, label, 21, PAPER)
    return c.show()


def frames():
    c = Art(1160, 786, "Keep the rain, move the eye",
            "A moving camera gives streaks to the left, to the right or spreading apart. "
            "One fixed rectangle of the deck stays sheltered under all three views.")
    c.text(42, 55, "Keep the rain, move the eye", 36, PAPER, 700)
    c.text(1116, 51, "3D   /   3 m/s FALL", 19, BLUE, 700, "end")
    c.text(43, 94, "The rain travels right at 1 m/s. The deck travels right at 2 m/s. Only the camera motion changes.", 21, SUB)
    c.text(43, 149, "DRIFT DURING EXPOSURE", 17, BLUE, 700)
    c.text(1116, 149, "Near row   /   stroke displacement enlarged 8×", 18, SUB, 400, "end")
    c.text(43, 413, "SHELTER ON DECK", 17, GOLD, 700)
    c.text(1116, 413, "Plan view   /   camera side at the bottom", 18, SUB, 400, "end")

    # First, middle and last x positions of the near row, slow class.
    for j, (s, heading) in enumerate(zip(BASE[2:5], ("Ride", "Pier", "Dolly"))):
        x, y = 210 + j * 370, 166
        c.begin(x, y)
        c.box(-168, 0, 336, 213, DEEP, 12)
        c.text(-149, 37, heading, 25, PAPER, 700)
        c.text(149, 36, f"Eye ({num(s.camera[0])}, {num(s.camera[1])}) m/s", 17, SUB, 400, "end")
        row = list(strokes(s, 3, "camera"))[::6]
        require(len(row) == 3, "near three strokes")
        moves = []
        for i, (a, _, b) in enumerate(row):
            dx, dy = minus(b, a)
            moves.append(dx)
            cx, cy = (i - 1) * 100, 150
            c.line(cx, cy - 94, cx, cy + 8, "#527482", 1, "4 4")
            c.line(cx - dx * 8, cy - dy * 8, cx, cy, BLUE, 5)
            c.dot(cx, cy, 6, BLUE)
        h = float(moves[2])
        if moves[0] == moves[2]:
            text = f"{abs(h):.2f} px " + ("left" if h < 0 else "right")
        else:
            text = f"Outer pair  {abs(h):.2f} px outward"
        c.text(0, 193, text, 20, PAPER, 700, "middle")
        c.end()

        # Current footprint is centered. Positive z is up the page.
        c.begin(x, 435)
        c.box(-168, 0, 336, 264, DEEP, 12)
        k, center = 43, 121
        a, b = k * DECK[0], k * DECK[1]
        c.box(-a, center - b, 2 * a, 2 * b, SKY, 0, ' stroke="#487080" stroke-width="2"')
        for col in [-2, -1, 0, 1, 2]:
            c.line(k * col, center - b, k * col, center + b, "#416276", 1)
            c.line(-a, center + k * col, a, center + k * col, "#416276", 1)
        r = ROOF[0] * k
        real = actual(s, FALL[0])
        guess = predicted(s, "camera", FALL[0])
        actual_x, actual_z = scale(real, k)
        guess_x, guess_z = scale(guess, k)
        c.box(actual_x - r, center - actual_z - r, 2 * r, 2 * r, GOLD)
        c.box(guess_x - r, center - guess_z - r, 2 * r, 2 * r, "none",
              0, ' stroke="#071e30" stroke-width="6"')
        c.box(guess_x - r, center - guess_z - r, 2 * r, 2 * r, "none",
              0, ' stroke="#75e6ed" stroke-width="3" stroke-dasharray="8 5"')
        distance = hypot(*minus(real, guess))
        result = "Centers coincide" if not distance else f"Centers  {distance:.2f} m apart"
        c.text(0, 249, result, 18, PAPER, 700, "middle")
        c.end()

    c.box(48, 736, 29, 22, GOLD)
    c.text(91, 755, "Intercepted by the roof", 20)
    c.box(428, 736, 29, 22, "none", 0, ' stroke="#75e6ed" stroke-width="3" stroke-dasharray="7 4"')
    c.text(473, 755, "Using camera motion for shelter", 20)
    c.line(935, 747, 978, 747, PAPER, 3)
    c.line(935, 741, 935, 753, PAPER, 2)
    c.line(978, 741, 978, 753, PAPER, 2)
    c.text(990, 755, "1 m", 20)
    return c.show()


if __name__ == "__main__":
    diagram = frames if sys.argv[1:] == ["frames"] else brake
    sys.stdout.buffer.write(diagram().encode("utf-8"))
