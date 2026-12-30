"""Draw the exact response pattern for the first complete panel."""

from html import escape


def figure(cases, table, first):
    assert first == ("lateral", "waterline", "flat-whole", "stopped", "behind")
    labels = {
        "clean": "Intended replay",
        "label": "Read a label",
        "time": "Old water time",
        "place": "Old sample location",
        "body": "Late body",
        "eye": "Late camera",
        "endpoint": "Hold the last point",
        "tangent": "Use one normal",
        "rig": "Late body and camera",
        "frame": "Late whole frame",
        "shift": "Shared offset",
        "compound": "Read a label + late camera",
    }
    ink = "#102d36"
    quiet = "#44615f"
    green = "#006758"
    orange = "#b03e1e"
    paper = "#faf7ec"
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="t d" viewBox="0 0 1090 748" width="1090" height="748">',
        '<title id="t">When five readings give the same answer</title>',
        '<desc id="d">The ten changes and the clean replay all have different patterns in the five columns. A new compound case matches the late body and camera in all five places. A sixth check, horizontal displacement seen from a fixed camera, distinguishes those two cases.</desc>',
        '<rect width="1090" height="748" rx="20" fill="#faf7ec"/>',
        '<g font-family="Segoe UI,Arial,sans-serif">',
    ]

    def text(x, y, word, size, color=ink, weight=500, pos="start"):
        lines.append(
            f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{pos}">{escape(word)}</text>'
        )

    def tile(x, y, w, h, color, r=0):
        lines.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{color}"/>'
        )

    def mark(x, y, changed, color):
        if changed:
            tile(x - 10, y - 10, 20, 20, color, 4)
            lines.append(
                f'<path d="M{x - 4} {y}h8M{x} {y - 4}v8" stroke="{paper}" stroke-width="2"/>'
            )
        else:
            lines.append(
                f'<circle cx="{x}" cy="{y}" r="5" fill="none" stroke="#748f8a" stroke-width="1.8"/>'
            )

    text(36, 51, "Five checks, one convincing wrong answer", 34, ink, 720)
    text(
        38,
        88,
        "One new combination matches an old explanation. Lock the camera to tell them apart.",
        20,
        quiet,
    )
    tile(32, 111, 1026, 2, "#d8dfd6")
    text(40, 150, "Originally tested", 18, quiet, 630)
    headings = [
        ("Side", "motion"),
        ("Surface", "gap"),
        ("Flat-map", "shot"),
        ("Parked", "height"),
        ("Camera", "behind"),
        ("Fixed", "camera"),
    ]
    xs = [375, 496, 617, 738, 859, 991]
    tile(929, 125, 126, 526, "#dbece4", 12)
    for i, (x, title) in enumerate(zip(xs, headings)):
        text(x, 145, title[0], 17, green if i == 5 else ink, 650, "middle")
        text(x, 166, title[1], 17, green if i == 5 else ink, 650, "middle")
    order = [k for k in cases if k != "rig"] + ["rig", "compound"]
    for j, name in enumerate(order):
        y = 196 + 36 * j + (24 if name == "compound" else 0)
        hit = name in ("rig", "compound")
        if hit:
            tile(31, y - 18, 889, 36, "#fae1cb", 7)
        if name == "compound":
            text(40, y - 25, "Added after selection", 15, orange, 650)
        text(44, y + 7, labels[name], 19, orange if hit else ink, 650 if hit else 450)
        for n, (x, k) in enumerate(zip(xs, [*first, "tripod-x"])):
            mark(x, y, table[k][name] > 2, green if n == 5 else orange if hit else ink)
    tile(32, 663, 1026, 2, "#d8dfd6")
    mark(53, 699, True, ink)
    text(76, 706, "Changed by more than 2 px", 18)
    mark(414, 699, False, ink)
    text(434, 706, "Within 2 px", 18)
    text(1049, 706, "Wake  /  24 Hz  /  1,030 × 726", 18, quiet, 600, "end")
    return "\n".join([*lines, "</g>", "</svg>", ""])
