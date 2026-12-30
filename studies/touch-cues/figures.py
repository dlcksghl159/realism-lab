"""Original SVG plates from paired command traces and complete integer sweeps."""

from html import escape

from timing import BRUSH, END, LIMIT, ON, TEXTURES, ZERO, clocks, play, scene
from followup import allocate, scaled
from mixture import TAPS, mix, subtract

NAVY = "#172937"
MUTED = "#526370"
GRID = "#C9D1CF"
PAPER = "#F5F1E8"
CARD = "#FFFEF8"
TEAL = "#087469"
CYAN = "#8AE2CB"
GOLD = "#ECB64C"
PALE = "#FFDFAC"
SLATE = "#43586B"
RED = "#B44126"
PEACH = "#FFDCD0"
VIOLET = "#9E82C2"


def label(x, y):
    return f"{x}, {y}"


class Plate:
    def __init__(self, title, desc, height):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="{height}" '
            f'viewBox="0 0 1200 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
        ]
        self.rect(0, 0, 1200, height, PAPER)

    def raw(self, text):
        self.parts.append(text)

    def rect(self, x, y, w, h, color, radius=0, stroke="none", weight=1):
        self.raw(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" '
            f'fill="{color}" stroke="{stroke}" stroke-width="{weight}"/>'
        )

    def path(self, points, color, width=2, fill="none", dash=""):
        dots = f' stroke-dasharray="{dash}"' if dash else ""
        self.raw(
            f'<path d="{points}" stroke="{color}" stroke-width="{width}" '
            f'stroke-linecap="round" stroke-linejoin="round" fill="{fill}"{dots}/>'
        )

    def dot(self, x, y, r, fill, stroke="none", width=1):
        self.raw(
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{width}"/>'
        )

    def text(self, x, y, words, size=20, color=NAVY, weight=400, anchor="start"):
        self.raw(
            f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
            f'font-family="Arial, Helvetica, sans-serif" font-weight="{weight}" '
            f'fill="{color}">{escape(str(words))}</text>'
        )

    def head(self, n, theme, title, subtitle):
        self.dot(56, 48, 9, NAVY)
        self.dot(56, 48, 3.5, CYAN)
        self.text(78, 54, f"0{n}   /   {theme}", 18, TEAL, 700)
        self.text(44, 112, title, 43, NAVY, 700)
        self.text(46, 154, subtitle, 22, MUTED)

    def render(self):
        return "\n".join(self.parts + ["</svg>"]) + "\n"


def controller(sheet):
    """An original compact controller, with inset controls and a clipped lower contour."""
    sheet.raw('<g transform="translate(939 15)">')
    sheet.rect(17, 11, 53, 20, SLATE, 9)
    sheet.rect(133, 11, 53, 20, SLATE, 9)
    outline = (
        "M41 21 Q20 21 17 42 L5 105 Q0 135 24 135 Q38 135 46 122 "
        "L62 99 Q66 94 77 94 H127 Q137 94 141 99 L157 122 "
        "Q166 135 179 135 Q203 135 198 105 L186 42 Q183 21 162 21 Z"
    )
    sheet.path(outline, NAVY, 3, NAVY)
    sheet.path("M35 27 H168", SLATE, 2)
    sheet.rect(79, 34, 45, 24, SLATE, 7)
    sheet.rect(87, 40, 29, 4, CYAN, 2)
    sheet.rect(89, 47, 25, 3, NAVY, 1)
    sheet.rect(29, 48, 32, 11, CYAN, 2)
    sheet.rect(39.5, 37.5, 11, 32, CYAN, 2)
    for x, y in ((159, 41), (147, 53), (171, 53), (159, 65)):
        sheet.dot(x, y, 5, GOLD if y == 53 else PALE)
    for x in (73, 130):
        sheet.dot(x, 77, 14, SLATE, "#71818B", 1)
        sheet.dot(x, 76, 9, NAVY, "#71818B", 1)
        sheet.path(f"M{x - 4} 74h8", "#71818B", 1.5)
    for x in (26, 177):
        sheet.path(f"M{x - 6} 106h12M{x - 4} 112h8", GRID, 2)
    sheet.raw("</g>")


def stepped(samples):
    start = 0
    for t in range(1, END + 1):
        if t == END or samples[t] != samples[start]:
            yield start, t, samples[start]
            start = t


