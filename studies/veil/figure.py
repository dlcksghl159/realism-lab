"""Draw the two-frame comparison from the checked grayscale levels. MIT."""

from xml.sax.saxutils import escape


def chart(pairs, jumps, scores):
    ink, dim, paper = "#182F3B", "#495E68", "#FAF9F5"
    columns = (
        ("depth", "Depth fog", 298, "#006F63"),
        ("uniform", "Uniform veil", 594, "#485D9A"),
        ("permuted", "Swapped levels", 890, "#AE4619"),
    )
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="964" '
        'viewBox="0 0 1200 964" role="img" aria-labelledby="title desc">',
        '<title id="title">Which bars keep their contrast?</title>',
        '<desc id="desc">Each column shows a different atmosphere at the same speed. '
        'Colored ticks show which pixels change after one step. The depth and swapped '
        'strips share a whole-frame histogram. Their mean absolute frame differences '
        'can rank either way or tie, depending on speed and spacing.</desc>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def box(x, y, width, height, fill):
        parts.append(f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="{fill}"/>')

    def label(x, y, content, size=21, weight=400, fill=ink, anchor="start"):
        parts.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
                     f'font-weight="{weight}" fill="{fill}">{escape(content)}</text>')

    box(0, 0, 1200, 964, paper)
    label(56, 45, "REALISM LAB     /     960 × 540     /     60 Hz", 17, 700, dim)
    label(56, 104, "Which bars keep their contrast?", 45, 700)
    label(56, 145, "Each crop shows 240 columns at frame 0. Colored marks show which pixels change at frame 1.")
    label(56, 177, "The numbers below each crop give its sRGB bytes and the step in linear luminance (ΔY).")
    parts.append('<g transform="translate(0 34)">')
    label(56, 201, "60 px repeat at 4 m/s", 19, 700, dim)
    for _, title, x, color in columns:
        label(x + 120, 201, title, 22, 700, color, "middle")

    for i, (z, name, step) in enumerate(((4, "Near", 8), (8, "Middle", 4), (16, "Far", 2))):
        y = 224 + 108 * i
        label(56, y + 30, f"{name}  /  {z} m", 25, 700)
        label(56, y + 67, f"{step} px per frame", 20, 400, dim)
        for mode, _, x, color in columns:
            _, lo, hi = pairs[mode][z]
            for j in range(8):
                code = (lo, hi)[j % 2]
                box(x + j * 30, y, 30, 42, "#" + f"{code:02X}" * 3)
                box(x + (j + 1) * 30 - step, y + 45, step, 8, color)
            label(x, y + 81, f"{lo} / {hi}", 19, 400, dim)
            label(x + 240, y + 81, f"ΔY {jumps[mode][z]:.4f}", 19, 700, ink, "end")

    box(56, 551, 1088, 2, "#CCD5D4")
    label(56, 600, "Mean absolute change between frames", 31, 700)
    label(56, 636, "The bars average 60 steps across the whole frame. The scale runs from 0 to 0.08 in linear luminance.", 20)
    label(56, 689, "Repeat  /  Speed", 19, 700, dim)
    for _, title, x, color in columns:
        label(x + 120, 689, title, 22, 700, color, "middle")
    for i, (pitch, speed, repeat) in enumerate([
        ("screen", 4, "60 px"), ("world", 4, "1 m"), ("screen", 30, "60 px")
    ]):
        y = 738 + 52 * i
        label(56, y, f"{repeat}  /  {speed} m/s", 22, 700)
        for mode, _, x, color in columns:
            value = scores[pitch, speed]["all"][mode]
            box(x, y - 17, 152, 19, "#E6E9E6")
            box(x, y - 17, f"{float(value) * 1900:.3f}", 19, color)
            label(x + 240, y, f"{value:.4f}", 20, 700, ink, "end")
    label(56, 898, "Depth and swapped frames share a histogram. At 30 m/s the near layer shifts a full repeat per frame.", 20, 400, dim)
    return "\n".join(parts + ["</g>", "</g>", "</svg>", ""])
