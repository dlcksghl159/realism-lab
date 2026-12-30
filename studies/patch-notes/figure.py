"""A measured view of the column tie and three traces from the scanner fixture."""

import sys
from math import hypot
from xml.sax.saxutils import escape

if __name__ == "__main__":
    sys.dont_write_bytecode = True

from cycle import EXAMPLE, MODES, POSTS, columns, project, rank, route
from editions import require
from survey import editions_in, reference_groups


INK, NOTE, PAPER = "#123640", "#456168", "#FAF8F0"
GOLD, ICE = "#FFD18A", "#75E5D5"
COPPER, PINE = "#96400A", "#00675F"


def diagram():
    pose = 256
    cols = columns(pose)
    view = {p: (int(x) + 34, int(y) + 124) for p, (x, y) in zip(POSTS, project(pose))}
    material = dict(zip(POSTS, EXAMPLE))
    require(cols["B"] == cols["C"] == 272, "Illustrated tie")

    def sample(policy, lens):
        return route(rank(policy, lens, material, cols), "D")[:3]

    upper, lower = [sample("Mask", lens) for lens in MODES]
    both = sample("Switch", 1)
    require(
        (upper, lower, both, sample("Switch", -1)) == ("DAB", "DAC", "DAB", "DAB"),
        "Illustrated paths",
    )
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="568" '
        'viewBox="0 0 1120 568" role="img" aria-labelledby="title desc">',
        '<title id="title">The second press gives the lens away</title>',
        '<desc id="desc">The game hides the lens. A and D have stripes, B is plain and C has dots. '
        "B and C line up in one screen column. From D the first press always reaches A. "
        "The second reaches B with a stripe lens and C with a dot lens. "
        "Breaking column ties by letter sends both paths to B.</desc>",
        f'<rect width="1120" height="568" fill="{PAPER}"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def box(x, y, w, h, color, radius=0):
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" rx="{radius}"/>')

    def dot(x, y, r, color):
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>')

    def text(x, y, value, size=21, color=INK, weight=400, anchor="start"):
        out.append(
            f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" '
            f'text-anchor="{anchor}">{escape(str(value))}</text>'
        )

    def path(d, color, width=1, extra=""):
        out.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" {extra}/>')

    def arrow(a, b, color, left=31, right=33, size=11, width=4):
        x, y = a
        u, v = b
        length = hypot(u - x, v - y)
        dx, dy = (u - x) / length, (v - y) / length
        tip_x, tip_y = u - dx * right, v - dy * right
        tail_x, tail_y = x + dx * left, y + dy * left
        wing_x, wing_y = tip_x - dx * size, tip_y - dy * size
        path(f"M{tail_x:.2f} {tail_y:.2f} L{wing_x:.2f} {wing_y:.2f}", color, width)
        a, b = size * dy * 0.66, size * dx * 0.66
        out.append(
            f'<path d="M{tip_x:.2f} {tip_y:.2f}L{wing_x - a:.2f} {wing_y + b:.2f}'
            f'L{wing_x + a:.2f} {wing_y - b:.2f}Z" fill="{color}"/>'
        )

    def coating(x, y, kind, color):
        if kind == 1:
            for i in (-6, 0, 6):
                path(f"M{x + i - 3} {y + 7}l6 -14", color, 3.5)
        if kind == -1:
            for i, j in ((-6, -5), (6, -5), (0, 5)):
                dot(x + i, y + j, 3.6, color)

    text(34, 52, "The second press gives the lens away", 36, weight=700)
    text(
        34,
        91,
        "The score is hidden. A tie in screen column 272 keeps two posts in the order they arrived.",
        23,
        NOTE,
    )
    box(34, 124, 544, 360, "#0D333E")
    # Original contour lines sit behind the four projected anchors.
    out.append('<g transform="translate(34 124)">')
    out.append('<path d="M0 0H175C156 72 83 26 71 91Q44 146 0 137Z" fill="#184953"/>')
    out.append('<path d="M544 360H352C370 302 446 335 465 271Q479 205 544 217Z" fill="#164853"/>')
    for i in range(6):
        path(
            f"M0 {75 + i * 22}Q{26 + i * 8} {82 + i * 21} {40 + i * 12} {44 + i * 15}"
            f"C{64 + i * 9} {3 + i * 14} {81 + i * 22} {45 + i * 9} {105 + i * 21} 0",
            "#2C5960",
            1.4,
        )
        path(
            f"M544 {287 - i * 22}Q{521 - i * 9} {274 - i * 23} {496 - i * 11} {311 - i * 13}"
            f"C{479 - i * 16} {348 - i * 13} {466 - i * 20} {312 - i * 9} {437 - i * 20} 360",
            "#2B5B60",
            1.4,
        )
    for x in range(32, 540, 48):
        for y in range(36, 338, 48):
            dot(x, y, 1.1, "#477078")
    for x in range(16, 540, 16):
        length = 12 if x % 64 == 16 else 6
        path(f"M{x} 0v{length}M{x} 360v-{length}", "#7DA1A1", 1.2)
    out.append("</g>")
    mid, _ = view["B"]
    path(f"M{mid} 174V447", "#9FBAB6", 2, 'stroke-dasharray="4 6"')
    box(mid - 55, 136, 110, 35, "#244F57", 10)
    text(mid, 161, "x = 272", 21, PAPER, 700, "middle")
    for i, pair in enumerate((upper[:2], upper[1:], lower[1:])):
        arrow(*(view[p] for p in pair), (PAPER, GOLD, ICE)[i], left=38, right=40, size=14, width=4)
    for letter, (x, y) in view.items():
        rim = {"B": GOLD, "C": ICE}.get(letter, PAPER)
        dot(x, y, 31, rim)
        dot(x, y, 28, INK)
        text(x, y + (9 if material[letter] == 0 else 2), letter, 27, rim, 700, "middle")
        coating(x, y + 14, material[letter], rim)
    text(view["D"][0] + 44, 311, "Start", 20, PAPER, 700)
    text(mid + 44, 247, "Row 116", 18, GOLD)
    text(mid + 44, 375, "Row 244", 18, ICE)
    box(34, 432, 202, 38, "#0D333E", 5)
    text(52, 457, "Projected centers", 20, PAPER)

    horizontal = (825, 936, 1047)
    text(617, 154, "TEST LENS", 17, NOTE, 700)
    for x, label in zip(horizontal, ("START", "NEXT", "NEXT")):
        text(x, 154, label, 17, NOTE, 700, "middle")
    path("M616 172H1086M616 351H1086", "#BACBC6", 2)
    text(616, 390, "With ties broken by letter", 25, INK, 700)
    for y, name, result, lens, color in (
        (221, "Stripes", upper, 1, COPPER),
        (304, "Dots", lower, -1, PINE),
        (447, "Either", both, 0, INK),
    ):
        if lens:
            dot(637, y, 19, color)
            coating(637, y, lens, PAPER)
        text(671 if lens else 617, y + 8, name, 23, color, 700)
        for x1, x2 in zip(horizontal, horizontal[1:]):
            arrow((x1, y), (x2, y), NOTE, left=35, right=35, size=10, width=3)
        for j, (x, p) in enumerate(zip(horizontal, result)):
            dot(x, y, 28, color if j == 2 else "#DFE9E4")
            text(x, y + 9, p, 26, PAPER if j == 2 else INK, 700, "middle")

    path("M34 506H1086", "#BACBC6", 1.5)
    text(34, 542, "Both lenses still reach all four posts. Only the order changes.", 24, INK, 700)
    return "\n".join(out + ["</g>", "</svg>", ""])