def lifetime():
    p = Plate(
        "The hidden deadline",
        "A contact at 40 milliseconds leaves both levels unchanged but moves the automatic "
        "stop to 58 milliseconds. Holding the old deadline keeps the texture. Summing the "
        "two requests lets the contact change both levels if the writer can restore the texture.",
        790,
    )
    p.head(
        1,
        "COMMAND LIFETIME",
        "A short brush can erase a long texture",
        "One controller, two levels per command. Low frequency first, high frequency second.",
    )
    controller(p)
    p.rect(37, 184, 1126, 507, CARD, 20)
    x0, unit = 282, 5.25

    def x(t):
        return x0 + t * unit

    voices = scene(TEXTURES["rolling"], 18)
    dense = [True] * LIMIT
    for tick in (0, ON, ON + 18, 100, 130, END):
        at = x(tick)
        p.path(f"M{at} 245V663", GRID, 1.5, dash="5 6")
        p.text(at, 229, f"{tick} ms", 17, MUTED, 600, "middle")
    p.path("M63 401H1137", GRID)
    for i, (name, note, mode) in enumerate(
        (
            ("Texture", "160 ms", None),
            ("Brush", "18 ms", None),
            ("Start", "Latest duration", "start"),
            ("Change", "Next level change", "change"),
            ("Short", "Add and restore", "short"),
        )
    ):
        y = (254, 331, 425, 511, 597)[i]
        p.text(67, y + 22, name, 24, NAVY, 700)
        p.text(67, y + 47, note, 17, MUTED)
        if mode is None:
            v = voices[i]
            track = [v.levels if v.start <= t < v.end else ZERO for t in range(END)]
        else:
            track = play(voices, mode, dense, dense)[0]
        p.rect(x0, y, unit * END, 55, "#EDF0EB")
        for left, right, pair in stepped(track):
            mid = (x(left) + x(right)) / 2
            w = x(right) - x(left)
            if pair == ZERO:
                if mode:
                    p.rect(x(left), y, w, 55, PEACH)
                    p.text(
                        mid,
                        y + 35,
                        f"{right - left} ms of missing texture",
                        20,
                        RED,
                        700,
                        "middle",
                    )
                continue
            color = GOLD if pair == BRUSH else TEAL if pair == TEXTURES["rolling"] else NAVY
            p.rect(x(left), y, w, 55, color)
            ink = NAVY if color == GOLD else CARD
            p.text(mid, y + 35, label(*pair), 19 if w < 130 else 21, ink, 700, "middle")
        if i == 1:
            p.path(f"M{x(58) + 12} {y + 27}h36", MUTED, 1.8)
            p.text(x(58) + 62, y + 34, "Both brush levels are below the texture", 19, MUTED)
    p.path(f"M{x(40)} 394V483", RED, 2)
    p.dot(x(40), 425, 5.5, CARD, RED, 3)
    p.dot(x(58), 425, 5.5, CARD, RED, 3)
    p.text(
        47,
        735,
        "At 40 ms the Start policy changes the deadline from 160 to 58 ms.",
        23,
        NAVY,
        700,
    )
    p.text(
        47,
        766,
        "Application and joystick service every 1 ms. Bars show the final command at each tick.",
        18,
        MUTED,
    )
    return p.render()


def merged_cells(labels):
    """Join equal runs of pixels vertically without aggregating unequal values."""
    from itertools import groupby

    active = {}
    for y in range(257):
        row = labels[y * 256 : y * 256 + 256]
        runs = {}
        start = 0
        for code, group in groupby(row):
            stop = start + sum(1 for _ in group)
            key = (code, start, stop)
            runs[key] = active.pop(key, y)
            start = stop
        for (code, a, b), top in active.items():
            yield code, a, top, b - a, y - top
        active = runs


def texture_map(p, x, y, labels, colors):
    """Each integer pair is one SVG unit. Low increases right, high increases up."""
    parts = [[] for _ in colors]
    for code, a, b, w, h in merged_cells(labels):
        parts[code].append(f"M{a} {256 - b - h}h{w}v{h}h{-w}Z")
    p.raw(f'<g transform="translate({x} {y})" shape-rendering="crispEdges">')
    for color, d in zip(colors, parts):
        if d:
            p.path("".join(d), "none", 0, color)
    p.raw("</g>")
    p.rect(x - 1, y - 1, 258, 258, "none", 0, NAVY, 1)
    p.text(x - 7, y + 5, "255", 15, MUTED, 400, "end")
    p.text(x - 8, y + 261, "0", 15, MUTED, 400, "end")
    p.text(x + 257, y + 280, "255", 15, MUTED, 400, "middle")
    p.text(x, y + 280, "0", 15, MUTED, 400, "middle")
    p.text(x + 128, y + 280, "Low", 17, MUTED, 600, "middle")
    p.raw(f'<g transform="translate({x - 21} {y + 128}) rotate(-90)">')
    p.text(0, 0, "High", 17, MUTED, 600, "middle")
    p.raw("</g>")
    for radius, color in ((9, NAVY), (6, CARD)):
        p.dot(x + 251.5, y + 143.5, radius, "none", color, 2.3)


