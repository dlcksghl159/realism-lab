"""Plot signed offsets on the same ruler in both views."""


def turn(row):
    center, scale = 590, 16
    ink, muted, rule = "#122f39", "#476169", "#c4d2cd"
    amber, teal = "#aa3d1d", "#006658"
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 408" '
        'width="980" height="408" role="img" aria-labelledby="title desc">',
        '<title id="title">Horizontal position of the buoy at the turn</title>',
        '<desc id="desc">At two seconds A is nearer the image center in the side '
        "view and B is nearer in perspective. Signed distances are in pixels.</desc>",
        '<rect width="980" height="408" rx="18" fill="#faf8ee"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def text(x, y, label, size=18, color=ink, weight=400, anchor="start"):
        parts.append(
            f'<text x="{x:.2f}" y="{y}" fill="{color}" font-size="{size}" '
            f'font-weight="{weight}" text-anchor="{anchor}">{label}</text>'
        )

    def mark(x, y, first):
        if first:
            parts.append(
                f'<rect x="{x - 15:.2f}" y="{y - 15}" width="30" height="30" '
                f'rx="3" fill="{amber}"/>'
            )
        else:
            parts.append(f'<circle cx="{x:.2f}" cy="{y}" r="16" fill="{teal}"/>')
        text(x, y + 6, "A" if first else "B", 18, "#ffffff", 700, "middle")

    text(34, 46, "Where is the buoy at the turn?", 29, ink, 700)
    text(35, 77, "2.00 s   ·   24 Hz   ·   1,030 × 726", 18, muted)
    for x, label, first in [(638, "Endpoint", True), (808, "Segment", False)]:
        mark(x, 51, first)
        text(x + 26, 58, label, 20, ink, 700)
    parts.append(f'<path d="M34 101H946" stroke="{rule}" fill="none"/>')
    text(center, 137, "Image center", 17, ink, 700, "middle")
    for n in [-20, -10, 0, 10, 20]:
        x = center + n * scale
        parts.append(
            f'<path d="M{x} 148V339" stroke="{rule if n else muted}" '
            f'stroke-width="{1 if n else 2}"/>'
        )
        label = f"{n:+}".replace("-", "−") if n else "0"
        text(x, 369, label, 19, muted, 400, "middle")
    text(35, 369, "Offset in pixels", 18, muted)
    for i, (name, y) in enumerate([("2D section", 205), ("3D perspective", 308)]):
        a, b = row[2 * i : 2 * i + 2]
        first = abs(a) < abs(b)
        text(34, y - 10, name, 23, ink, 700)
        text(
            35,
            y + 17,
            ("A" if first else "B") + " is closer",
            18,
            amber if first else teal,
        )
        parts.append(f'<path d="M245 {y}H935" stroke="{rule}" stroke-width="2"/>')
        for j, value in enumerate((a, b)):
            x = center + scale * value
            mark(x, y, j == 0)
            parts.append(
                f'<rect x="{x - 37:.2f}" y="{y - 46}" width="74" height="24" fill="#faf8ee"/>'
            )
            text(
                x,
                y - 27,
                f"{value:+.2f}".replace("-", "−"),
                20,
                amber if j == 0 else teal,
                700,
                "middle",
            )
    return "\n".join(parts + ["</g>", "</svg>", ""])
