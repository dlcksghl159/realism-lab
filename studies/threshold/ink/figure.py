"""Two measured enlargements using only the decoded readbacks."""
N = 96
PINE = "#104840"
GOLD = "#ffb63d"
PAPER = "#f8f4e5"
WALL = "#cdcfc4"
INK = "#173f38"


def label(x, y, value, size=20, anchor="middle", bold=False):
    weight = "bold" if bold else "normal"
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
            f'font-weight="{weight}" fill="{INK}">{value}</text>')


def block(x, y, w, h, color):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>'


def plate(h, title, desc):
    return [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="{h}" '
        f'viewBox="0 0 1040 {h}" role="img" aria-labelledby="title desc" font-family="Arial,sans-serif">',
        f'<title id="title">{title}</title>', f'<desc id="desc">{desc}</desc>',
        block(0, 0, 1040, h, PAPER), label(36, 52, title, 31, "start", True),
    ]


def mirror(blocks):
    out = plate(600, "Both centers clear the post",
                "Both panels retain 240 of 400 pixels. All nine outer arrowhead pixels survive on "
                "the left sign. The post hides all eight on the right.")
    out += [label(1004, 49, "640 × 360   ·   48°   ·   −0.78 s", anchor="end"),
            '<defs><pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse">'
            '<path d="M14 0H0V14" fill="none" stroke="#082925" stroke-opacity=".25"/></pattern></defs>']
    for center, key, side in [(267, "03", "Left sign"), (773, "11", "Right sign")]:
        _, frame, seen = blocks["peek-360-" + key, "id"]
        cells = [i for i, m in enumerate(frame) if m]
        x0 = min(i % N for i in cells)
        y0 = min(i // N for i in cells)
        cover = sum(bool(i) for i in seen)
        out += [label(center, 107, side, 25, bold=True), f'<g transform="translate({center-140} 127)">',
                block(0, 0, 280, 280, WALL)]
        for i in cells:
            if not (0 <= i % N - x0 < 20 and 0 <= i // N - y0 < 20):
                raise ValueError("unexpected panel footprint")
        if len(cells) != 400 or cover != 240:
            raise ValueError("mirror caption changed")
        offset = 0 if seen[cells[0]] else 112
        out.append(block(offset, 0, 168, 280, PINE))
        for i in cells:
            if bool(seen[i]) != (offset <= (i % N - x0) * 14 < offset + 168):
                raise ValueError("post silhouette changed")
            if frame[i] & 2:
                color = (GOLD if seen[i] & 4 else "#fffde8") if seen[i] else "#96a299"
                out.append(block((i % N - x0)*14, (i // N - y0)*14, 14, 14, color))
        out += [block(0, 0, 280, 280, "url(#grid)"), "</g>"]
        tip = f"{seen.count(7)} of {frame.count(7)} outer tip pixels"
        pen = f"{sum(bool(i & 2) for i in seen)} of {sum(bool(i & 2) for i in frame)} stroke pixels"
        out += [label(center, 449, tip, 24, bold=True), label(center, 480, pen)]
    out.append('<path d="M520 95V489M36 513H1004" stroke="#b2b69a" fill="none"/>')
    for x, color, word in [(66, PINE, "Visible plate"), (296, "#fffde8", "Visible stroke"),
                           (532, GOLD, "Outer tip"), (723, WALL, "Hidden by the post")]:
        out.append(block(x-1, 543, 29, 29, "#7f907f"))
        out.append(block(x, 544, 27, 27, color))
        out.append(label(x+40, 565, word, anchor="start"))
    return "\n".join([*out, "</svg>", ""])


def samples(blocks):
    out = plate(417, "Which pixels change when the arrow goes?",
                "Two subpixel positions of the same clear square. Removing the arrow changes one "
                "or five pixels with one sample and nine or seven with four samples.")
    out.append(label(1004, 49, "240 × 180   ·   72°", anchor="end"))
    for j, name in enumerate(("11", "13")):
        for k, mode in enumerate(("rgb0", "rgb4")):
            x, y = 55 + 499*j + 240*k, 124
            diff = blocks["held-repeat-180-" + name, mode][0]
            for i, value in enumerate(diff):
                if value >= 8 and not (45 <= i % N < 51 and 45 <= i // N < 51):
                    raise ValueError("change outside inset")
            head = ("A" if not j else "B") + ("   ·   1 sample" if not k else "   ·   4 samples")
            out += [label(x+96, 102, head, 21, bold=True), block(x, y, 192, 192, PINE)]
            for col in range(6):
                for row in range(6):
                    level = diff[(row+45)*N + col+45]
                    ox, oy = x+32*col, y+32*row
                    if level >= 8:
                        out.append(block(ox, oy, 31, 31, GOLD))
                        out.append(label(ox+15, oy+21, str(level), 15, bold=True))
                    else:
                        out.append(block(ox, oy, 31, 31, "#245a51"))
            n = sum(v >= 8 for v in diff)
            out.append(label(x+96, 351, f"{n} changed pixel" + ("s" if n != 1 else ""), 20))
    out += ['<path d="M520 83V363" stroke="#b2b69a"/>',
            label(520, 394, "Cells show the largest absolute change in an 8-bit RGB channel, starting at 8.", 19)]
    return "\n".join([*out, "</svg>", ""])