def field(maps):
    p = Plate(
        "Where the tap changes the command",
        "Each square tests all 65,536 pairs of texture levels against a tap of 48 low and "
        "16 high. Max leaves the pair unchanged in 49,920 cases. Clipping reverses the "
        "larger increment in 3,960. Allocation never reverses it but can reduce or erase it.",
        915,
    )
    p.head(
        2,
        "CHANNEL MIXING",
        "Which channel gained more?",
        "Add a tap of 48 low, 16 high. Compare each command with the same texture alone.",
    )
    colors = (TEAL, SLATE, "#D95435", VIOLET, GOLD)
    meanings = (
        "Exact tap",
        "No change",
        "High gained more",
        "Tied above zero",
        "Low still leads",
    )
    for x, name, color in zip((48, 224, 413, 677, 929), meanings, colors, strict=True):
        p.rect(x, 188, 21, 21, color, 4)
        p.text(x + 32, 205, name, 19, NAVY, 600)
    for i, name in enumerate(("Maximum", "Add and clip", "Allocate")):
        left = 37 + 380 * i
        p.rect(left, 242, 366, 543, CARD, 22)
        p.text(left + 183, 288, name, 25, NAVY, 700, "middle")
        if i < 2:
            labels = maps["one", "low", ("max", "clip")[i]]
        else:
            labels = maps["one", "low", "allocate", 1]
        texture_map(p, left + 61, 313, labels, colors)
        p.path(f"M{left + 30} 614h306", GRID, 1.3)
        for j, phrase in enumerate(("Exact", "No change", "Reversed lead")):
            y = 649 + 34 * j
            p.rect(left + 35, y - 14, 16, 16, colors[j], 3)
            p.text(left + 65, y, phrase, 19, MUTED)
            p.text(left + 332, y, f"{labels.count(j):,}", 20, NAVY, 700, "end")
        bed = (251, 112)
        if i < 2:
            delta = subtract(mix(("max", "clip")[i], bed, TAPS["low"]), bed)
        else:
            delta = allocate(bed)[0]
        p.dot(left + 43, 753, 8, "none", NAVY, 2.5)
        p.text(left + 65, 759, "At the ring", 19, MUTED)
        p.text(left + 332, 759, label(*delta), 20, NAVY, 700, "end")
    p.text(
        47,
        836,
        "The ring marks a texture of 251 low, 112 high. Read the increase on each channel.",
        22,
        NAVY,
        700,
    )
    p.text(
        47,
        873,
        "Every square covers all 65,536 texture pairs. A one-level lead is a mathematical distinction.",
        19,
        MUTED,
    )
    return p.render()


def service():
    p = Plate(
        "One stall changes which duration costs less",
        "A brush ends at 58 milliseconds. The next application update is at 96. "
        "In the gap a short deadline drops the texture and a long deadline extends the brush. "
        "The choice with less absolute level error flips when the texture changes.",
        829,
    )
    p.head(
        3,
        "A MISSED UPDATE",
        "What stays on until the writer returns?",
        "The joystick still receives service every millisecond. The application misses its release update.",
    )
    p.rect(37, 187, 1126, 345, CARD, 21)
    x0, unit = 292, 11

    def x(ms):
        return x0 + (ms - 40) * unit

    app, pump = clocks(18, 8, 0, "release", "dense")
    voices = scene(TEXTURES["light"], 18)
    off = voices[1].end
    back = next(t for t in range(off, END) if app[t])
    for t in (40, off, back, 116):
        p.path(f"M{x(t)} 235V496", GRID, 1.5, dash="4 5")
        p.text(x(t), 222, f"{t} ms", 18, MUTED, 700, "middle")
    p.path(f"M{x(off)} 485v10H{x(back)}v-10", RED, 2.5)
    p.text(
        (x(off) + x(back)) / 2,
        520,
        f"{back - off} ms to restore the texture",
        18,
        RED,
        700,
        "middle",
    )
    texture = TEXTURES["light"]
    full = tuple(a + b for a, b in zip(texture, BRUSH))
    for i, (title, side, mode) in enumerate(
        (
            ("Target", "Light texture", None),
            ("Short", "Stop at 58 ms", "short"),
            ("Long", "Hold the sum", "long"),
        )
    ):
        y = 251 + 81 * i
        p.text(67, y + 22, title, 22, NAVY, 700)
        p.text(67, y + 46, side, 18, MUTED)
        if mode:
            series = play(voices, mode, app, pump)[0]
        else:
            series = [full if ON <= t < off else texture for t in range(END)]
        for left, right, pair in stepped(series):
            a, b = max(left, 40), min(right, 116)
            if a >= b:
                continue
            color = TEAL if pair == texture else PEACH if pair == ZERO else NAVY
            p.rect(x(a), y, unit * (b - a), 57, color)
            p.text(
                (x(a) + x(b)) / 2,
                y + 36,
                label(*pair),
                20,
                RED if pair == ZERO else CARD,
                700,
                "middle",
            )
        if mode == "long":
            p.path(f"M{x(off)} {y + 6}v45", CARD, 1.8, dash="4 5")
    p.text(47, 575, "Absolute error over the gap", 23, NAVY, 700)
    p.text(1155, 575, "Sum of both channels in level × ms", 19, MUTED, 400, "end")
    for i, (key, title) in enumerate((("light", "Light"), ("rolling", "Rolling"))):
        left = 37 + i * 571
        bed = TEXTURES[key]
        p.rect(left, 596, 555, 202, CARD, 21)
        p.text(left + 26, 639, f"{title} texture   ({label(*bed)})", 23, NAVY, 700)
        errors = []
        for mode in ("short", "long"):
            series = play(scene(bed, 18), mode, app, pump)[0]
            errors.append(sum(abs(x - y) for pair in series[off:back] for x, y in zip(pair, bed)))
        for j, (mode, cost) in enumerate(zip(("Short", "Long"), errors)):
            y = 664 + j * 51
            p.text(left + 28, y + 23, mode, 19, MUTED, 600)
            p.rect(left + 103, y, 335, 32, "#EAEFEA", 4)
            color = TEAL if cost == min(errors) else SLATE
            p.rect(left + 103, y, round(335 * cost / 10000, 2), 32, color, 4)
            p.text(left + 522, y + 24, f"{cost:,}", 22, color, 700, "end")
    return p.render()