def packing(catalog, items):
    yearly = editions_in(2023, catalog, items)
    groups = [part for g in yearly.values() for part in reference_groups(g)]
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="398" '
        'viewBox="0 0 1120 398" role="img" aria-labelledby="title desc">',
        '<title id="title">Five actions share one reference</title>',
        '<desc id="desc">A filled circle counts once. Rings are further items in the same category '
        "and reference group. The 2023 control count goes from 22 items to 16 groups. "
        "Readouts go from 18 to 17. Five controls share number 5371.</desc>",
        f'<rect width="1120" height="398" fill="{PAPER}"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def label(x, y, value, size=21, color=INK, weight=400, anchor="start"):
        out.append(
            f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" '
            f'text-anchor="{anchor}">{value}</text>'
        )

    label(34, 52, "Five actions share one reference", 36, weight=700)
    label(
        34,
        90,
        "Each circle is a 2023 item. Hollow circles repeat a vote in the same category and group.",
        22,
        NOTE,
    )
    label(917, 143, "ITEMS", 17, NOTE, 700, "middle")
    label(1037, 143, "GROUPS", 17, NOTE, 700, "middle")
    out.append('<path d="M865 127V328M34 343H1086" stroke="#BACBC6" stroke-width="1.5"/>')
    for y, target, name, color in [(177, "A", "Actions", PINE), (275, "R", "Readouts", COPPER)]:
        votes = [[i for i in part if i.test == target] for part in groups]
        active = sorted((g for g in votes if g), key=lambda g: (-len(g), min(i.line for i in g)))
        label(34, y + 8, name, 23, color, 700)
        x = 175
        repeated = []
        for part in active:
            start = x
            for index in range(len(part)):
                fill = color if not index else PAPER
                out.append(
                    f'<circle cx="{x}" cy="{y}" r="9.5" fill="{fill}" stroke="{color}" stroke-width="3"/>'
                )
                x += 29
            if len(part) > 1:
                (shared,) = set.intersection(*(set(i.refs) for i in part))
                repeated.append((shared, len(part)))
                out.append(
                    f'<path d="M{start - 9} {y + 18}v6H{x - 20}v-6" fill="none" stroke="{color}" stroke-width="2"/>'
                )
                label((start + x - 29) // 2, y + 47, f"#{shared}", 18, color, 700, "middle")
                x += 16
        expected = [(5371, 5), (5477, 2), (5415, 2)] if target == "A" else [(5439, 2)]
        require(repeated == expected, "Reference chart")
        for col, v in ((917, sum(map(len, active))), (1037, len(active))):
            label(col, y + 11, v, 34, color, 700, "middle")
    label(
        34, 379, "Only these two categories are shown. One group can count in both rows.", 21, NOTE
    )
    return "\n".join(out + ["</g>", "</svg>", ""])


if __name__ == "__main__":
    print(diagram(), end="")
