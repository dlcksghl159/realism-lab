"""Original numerical diagrams. Keep labels tied to the verified rows."""

import csv
from xml.sax.saxutils import escape

from cabinet import HEIGHT, WIDTH, hits, reference
from screen import PASS, need

INK = "#132e3a"
MUTED = "#415b64"
PAPER = "#f9f6ee"
GRID = "#d7dcd4"
TEAL = "#0a685d"
AMBER = "#a43d22"
BLUE = "#295978"
PARTS = {"take": "#b9d3df", "block": "#b94626", "release": TEAL, "blank": "#e6e6df"}


class Figure:
    def __init__(self, height, title, description):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="{height}" '
            f'viewBox="0 0 1080 {height}" role="img" aria-labelledby="name context">',
            f'<title id="name">{escape(title)}</title>',
            f'<desc id="context">{escape(description)}</desc>',
            '<g font-family="Arial, sans-serif">',
        ]
        self.rect(0, 0, 1080, height, PAPER)

    def rect(self, x, y, w, h, fill, radius=0):
        self.parts.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}"/>'
        )

    def path(self, d, color=GRID, width=1, dashed=False):
        dash = ' stroke-dasharray="7 5"' if dashed else ""
        self.parts.append(
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}"{dash}/>'
        )

    def text(self, x, y, s, size=18, color=INK, bold=False, anchor="start"):
        self.parts.append(
            f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
            f'font-weight="{700 if bold else 400}" fill="{color}">{escape(s)}</text>'
        )

    def dot(self, x, y, color, square=False):
        if square:
            self.rect(x - 5, y - 5, 10, 10, color)
        else:
            self.parts.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{color}"/>')

    def finish(self):
        return "\n".join(self.parts + ["</g>", "</svg>", ""])


def rows(data):
    return csv.DictReader(data.splitlines(), delimiter="\t")


def reading(matches, changes):
    sample = [
        ("p552", "Twig reduction"),
        ("n108", "Hidden hand"),
        ("n24", "Reflection"),
        ("p934", "Frozen view"),
        ("q300", "Glossy relief"),
    ]
    entries = {r["id"]: r for r in rows(matches)}
    detail = next(r for r in rows(changes) if r["word"] == "ja.camera")
    fig = Figure(
        442,
        "Four places on the reading list",
        "A constructed order. The extra Japanese match for twig reduction displaces a material "
        "test on relief. Two detail checks now agree. A frozen view uses a slot in both readings.",
    )
    fig.text(42, 48, "One order, two different proposals", 30, INK, True)
    fig.text(42, 81, "A constructed example. Read the first four matches in each row.", 20, MUTED)
    left = 216
    colors = {"M": TEAL, "D": BLUE, PASS: MUTED}
    names = {"M": "Material", "D": "Detail", PASS: "No vote"}
    for j, (key, name) in enumerate(sample):
        x = left + 140 * j + 64
        fig.text(x, 131, key, 18, INK, True, "middle")
        fig.text(x, 155, name, 16, MUTED, False, "middle")
    fig.text(983, 155, "Advance", 17, MUTED, True, "middle")
    for panel, label in enumerate(("English", "+ Japanese")):
        y = 181 + panel * 77
        fig.text(42, y + 35, label, 21, INK, True)
        actions = []
        for j, (key, _) in enumerate(sample):
            entry = entries[key]
            code = entry["action"]
            hit = entry["en.camera"] != PASS or (panel and entry["ja.camera"] != PASS)
            read = hit and len(actions) < 4
            x = left + 140 * j
            fig.rect(x, y, 128, 54, colors[code] if read else "#e5e6dd", 6)
            value = names[code] if read else ("Later" if hit else "No match")
            fig.text(x + 64, y + 34, value, 18, "white" if read else MUTED, read, "middle")
            if read:
                actions.append(code)
        outcome = ("M", "D")[panel]
        need(len(actions) == 4 and actions.count(outcome) == 2, "Example order changed")
        fig.text(983, y + 35, names[outcome], 22, colors[outcome], True, "middle")
    fig.path("M42 342 H1038")
    fig.text(42, 376, "Across all possible orders", 20, INK, True)
    changed, switched = (float(detail[k]) for k in ("different_set_pct", "switch_pct"))
    fig.text(
        42,
        410,
        f"The four-note set changes in {changed:.2f}% of orders. One family replaces another in {switched:.2f}%.",
        20,
        MUTED,
    )
    return fig.finish()


