"""Two diagrams of the exact masks, without raster or font dependencies."""

from hook import BADGES, W, capture, legal, pixels

INK = "#142c38"
MUTED = "#46616a"
CLEAR = "#007760"
BLOCKED = "#a64025"
PROBE = "#3b37ac"


def start(title, description, h):
    return [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 {h}" role="img" aria-labelledby="title desc">',
        f'<title id="title">{title}</title><desc id="desc">{description}</desc>',
        '<rect width="100%" height="100%" rx="16" fill="#f6f5ee"/>',
        '<g font-family="Segoe UI, DejaVu Sans, sans-serif">',
    ]


def text(x, y, s, size=22, bold=False, color=INK, middle=False):
    anchor = "middle" if middle else "start"
    return (
        f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{700 if bold else 400}" '
        f'fill="{color}" text-anchor="{anchor}">{s}</text>'
    )


def board(case, x, y, show=False):
    """20 px per mask cell. All outlines use cell boundaries."""
    commands = []
    for i in pixels(case.mask):
        j, k = divmod(i, W)
        commands.append(f"M{k * 20} {j * 20}h20v20h-20z")
    lines = "".join(f"M{i * 20} 0v220" for i in range(16))
    lines += "".join(f"M0 {j * 20}h300" for j in range(12))
    yield f'<g transform="translate({x} {y})">'
    yield '<rect width="300" height="220" fill="white"/>'
    yield f'<path d="{"".join(commands)}" fill="#e9935b"/>'
    yield f'<path d="{lines}" stroke="#aabec0" stroke-width=".9" opacity=".7"/>'
    for badge in BADGES[1:]:
        style = (
            f'stroke="{BLOCKED}" stroke-dasharray="9 5"'
            if badge.mask & case.mask
            else f'stroke="{CLEAR}"'
        )
        yield (
            f'<rect x="{badge.x * 20 + 2}" y="{badge.y * 20 + 2}" width="96" height="56" '
            f'fill="none" rx="4" stroke-width="4" {style}/>'
        )
    if show:
        for cx, cy in ((150, 90), (10, 150)):
            yield (
                f'<circle cx="{cx}" cy="{cy}" r="8" stroke="{PROBE}" fill="none" stroke-width="4"/>'
            )
    else:
        yield f'<path d="M144 130h12M150 124v12" stroke="{INK}" stroke-width="3"/>'
    yield "</g>"


def three(cases):
    out = start(
        "No position works for all three",
        "Top is blocked in 00N, right in 04N and left in 07N. "
        "Each pair has one clear position in common. The cross marks the hook.",
        404,
    )
    out.append(text(46, 47, "Which prompt positions stay clear?", 31, True))
    out.append(
        text(
            46,
            82,
            "Orange cells are protected across three frames. A dashed outline marks a collision.",
            22,
            False,
            MUTED,
        )
    )
    words = {"T": "top", "L": "left", "R": "right"}
    for x, c in zip((46, 410, 774), (cases[0], cases[12], cases[21])):
        out.extend(board(c, x, 114))
        caption = " or ".join(words[k] for k in legal(c.mask)).capitalize()
        out.append(text(x, 375, c.id, 21, True, MUTED))
        out.append(text(x + 72, 375, caption, 23, True, CLEAR))
    return "\n".join(out + ["</g>", "</svg>", ""])


def wider(cases):
    narrow, wide = cases[7], capture(5)[7]
    out = start(
        "The two probes choose the wrong side",
        "For case 02P, a three-pixel cable leaves the first probe clear. "
        "A five-pixel cable occupies that probe. The other probe sees the port mark, "
        "so the tree proposes right and hides ten protected pixels. Top still fits.",
        396,
    )
    out.append(text(46, 50, "Same hook and indicator. Wider cable.", 31, True))
    for x, c in ((46, narrow), (397, wide)):
        out.extend(board(c, x, 88, True))
    out.append(text(46, 350, "3 px", 22, True, MUTED))
    out.append(text(115, 350, "Try top", 23, True, CLEAR))
    out.append(text(397, 350, "5 px", 22, True, MUTED))
    out.append(text(466, 350, "Try right", 23, True, BLOCKED))
    out.append(text(744, 112, "First probe", 23, True, PROBE))
    out.append(text(744, 144, "The upper cell changes", 21))
    out.append(text(744, 171, "from clear to occupied.", 21))
    out.append(text(744, 218, "Second probe", 23, True, PROBE))
    out.append(text(744, 250, "The left edge is occupied.", 21))
    out.append(text(744, 277, "This points to the right.", 21))
    out.append(text(744, 327, f"Right covers {wide.overlaps[3]} cells.", 22, True, BLOCKED))
    out.append(text(744, 356, "Top still fits.", 22, True, CLEAR))
    return "\n".join(out + ["</g>", "</svg>", ""])
