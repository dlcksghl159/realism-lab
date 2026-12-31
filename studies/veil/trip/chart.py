"""Draw the three planned comparisons with a common zero and scale."""


def chart(means):
    ink = "#16373d"
    rust = "#ac4428"
    teal = "#006e68"
    background = "#fbf7ec"
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="404" '
        'viewBox="0 0 1000 404" role="img" aria-labelledby="name desc">',
        '<title id="name">Depth fog minus a uniform veil</title>',
        '<desc id="desc">With near detail on, frame change rises in the forward '
        'view and falls in the side view. The difference made by the posts '
        'in luminance goes the other way. In the second forward window, '
        'the mean absolute change in RGB also differs in sign from luminance.</desc>',
        f'<rect width="1000" height="404" fill="{background}"/>',
    ]

    def text(x, y, value, size, color=ink, anchor="start", weight=400, serif=False):
        face = "Georgia,serif" if serif else "Arial,sans-serif"
        lines.append(f'<text x="{x}" y="{y}" font-family="{face}" font-size="{size}" '
                     f'font-weight="{weight}" fill="{color}" '
                     f'text-anchor="{anchor}">{value}</text>')

    text(24, 42, "Depth fog minus a uniform veil", 31, serif=True)
    text(24, 71, "Near detail on   ·   Change in millionths of linear light", 17)
    text(975, 40, "+ Larger with depth fog", 18, teal, "end", 700)
    text(975, 67, "− Larger with the veil", 18, rust, "end", 700)
    text(24, 112, "View", 17, weight=700)
    text(145, 112, "Post depth", 17, weight=700)
    columns = ((357, "Frame change", "on"), (607, "Hide posts · luminance", "post"),
               (857, "Hide posts · RGB", "post_rgb"))
    for x, title, _ in columns:
        text(x, 112, title, 17, anchor="middle", weight=700)
        lines.append(f'<path d="M{x} 127V357" fill="none" stroke="#b5b5a7"/>')
    lines.append('<path d="M24 126H975M24 242H975M24 358H975" '
                 'fill="none" stroke="#c9c6b8"/>')
    rows = ((154, "forward", "A", "9 → 8 m"), (213, "forward", "B", "3 → 2 m"),
            (271, "side", "A", "4 m"), (329, "side", "B", "4 m"))
    for y, scene, letter, depth in rows:
        text(24, y+6, scene.capitalize() + " " + letter, 18)
        text(145, y+6, depth, 18)
        values = means[scene, 1, letter]
        for x, _, key in columns:
            value = round(values[key])
            sign = 1 if value > 0 else -1
            color = teal if sign == 1 else rust
            end = x + round(float(values[key]) / 40, 2)
            lines.append(f'<path d="M{x} {y}H{end}" stroke="{color}" stroke-width="6"/>')
            lines.append(f'<circle cx="{end}" cy="{y}" r="4" fill="{color}"/>')
            text(end + sign * 10, y+6, f"{value:+,}".replace("-", "−"), 18,
                 color, "start" if sign == 1 else "end", 700)
    text(24, 387, "A starts at 2.5 m and B at 8.5 m. Each value averages four route offsets.", 17)
    text(975, 387, "4 m/s   ·   60 Hz", 17, anchor="end")
    lines.append("</svg>")
    return "\n".join(lines) + "\n"