def coverage(fig, view, left):
    """Draw each cell exactly once, coalescing adjacent cells of the same class."""
    size = 13
    count = 0
    for row, v in enumerate(range(HEIGHT, -HEIGHT - 1, -1)):
        goal = [reference(hits(view, 0, u, v)) for u in range(-WIDTH, WIDTH + 1)]
        count += goal.count("block")
        start = 0
        y = 156 + row * size
        while start < len(goal):
            stop = start + 1
            name = goal[start]
            while stop < len(goal) and goal[stop] == name:
                stop += 1
            fig.rect(left + start * size, y, (stop - start) * size, size, PARTS[name])
            if name == "release":
                for x in range(left + start * size, left + stop * size, size):
                    fig.rect(x + 4, y + 4, 5, 5, "white")
            start = stop
    marker = (left + 16 * size, 156 + 4 * size)
    x, y = marker
    fig.path(f"M{x - 2} {y - 2} h17 v17 h-17 Z", "white", 6)
    fig.path(f"M{x - 2} {y - 2} h17 v17 h-17 Z", INK, 3)
    answer = reference(hits(view, 0, 0, 4))
    header = "2D board" if view == "board" else "3D perspective"
    fig.text(left, 137, header, 22, INK, True)
    fig.text(left + 429, 137, f"{count} blocked", 18, MUTED, False, "end")
    fig.text(left, 409, "Marked address", 18, MUTED)
    fig.text(left + 154, 409, answer.title(), 18, INK, True)


def graph(fig, records, left, field, label, limit, ticks):
    top, height, width = 533, 181, 405
    fig.text(left - 18, 504, label, 21, INK, True)
    for tick in ticks:
        y = round(top + height * (1 - tick / limit), 2)
        fig.path(f"M{left} {y} h{width}")
        fig.text(left - 12, y + 5, str(tick), 15, MUTED, False, "end")
    for i in range(7):
        x = left + width * i / 6
        fig.text(x, top + height + 26, str(i + 1), 16, INK, False, "middle")
    fig.text(
        left + width / 2,
        top + height + 54,
        "Hits retained before sorting",
        17,
        MUTED,
        False,
        "middle",
    )
    for view, color, square in (("board", TEAL, False), ("perspective", AMBER, True)):
        values = [float(r[field]) for r in records if r["policy"] == "prefix" and r["view"] == view]
        coords = [
            (left + width * i / 6, round(top + height * (1 - y / limit), 2))
            for i, y in enumerate(values)
        ]
        fig.path("M" + " L".join(f"{x} {y}" for x, y in coords), color, 3, square)
        for x, y in coords:
            fig.dot(x, y, color, square)


def cabinet_figure(table):
    fig = Figure(
        803,
        "A tap at the same shelf coordinate",
        "At the marked address the flat view allows Take. The band blocks it in perspective. "
        "Retaining two hits in arbitrary order instead of one raises both overall accuracy and "
        "the share of orders activating an item through the band.",
    )
    fig.text(42, 48, "What should this tap do?", 30, INK, True)
    fig.text(
        42,
        82,
        "Same 33 × 17 addresses at the center pose. The front of the cabinet projects differently.",
        20,
        MUTED,
    )
    coverage(fig, "board", 61)
    coverage(fig, "perspective", 590)
    for j, (key, color) in enumerate(PARTS.items()):
        y = 168 + 54 * j
        fig.rect(530, y, 20, 16, color, 2)
        if key == "release":
            fig.rect(537, y + 5, 6, 6, "white")
        fig.text(540, y + 36, key.title(), 16, INK, False, "middle")
    fig.path("M42 435 H1038")
    fig.text(42, 465, "All three poses", 18, MUTED, True)
    for x, title, color, square in (
        (644, "2D board", TEAL, False),
        (818, "3D perspective", AMBER, True),
    ):
        fig.path(f"M{x} 459 h38", color, 3, square)
        fig.dot(x + 19, 459, color, square)
        fig.text(x + 50, 465, title, 17, color, True)
    records = list(rows(table))
    graph(
        fig,
        records,
        80,
        "right_pct_all",
        "Exact answers on all taps (%)",
        100,
        (0, 25, 50, 75, 100),
    )
    graph(fig, records, 610, "leak_pct_blocks", "Take on blocked taps (%)", 35, (0, 10, 20, 30))
    return fig.finish()
