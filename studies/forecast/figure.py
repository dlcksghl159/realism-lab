"""Two original static diagrams, generated from the scored lists and pod rotations."""

from collections import Counter
from html import escape
from math import atan2, degrees, gcd

import choose as c
import joint
import score

WIDTH = 1140
INK = "#142e46"
MUTED = "#39516b"
PAPER = "#f3f3eb"
WHITE = "#ffffff"
DEEP = "#0b1c31"
MINT = "#8debd0"
ORANGE = "#ffa860"


def num(x):
    return f"{x:.3f}".rstrip("0").rstrip(".") if x else "0"


class Canvas:
    def __init__(self, height, bg, title, detail):
        self.svg = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" width="{WIDTH}" height="{height}" role="img" aria-labelledby="title desc">',
            f'  <title id="title">{escape(title)}</title>',
            f'  <desc id="desc">{escape(detail)}</desc>',
            f'  <rect width="{WIDTH}" height="{height}" fill="{bg}"/>',
            '  <g font-family="Arial, Helvetica, sans-serif">',
        ]

    def add(self, item):
        self.svg.append("    " + item)

    def box(self, x, y, w, h, fill, r=0):
        self.add(
            f'<rect x="{num(x)}" y="{num(y)}" width="{num(w)}" height="{num(h)}" rx="{r}" fill="{fill}"/>'
        )

    def text(self, x, y, label, size=19, color=INK, bold=False, anchor="start"):
        weight = "bold" if bold else "normal"
        self.add(
            f'<text x="{num(x)}" y="{num(y)}" fill="{color}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}">{escape(str(label))}</text>'
        )

    def finish(self):
        return "\n".join([*self.svg, "  </g>", "</svg>", ""])


