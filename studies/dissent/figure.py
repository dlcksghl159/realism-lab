"""Draw the selected witness directly from the two binary display tracks."""

import sys

if __name__ == "__main__":
    # Set this before local imports to keep the command read-only.
    sys.dont_write_bytecode = True

from view import A, B, HOLD, VIEWS, expose, signatures
from runs import require

LEFT = 92
STEP = 24
COLS = 36
INK = "#102f38"
TEAL = "#00675c"
RUST = "#9c3a18"
GREY = "#48636a"


def diagram():
    a, b = [signatures(loop, ((0, COLS),))[54 // HOLD][0] for loop in (A, B)]
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1048 552" width="1048" '
        'height="552" role="img" aria-labelledby="title desc">',
        '<title id="title">Two inspection windows and the same two moving tabs</title>',
        '<desc id="desc">With the openings 160 pixels apart the second view repeats '
        "the first. At 240 pixels apart the tab positions differ twice in the second opening. "
        "The covered portions are hatched.</desc>",
        '<defs><pattern id="shade" width="8" height="8" patternUnits="userSpaceOnUse">'
        '<rect width="8" height="8" fill="#e0e5df"/>'
        '<path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="#bac8c4"/></pattern></defs>',
        '<rect width="1048" height="552" fill="#f8f6ee" rx="18"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def label(x, y, s, size=20, color=INK, weight=400, anchor="start"):
        lines.append(
            f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
            f'font-weight="{weight}" text-anchor="{anchor}">{s}</text>'
        )

    def box(x, y, w, h, fill):
        lines.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>')

    label(44, 47, "The same two motions at 100 px/s", 30, weight=700)
    label(44, 78, "Both loops start on frame 54. Each column lasts six frames at 60 fps.", 21, GREY)
    for key, y in (("pitch160", 153), ("pitch240", 350)):
        ranges = expose(VIEWS[key], 8)
        require(all(n % HOLD == 0 for pair in ranges for n in pair), "Split pose in chart")
        slots = [(i // HOLD, j // HOLD) for i, j in ranges]
        seen = {t for i, j in slots for t in range(i, j)}
        differences = sorted(t for t in seen if a[t] != b[t])
        require(differences == ([] if key == "pitch160" else [29, 31]), "Changed witness")
        pitch = VIEWS[key][1][0]
        label(LEFT, y - 18, f"Openings {pitch} px apart", 23, weight=700)
        label(
            LEFT + COLS * STEP,
            y - 18,
            "Tabs differ twice" if differences else "Tabs match",
            21,
            RUST if differences else TEAL,
            700,
            "end",
        )
        box(LEFT, y, STEP * COLS, 116, "url(#shade)")
        for lo, hi in slots:
            x, w = LEFT + STEP * lo, STEP * (hi - lo)
            box(x, y, w, 116, "#ffffff")
            box(x, y, w, 4, TEAL)
            for t in range(lo + 1, hi):
                box(LEFT + t * STEP, y + 4, 1, 112, "#dee8e7")
        for t in differences:
            box(LEFT + t * STEP, y + 4, STEP, 112, "#ffd399")
            x = LEFT + t * STEP + STEP // 2
            lines.append(f'<path d="M{x} {y + 117}l-7 9h14z" fill="{RUST}"/>')
        for c, tag, row in ((0, "A", a), (1, "B", b)):
            base = y + 47 + 53 * c
            label(48, base - 3, tag, 25, INK, 700)
            for lo, hi in slots:
                path = [f"M{LEFT + lo * STEP + 2} {base - 21 * int(row[lo])}"]
                for t in range(lo, hi):
                    if row[t] != row[t - 1] and t != lo:
                        path.append(f"V{base - 21 * int(row[t])}")
                    path.append(f"H{LEFT + (t + 1) * STEP - (2 if t + 1 == hi else 0)}")
                lines.append(
                    f'<path d="{"".join(path)}" fill="none" stroke="{INK}" '
                    'stroke-width="5" stroke-linejoin="round"/>'
                )
    for x, text, fill in (
        (92, "In view", TEAL),
        (307, "Covered", "url(#shade)"),
        (533, "Different tab positions", "#ffd399"),
    ):
        box(x, 503, 28, 20, fill)
        label(x + 40, 520, text, 20, INK)
    lines.extend(("</g>", "</svg>"))
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    print(diagram(), end="")
