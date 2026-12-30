"""Draw a common time axis for physical sight and current hover hits."""

from html import escape

from swap import LOW, ROUTES, crossing, height_factor

INK = "#14313d"
TEXT = "#3d545d"
TEAL = "#006f66"
RUST = "#ab4a27"
LINE = "#d6ded9"
PAPER = "#fffdf6"
BAR = "#f4d6bb"


def chart(records):
    left, right = 228, 948
    width = right-left
    floor = 308
    lift = ROUTES["lift"].lift
    enter, exit_ = crossing(LOW)
    a, b = left + width*enter, left + width*exit_
    top = floor - LOW.top*1000
    last = floor - lift*height_factor(exit_)*1000
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="574" '
        'viewBox="0 0 1080 574" role="img" aria-labelledby="name details">',
        '<title id="name">The bar clears, but replacing the selection keeps it on the bar</title>',
        '<desc id="details">The straight path hides the stud center from 353 to 581 milliseconds. '
        'The lifted path clears the bar by at least 21 millimeters. The cursor hits the stud '
        '48 times when pinned on the straight path, 22 with replacement, and 61 when lifted.</desc>',
        '<rect width="1080" height="574" x="0" y="0" fill="#f4eddf"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def box(x, y, w, h, fill):
        svg.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{fill}"/>')

    def label(x, y, text, size=18, fill=TEXT, weight=400, align="start"):
        svg.append(f'<text x="{x:.2f}" y="{y:.2f}" fill="{fill}" font-size="{size}" '
                   f'font-weight="{weight}" text-anchor="{align}">{escape(text)}</text>')

    def line(points, color, thickness=2):
        pts = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        svg.append(f'<polyline points="{pts}" stroke="{color}" stroke-width="{thickness}" '
                   'stroke-linejoin="round" stroke-linecap="round" fill="none"/>')

    label(36, 49, "The sightline clears. What does the cursor hit?", 32, INK, 700)
    label(948, 47, "60 Hz", 20, INK, 700)
    box(18, 74, 1044, 294, PAPER)
    label(38, 111, "Height of the ray to the stud at the plane of the bar", 21, INK, 700)
    for mm in (140, 70, 0):
        y = floor-mm
        label(166, y+6, f"{mm} mm", align="middle")
        box(left, y-0.5, width, 1, LINE)
    box(a, top, b-a, floor-top, BAR)
    box(a, top, b-a, 2, RUST)
    label((a+b)/2, 237, "Bar", 24, "#793919", 700, "middle")

    line([(left, floor), (right, floor)], RUST, 4)
    curve = [(left+width*i/180, floor-lift*1000*height_factor(i/180)) for i in range(181)]
    line(curve, TEAL, 5)
    label(305, 162, "Lifted", 20, TEAL, 700)
    label(745, 289, "Straight", 20, RUST, 700)
    line([(b+2, last), (b+18, last), (b+49, 117), (b+61, 117)], INK)
    box(b-4, last-4, 8, 8, INK)
    label(b+71, 123, f"{top-last:.0f} mm clear", 18, INK, 700)
    for t, ms in ((0, "0"), (enter, f"{1000*enter:.0f}"), (exit_, f"{1000*exit_:.0f}"), (1, "1,000")):
        x = left+width*t
        box(x-1, floor+3, 2, 8, INK)
        label(x, 343, ms + " ms", align="middle")

    box(18, 378, 1044, 178, PAPER)
    label(38, 414, "First surface under the cursor", 21, INK, 700)
    box(492, 395, 12, 23, TEAL)
    label(516, 413, "Stud", 18, INK)
    box(608, 401, 12, 12, RUST)
    label(631, 413, "Bar", 18, INK)
    label(1009, 413, "Stud hits", 17, INK, 700, "middle")
    for y, route, rule in ((446, "straight", "pin"), (488, "straight", "replace"), (530, "lift", "pin")):
        name = "Straight" if route == "straight" else "Lifted"
        label(38, y+6, f"{name} · {rule.title()}", 18, INK, 700)
        frames = records[route, rule]
        count = 0
        for frame in frames:
            x = left+width*frame.t
            if frame.hit.part() == "stud":
                box(x-5, y-12, 10, 24, TEAL)
                count += 1
            elif frame.hit.part() == "bar":
                box(x-5, y-6, 10, 12, RUST)
            else:
                raise ValueError("unexpected first hit in timeline")
        label(1009, y+6, f"{count} / {len(frames)}", 18, INK, 700, "middle")
    return "\n".join(svg+["</g>", "</svg>", ""])