def tie_grid(training, items):
    """One row per park list. Group field lists only if their scores are identical."""
    support = score.frequency(items)
    cases = {}
    for game in c.GAMES:
        (core,) = c.legal(c.evidence(training, game, "FC"), c.PROBES, 2)
        pool = [k for k in c.PROBES if k not in core]
        (repair,) = c.legal(c.evidence(training, game, "F"), pool, 3)
        base = sum(support[game, k] > 0 for k in repair)
        change = Counter(
            sum(support[game, k] > 0 for k in trio)
            for trio in c.legal(c.evidence(training, game, "C"), pool, 3)
        )
        cases[game] = (base, change)
    ((r, park), (w, field)) = cases.values()
    block = gcd(*field.values())
    rows = sorted(park.elements())
    cols = [v for v, n in sorted(field.items()) for _ in range(n // block)]
    return r + w, rows, cols, block


def budget(summary):
    """Draw expected gains from each ranking relative to the same size draw."""
    import csv
    from fractions import Fraction
    from io import StringIO

    rows = list(csv.DictReader(StringIO(summary), delimiter="\t"))
    fig = Canvas(
        622,
        DEEP,
        "Which tests would we keep?",
        "Repairs beat changes with one or two spare checks per game. From three to "
        "thirteen, changes lead but both trail a uniform draw. At fourteen all tie.",
    )
    fig.text(48, 54, "How many extra checks per game?", 34, WHITE, True)
    quiet, rail = "#c1d3e4", "#324963"
    fig.text(
        49,
        92,
        "Mean matches above or below a uniform draw, summed over two games",
        22,
        quiet,
    )
    x = [125 + i * 72 for i in range(14)]

    def y(value):
        return 222 - 396 * float(value)

    fig.box(x[2] - 34, 130, 68, 372, "#243b56", 7)
    for i in range(1, -7, -1):
        pos = y(i / 10)
        fig.box(104, pos - 1, 988, 2 if i else 2.8, rail if i else quiet)
        label = f"{i / 10:+.1f}".replace("-", "−") if i else "0"
        fig.text(86, pos + 7, label, 19, quiet, anchor="end")
    for column, color, label, start in (
        ("mean_a", MINT, "Follow earlier repairs", 122),
        ("mean_b", ORANGE, "Follow other changes", 449),
    ):

        def point(a, b):
            if column == "mean_a":
                fig.add(
                    f'<circle cx="{a}" cy="{num(b)}" r="8" fill="{color}" stroke="{DEEP}" stroke-width="2.3"/>'
                )
            else:
                fig.add(
                    f'<path d="M{a} {num(b - 9)}l9 9 -9 9 -9 -9Z" fill="{color}" stroke="{DEEP}" stroke-width="2.3"/>'
                )

        values = [Fraction(r[column]) - Fraction(r["unranked"]) for r in rows]
        path = " ".join(f"{a},{num(y(v))}" for a, v in zip(x, values))
        fig.add(
            f'<polyline points="{path}" fill="none" stroke="{color}" stroke-width="3.8" stroke-linejoin="round"/>'
        )
        for a, v in zip(x[:-1], values[:-1]):
            point(a, y(v))
        point(start, 559)
        fig.text(start + 21, 566, label, 21, color, True)
    fig.add(
        f'<circle cx="{x[-1]}" cy="222" r="8" fill="{DEEP}" stroke="white" stroke-width="4"/>'
    )
    fig.box(757, 558, 26, 3, quiet)
    fig.text(795, 566, "Draw at the same budget", 21, quiet, True)
    for index, a in enumerate(x, 1):
        fig.text(a, 492, index, 21, WHITE if index == 3 else quiet, True, "middle")
    fig.text(x[2], 155, "Original", 18, WHITE, True, "middle")
    fig.text(1078, 153, "All included", 19, WHITE, True, "end")
    return fig.finish()


def ties(training, items):
    fixed, rows, cols, block = tie_grid(training, items)
    outcome = Counter(r + w for r in rows for w in cols)
    total = len(rows) * len(cols) * block
    first, actual = score.scores(score.evaluation(c.forecasts(training), items)[0])
    c.need(
        first == fixed == 1 and actual == 3 and (len(rows), len(cols)) == (10, 14),
        "Unexpected grid",
    )
    title = "All three hits depended on tie breaks"
    page = Canvas(
        612,
        PAPER,
        title,
        "Of 3,640 ways to resolve the tied choices, 858 favor repairs, 1,950 tie and 832 favor changes. "
        "Only 78 give the recorded three points for studying changes.",
    )
    page.text(30, 49, title, 34, INK, True)
    page.text(
        31,
        84,
        "Each number scores a list based on changes. The list based on repairs always scores one.",
        21,
        MUTED,
    )
    page.box(24, 109, 731, 446, WHITE, 15)
    page.box(772, 109, 344, 446, WHITE, 15)
    bg = ["#365579", "#e3e8ec", "#ade4d1", "#006553"]
    fg = [WHITE, INK, INK, WHITE]

    def tile(x, y, v):
        page.box(x, y, 32, 31, bg[v], 5)
        page.text(x + 16, y + 22, v, 19, fg[v], True, "middle")

    for w in (0, 1):
        left = 177 + 39 * cols.index(w) + 10 * w
        width = 39 * cols.count(w) - 7
        page.text(left + width / 2, 147, "3D field", 18, MUTED, False, "middle")
        page.text(
            left + width / 2,
            171,
            f"{w} hit" + ("" if w else "s"),
            19,
            INK,
            True,
            "middle",
        )
        page.box(left, 181, width, 2, "#cadae0")
    page.text(87, 171, "2D park", 18, INK, True, "middle")
    for r in (0, 1, 2):
        start = 195 + 35 * rows.index(r) + 4 * r
        h = 35 * rows.count(r) - 4
        page.text(
            87,
            start + h / 2 + 6,
            f"{r} hit" + ("" if r == 1 else "s"),
            19,
            INK,
            True,
            "middle",
        )
        page.box(151, start, 4, h, "#adc0ca", 2)
    for j, r in enumerate(rows):
        for i, w in enumerate(cols):
            tile(177 + 39 * i + 10 * w, 195 + 35 * j + 4 * r, r + w)
    page.text(797, 151, f"{total:,} possible lists", 23, INK, True)
    page.text(797, 181, "Changes scored", 18, MUTED)
    page.text(1091, 181, "Lists", 18, MUTED, False, "end")
    for v, title in enumerate(("Repairs win", "Tie", "Changes win", "Changes win")):
        y = 199 + 51 * v
        tile(797, y, v)
        page.text(841, y + 22, title, 18, INK)
        page.text(1091, y + 22, f"{outcome[v] * block:,}", 21, INK, True, "end")
    page.box(797, 409, 294, 2, "#d8e0df")
    page.text(797, 449, "The three squares", 22, bg[actual], True)
    page.text(797, 477, "at bottom right give", 20, INK)
    page.text(797, 504, "the recorded 3 to 1.", 20, INK)
    page.text(
        30,
        590,
        f"One row per park list. Each square groups {block} battlefield lists with the same result.",
        20,
        MUTED,
    )
    return page.finish()


def pod(page, x, y, angle):
    """Local +X points to the orange nose. Draw an asymmetric courier capsule."""
    page.add(f'<g transform="translate({x} {y}) rotate({num(-angle)})">')
    for s in (-1, 1):
        page.add(f'<g transform="scale(1 {s})">')
        page.add('<path fill="#65d2ba" d="M -36 6 L -42 31 L -29 31 L 4 15 L 5 9 Z"/>')
        page.add('<path fill="#28797b" d="M -36 8 L -42 31 L -35 30 L -23 9 Z"/>')
        page.add(
            '<path fill="#395773" d="M -46 5 L -45 17 L -32 19 L -20 17 L -17 5 Z"/>'
        )
        page.add('<path fill="#9cebd3" d="M -49 8 L -46 6 L -46 16 L -49 14 Z"/>')
        page.add("</g>")
    page.add(
        '<path fill="#eef6f4" d="M -34 -11 Q -28 -19 -15 -19 L 14 -16 Q 31 -14 51 0 Q 31 14 14 16 L -15 19 Q -28 19 -34 11 Z"/>'
    )
    page.add(
        '<path fill="#adc3d1" d="M -34 3 Q -15 11 35 7 Q 26 15 14 16 L -15 19 Q -28 19 -34 11 Z"/>'
    )
    page.add(
        '<path fill="#25465d" d="M 1 -11 Q 16 -11 26 0 Q 15 11 1 11 L -6 7 L -6 -7 Z"/>'
    )
    page.add('<path fill="#63bbb9" d="M 1 -8 Q 13 -8 19 -2 L 0 -1 L -2 -5 Z"/>')
    page.add('<path fill="#ff924d" d="M 24 -14 Q 39 -10 53 0 Q 39 10 24 14 L 30 0 Z"/>')
    page.add('<path fill="#ffd19d" d="M 30 -9 Q 39 -7 48 -1 L 36 -1 Z"/>')
    page.add(
        '<path fill="#365679" d="M -25 -9 L -10 -9 L -10 -6 L -25 -6 Z M -25 -3 L -10 -3 L -10 0 L -25 0 Z M -25 3 L -10 3 L -10 6 L -25 6 Z"/>'
    )
    page.add("</g>")


def label(angle):
    return (
        ("+" if angle > 0 else "")
        + str(int(angle)).replace("-", "\N{MINUS SIGN}")
        + "°"
    )


def split():
    title = "The same endpoints can hide a full extra turn"
    page = Canvas(
        514,
        DEEP,
        title,
        "Two independent 170 degree turns give a 340 degree path. "
        "The shortest world turn is minus 20 degrees. Halfway, their noses point opposite ways.",
    )
    page.text(31, 47, title, 33, WHITE, True)
    page.text(
        32,
        83,
        "The mount and local angle each move from 0° to +170°. Follow the orange nose.",
        20,
        "#b9cde0",
    )
    page.box(25, 138, 1090, 160, "#172e46", 13)
    page.box(25, 310, 1090, 160, "#172e46", 13)
    mount = joint.axis(1, 170)
    target = joint.mul(mount, mount)
    samples = list(joint.poses(mount, target, 1))
    for j, title in enumerate(("Local first", "World first")):
        y0 = 138 + 172 * j
        page.box(555, y0, 166, 160, "#253b50" if j else "#3b3340", 12)
        page.text(46, y0 + 61, title, 21, WHITE, True)
        page.text(
            46,
            y0 + 91,
            "+340° in total" if j == 0 else "\N{MINUS SIGN}20° in total",
            19,
            ORANGE if not j else MINT,
        )
    for i, instant in enumerate(("Start", "25%", "Halfway", "75%", "End")):
        x = 252 + 193 * i
        page.text(x, 120, instant, 19, WHITE, True, "middle")
        for j, q in enumerate(samples[i * joint.STEPS // 4]):
            y = 204 + 172 * j
            yaw = round(degrees(2 * atan2(q[1], q[3])))
            shown = yaw % 360 if not j else joint.wrap(yaw)
            page.box(x - 66, y - 1, 132, 2, "#577084")
            pod(page, x, y, shown)
            page.text(
                x,
                y + 76,
                label(shown),
                21,
                (ORANGE, MINT)[j] if i == 2 else WHITE,
                True,
                "middle",
            )
    page.text(
        31,
        499,
        "Midpoint correction for this short turn   ·   Keep the mount at +85° and key the pod locally at \N{MINUS SIGN}95°.",
        19,
        "#b9cde0",
    )
    return page.finish()
