"""Rebuild the three data tables and annotated gallery beside this file."""

from pathlib import Path

from stamps import (SIDES, VARIANTS, WIDTH, measure, pockets, positions, signs,
                    tables, views)

HERE = Path(__file__).resolve().parent
INK = "#12393b"
PAPER = "#faf6ec"
GOLD = "#f4b641"
RULE = "#c9c4b7"


def path(rows):
    """Merge identical runs on successive rows. Keep their exact cell edges."""
    active = {}
    result = []
    for y, bits in enumerate((*rows, 0)):
        runs = {}
        while bits:
            start = (bits & -bits).bit_length() - 1
            tail = bits >> start
            length = (tail ^ (tail + 1)).bit_length() - 1
            key = (start, length)
            runs[key] = active.pop(key, y)
            bits ^= ((1 << length) - 1) << start
        for (x, length), top in active.items():
            result.append(f"M{x} {top}h{length}v{y - top}h-{length}z")
        active = runs
    return "".join(result)


def crop(bits, n):
    # Leave out the one-cell flood border, after checking it really is empty.
    w = n + 2
    rows = tuple((bits >> (i * w + 1)) & ((1 << n) - 1) for i in range(1, n + 1))
    if sum(row.bit_count() for row in rows) != bits.bit_count():
        raise ValueError("Expected an empty border")
    return rows


def gallery(first):
    rank, n, seed, px, py, side = first
    if rank != 0:
        raise ValueError("Update the captions for the new example before rendering")
    hand = "left" if side == -1 else "right"
    other = "right" if hand == "left" else "left"
    grid = [view for view in positions() if view[0] == (n, px, py)]
    columns = (284, 538, 792)
    names = ("Plain ink", "Grain · 1 px", "Grain · 8 px")
    phases = {-2: "−½", -1: "−¼", 0: "0", 1: "¼"}
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="626" '
        'viewBox="0 0 960 626" role="img" aria-labelledby="title desc">',
        '<title id="title">Which side kept the opening?</title>',
        f'<desc id="desc">Three source stamps have a diamond on the {hand}. '
        f'At {n} pixels across, the only enclosed space in the grain version '
        f'is on the {other}. The wider margin restores the {hand} opening.</desc>',
        f'<rect width="960" height="626" fill="{PAPER}"/>',
        '<path d="M28 68H932M28 316H932M28 577H932" '
        f'fill="none" stroke="{RULE}"/>',
    ]

    def label(x, y, message, size, anchor="start", bold=False, color=INK, serif=False):
        family = "Georgia,serif" if serif else "Arial,sans-serif"
        weight = 700 if bold else 400
        svg.append(f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{anchor}" '
                   f'font-family="{family}" font-size="{size}" '
                   f'font-weight="{weight}">{message}</text>')

    label(28, 45, "Which side kept the opening?", 32, serif=True)
    label(932, 44, f"Seed {seed}   ·   x {phases[px]} px   ·   y {phases[py]} px",
          17, "end")
    label(28, 198, "Source", 22, bold=True)
    label(28, 224, "192 × 192 px", 17)
    label(28, 407, "Sampled", 22, bold=True)
    label(28, 433, f"{n} × {n} px", 17)
    label(28, 457, "Enlarged", 17)
    for cx, art, name in zip(columns, VARIANTS, names):
        pair = signs(seed, art)
        idx = SIDES.index(side)
        kinds, masks, _ = dict(views(pair, grid))["half", n, px, py]
        if kinds[idx] != ("wrong" if art == "grain" else "aligned"):
            raise ValueError("Label and mask disagree")
        gap, = pockets(masks[idx], n + 2)
        label(cx, 98, name, 20, "middle", bold=True)
        svg.extend([
            f'<path id="{art}-source" fill="{INK}" shape-rendering="crispEdges" '
            f'transform="translate({cx - 96} 112)" d="{path(pair[idx])}"/>',
            f'<g transform="translate({cx - 96} 335) scale({WIDTH // n})">',
            f'<rect width="{n}" height="{n}" fill="#fffdf8"/>',
            f'<path id="{art}-sample" fill="{INK}" d="{path(crop(masks[idx], n))}"/>',
            f'<path id="{art}-gap" fill="{GOLD}" d="{path(crop(gap, n))}"/>',
        ])
        lines = "".join(f"M{i} 0V{n}M0 {i}H{n}" for i in range(n + 1))
        svg.extend([f'<path d="{lines}" stroke="{RULE}" stroke-opacity=".5" '
                    'stroke-width=".04" fill="none"/>', '</g>'])
        where = other if kinds[idx] == "wrong" else hand
        color = "#a33b1d" if where != hand else INK
        label(cx, 558, where.capitalize(), 21, "middle", True, color)
    svg.append(f'<rect x="28" y="594" width="15" height="15" fill="{GOLD}" '
               'stroke="#945b0c"/>')
    label(54, 608, "Enclosed space", 17)
    label(932, 608, "Cut margins measured on the source", 17, "end")
    svg.append("</svg>")
    return "\n".join(svg) + "\n"


def build():
    joint, same, errors, first = measure()
    return {**tables(joint, same, errors), "stamps.svg": gallery(first)}


if __name__ == "__main__":
    for filename, body in build().items():
        (HERE / filename).write_text(body, encoding="utf-8", newline="\n")
        print(filename)
