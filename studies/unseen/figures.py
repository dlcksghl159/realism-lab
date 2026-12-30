"""Two original, static sheets for a practice room and its synthetic examples."""

from html import escape

import study

INK = "#142941"
WHITE = "#ffffff"
PALE = "#f3f6f7"
MUTED = "#435b70"
LINE = "#c7d4db"
GOLD = "#f9ce73"
LIGHT = "#fef3d8"
BLUE = "#3457bf"
GREEN = "#146d60"
COLORS = {"X": BLUE, "Y": GREEN}


class Page:
    def __init__(self, height, title, desc):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 {height}" width="1160" height="{height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.box(0, 0, 1160, height, PALE)

    def box(self, x, y, w, h, color, r=0):
        self.parts.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" rx="{r}"/>'
        )

    def dot(self, x, y, r, color):
        self.parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>')

    def text(self, x, y, title, size=22, color=INK, weight=700, align="middle"):
        self.parts.append(
            f'<text x="{x}" y="{y}" text-anchor="{align}" font-weight="{weight}" font-size="{size}" fill="{color}">{escape(str(title))}</text>'
        )

    def svg(self):
        return "\n".join([*self.parts, "</g>", "</svg>", ""])


def wiring(d, left, positions):
    keys = dict(zip(positions, study.KEYS, strict=True))
    for n in range(3):
        d.box(left + 110, 170 + 64 * n, 308, 3, LINE)
        d.box(left + 157 + 106 * n, 140, 3, 190, LINE)
    for pos in range(9):
        r, c = divmod(pos, 3)
        x, y = left + 158 + 106 * c, 171 + 64 * r
        k = keys.get(pos)
        if k is None:
            d.dot(x, y, 12, LINE)
            d.dot(x, y, 6, WHITE)
            continue
        d.dot(x, y, 25, COLORS.get(k, INK))
        d.text(x, y + 8, k, 24, WHITE)


def record(d, base, m, x, y):
    d.box(base + 24, 347, 480, 2, LINE)
    d.box(base + 97, 364, 156, 198, LIGHT, 9)
    d.text(base + 175, 390, "Silent for M", 18, MUTED)
    d.text(base + 333, 390, "M arrived", 18, MUTED)
    for i, label in enumerate(study.DIAGONALS):
        cx = base + 136 + 79 * i
        d.text(cx, 418, label, 19, MUTED)
    d.text(base + 465, 418, "Total", 19, MUTED)
    for row, (k, bits) in enumerate(zip("MXY", (m, x, y), strict=True)):
        cy = 447 + 45 * row
        d.text(base + 51, cy + 8, k, 25, COLORS.get(k, INK))
        for i, b in enumerate(study.BITS):
            cx = base + 136 + 79 * i
            if bits & b:
                d.box(cx - 22, cy - 16, 44, 32, COLORS.get(k, INK), 6)
            d.text(cx, cy + 8, int(bool(bits & b)), 23, WHITE if bits & b else MUTED)
        d.text(base + 465, cy + 9, bits.bit_count(), 25, COLORS.get(k, INK))
    winner = "X" if x.bit_count() > y.bit_count() else "Y"
    d.text(base + 264, 609, f"{winner} leads after all four", 26, COLORS[winner])


def pair(example):
    rule, q, m, pairs = example
    if (rule, q, m) != ("silent", 12, 3):
        raise ValueError("The first test changed")
    d = Page(
        699,
        "Two wiring patterns give the same early reports",
        "M works on SW and SE. On NW and NE, Y works twice and X once. The remaining two checks put X ahead on the first grid and Y ahead on the second.",
    )
    d.text(580, 46, "Y leads 2 to 1 on the two silent diagonals", 32)
    for i, (positions, x, y) in enumerate(pairs):
        base = 35 + 562 * i
        d.box(base, 72, 528, 568, WHITE, 17)
        d.text(base + 264, 114, f"Wiring {i + 1}", 24)
        wiring(d, base, positions)
        record(d, base, m, x, y)
    d.text(
        580,
        677,
        "1 means all three commands arrived together. The letters identify switches in a model.",
        20,
        MUTED,
        400,
    )
    return d.svg()


def key(d, x, y, label):
    d.box(x - 24, y - 21, 48, 47, "#aabac4", 7)
    d.box(x - 24, y - 24, 48, 46, INK, 7)
    d.text(x, y + 7, label, 24, WHITE)


def practice():
    d = Page(
        586,
        "Try a movement and a label together",
        "Prompt for north, add west, activate labels, release labels first and release movement. If the action never appears, keep the cause open. Try a different binding in practice.",
    )
    d.text(580, 52, "Can the labels open while you steer?", 34)
    d.text(
        580,
        91,
        "Try each control alone first. Use a quiet practice area with no timer.",
        23,
        MUTED,
        400,
    )
    d.box(32, 128, 1096, 248, WHITE, 16)
    for i, (action, requested) in enumerate(
        [
            ("Hold north", "N"),
            ("Add west", "NW"),
            ("Add labels", "NWM"),
            ("Release labels", "NW"),
            ("Release both", ""),
        ]
    ):
        x = 142 + 219 * i
        if i:
            d.box(x - 110, 157, 2, 185, LINE)
        d.dot(x, 176, 20, GOLD)
        d.text(x, 183, i + 1, 21)
        d.text(x, 229, action, 22)
        for j, label in enumerate(requested):
            key(d, x + 62 * j - 31 * (len(requested) - 1), 278, label)
        if not requested:
            d.text(x, 287, "All clear", 21, MUTED, 400)
        expected = ["North", "Diagonal", "Diagonal + labels", "Diagonal", "Neutral"][i]
        d.text(x, 345, expected, 21, GREEN)
    d.text(580, 425, "At step 3, check both directions and the label overlay together.", 23)
    d.text(
        580,
        470,
        "If no label appears, the cause is still unknown. Release all keys before the next try.",
        21,
        MUTED,
        400,
    )
    d.text(
        580,
        507,
        "Repeat with an alternate binding. Include all four diagonals and test the other press order.",
        21,
        MUTED,
        400,
    )
    d.text(
        580, 555, "Use your own key names. Keep Skip and Back available by another route.", 20, BLUE
    )
    return d.svg()