def gain(maps):
    p = Plate(
        "Rounding can switch the larger channel",
        "At one eighth intensity the same background goes from 31 low and zero high to "
        "32 low and two high when the mix is rounded last. Allocating after scaling gives "
        "32 low and zero high. The second option preserves a lead but loses some taps.",
        637,
    )
    p.head(
        4,
        "INTENSITY SETTINGS",
        "The last rounding step can reverse a cue",
        "Texture (244, 2). A tap with a larger low channel gets (11, 10) of the available room at full scale.",
    )
    for i, (title, first) in enumerate(
        (("Round the finished mix", False), ("Allocate in smaller units", True))
    ):
        x = 37 + i * 571
        p.rect(x, 184, 555, 322, CARD, 22)
        p.text(x + 30, 232, title, 26, NAVY, 700)
        off, on, _, _ = scaled((244, 2), 8, first)
        inc = subtract(on, off)
        for j, (name, pair) in enumerate((("Texture alone", off), ("With the tap", on))):
            y = 282 + j * 42
            p.text(x + 32, y, name, 20, MUTED)
            p.text(x + 227, y, label(*pair), 21, NAVY, 700, "end")
        p.path(f"M{x + 258} 259v87", GRID, 1.8)
        p.text(x + 281, 274, "INCREASE", 16, MUTED, 700)
        for j, (name, n) in enumerate(zip(("Low", "High"), inc)):
            y = 286 + j * 33
            p.text(x + 281, y + 20, name, 18, MUTED)
            for k in range(3):
                p.rect(
                    x + 348 + k * 37,
                    y,
                    32,
                    23,
                    (RED if not first else TEAL) if k < n else "#E4EAE7",
                    4,
                )
            p.text(x + 512, y + 20, f"+{n}", 22, NAVY, 700, "end")
        color = RED if not first else TEAL
        p.rect(x + 26, 374, 503, 61, color, 9)
        p.text(
            x + 277,
            413,
            "High gained more" if not first else "Low gained more",
            23,
            CARD,
            700,
            "middle",
        )
        tags = maps["one", "low", "before" if first else "after", 8]
        counts = f"{tags.count(2):,} reversals   /   {tags.count(1):,} absent"
        p.text(x + 277, 479, counts, 20, NAVY, 700, "middle")
    p.text(
        46,
        555,
        "Both examples use 1/8 intensity and round halves up. The reduced ceiling is 32.",
        22,
        NAVY,
        700,
    )
    p.text(
        46,
        596,
        "Totals cover 65,536 textures for this tap. An absent tap leaves the pair unchanged.",
        20,
        MUTED,
    )
    return p.render()


def drawings(maps):
    return {
        "deadline.svg": lifetime(),
        "levels.svg": field(maps),
        "service.svg": service(),
        "gain.svg": gain(maps),
    }
