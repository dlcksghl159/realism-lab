"""Accessible SVG for the two command histories and the matched comparisons."""
from xml.etree.ElementTree import fromstring

INK = "#15394a"
MUTED = "#445f69"
TEAL = "#046860"
OCHRE = "#aa451f"
GRID = "#bdcfc9"
PAPER = "#fffdf7"


def diagram(cases, schedules):
    late = cases[20, "late", 0, (0, False, True)]
    waiting = cases[20, "growing", 0, (0, False, True)]
    assert waiting.handler == late.handler and late.event == late.handler
    assert waiting.positions[1] == late.positions[1]
    gap = int(1000 * (waiting.handler - waiting.event))
    position = f"{float(late.positions[1]):.2f}"
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 858" width="1000" '
        'height="858" role="img" aria-labelledby="title desc">',
        '<title id="title">Can the same recorded stop come from two different commands?</title>',
        '<desc id="desc">A command stamped at 5.05 seconds and one stamped at 5 seconds '
        'with a 50 millisecond wait both stop at 20.20 metres. Each row then compares '
        'an on-time press and a 1 percent early press over sixteen schedules. On time '
        'always wins with no wait. At 50 milliseconds early wins all schedules for 12, '
        '16 and 20 metres and fourteen for 28 metres. At 40 metres on time wins fourteen. '
        'The other two schedules for each of the longer distances tie.</desc>',
        f'<rect width="1000" height="858" fill="{PAPER}"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]
    add = lines.append

    def label(x, y, text, size=22, fill=INK, weight=400, anchor="start"):
        add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}" fill="{fill}">{text}</text>')

    def line(x1, y1, x2, y2, color=GRID, width=2):
        add(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="{width}"/>')

    def mark(x, y, result):
        if result == "on":
            add(f'<circle cx="{x}" cy="{y}" r="7.5" fill="{TEAL}"/>')
        elif result == "early":
            add(f'<path d="M{x} {y - 9} l9 9 -9 9 -9 -9Z" fill="{OCHRE}"/>')
        else:
            line(x - 7, y - 6, x + 7, y + 6, INK, 3.4)
            line(x - 7, y + 6, x + 7, y - 6, INK, 3.4)

    label(40, 38, "TIDEWAY     /     4 m/s     /     60 Hz", 18, TEAL, 700)
    label(40, 85, "Two commands, one recorded stop", 38, INK, 700)
    label(41, 122, f"With a 20 m target, both commands give a stop at {position} m.", 23)
    # A small tram over the estuary.
    add('<g transform="translate(753 16)" aria-hidden="true">')
    add('<circle cx="163" cy="48" r="39" fill="#ffc575"/>')
    line(0, 85, 207, 85, INK, 3)
    for i in (17, 78, 129):
        line(i, 96, i + 40, 96, TEAL, 3)
    line(117, 106, 194, 106, TEAL, 3)
    add(f'<path d="M64 39L79 27 63 17H91" fill="none" stroke="{INK}" stroke-width="3"/>')
    add(f'<rect x="20" y="36" width="110" height="42" rx="9" fill="{TEAL}"/>')
    for i in range(5):
        add(f'<rect x="{27 + 20 * i}" y="43" width="15" height="17" rx="2" fill="{PAPER}"/>')
    line(20, 68, 130, 68, "#ffc575", 3)
    for i in (40, 110):
        add(f'<circle cx="{i}" cy="78" r="6" fill="{INK}"/>')
    add('</g>')
    add('<rect x="32" y="145" width="936" height="207" rx="16" fill="#edf4ef"/>')
    x0, x1 = 348, 708
    label(x0, 180, f"{float(waiting.event):.2f} s", 21, MUTED, 700, "middle")
    label(x1, 180, f"{float(waiting.handler):.2f} s", 21, MUTED, 700, "middle")
    line(x0, 192, x0, 302, GRID)
    line(x1, 192, x1, 302, INK, 3)
    for row, title, left, age in ((221, "Press 1% late", x1, 0), (283, "Press on time", x0, gap)):
        label(56, row + 7, title, 23, INK, 700)
        line(270, row, x1, row, GRID, 4)
        for tick in range(x0, x1 + 1, (x1 - x0) // 3):
            line(tick, row - 7, tick, row + 7, MUTED)
        if age:
            line(left, row, x1 - 12, row, INK, 4)
            add(f'<path d="M{x1 - 4} {row} l-17 -10v20Z" fill="{INK}"/>')
        add(f'<circle cx="{left}" cy="{row}" r="10" fill="{INK}" stroke="{PAPER}" stroke-width="3"/>')
        label(762, row + 7, f"{age} ms wait", 23, INK, 700)
    label(56, 332, "Dots mark command times. Both arrive for the draw at 5.05 s.", 21, MUTED)


    label(40, 404, "Which press stops closer?", 34, INK, 700)
    label(41, 441, "Compare an on-time press with one 1% early. Each mark is one drawing schedule.", 23)
    for x, symbol, title in ((52, "on", "On time"), (217, "early", "1% early"), (394, "tie", "Tie")):
        mark(x, 479, symbol)
        label(x + 19, 486, title, 21, INK, 700)
    label(952, 486, "Scored on the last draw", 20, MUTED, 400, "end")
    label(42, 536, "Target", 21, MUTED, 700)
    for x, title in ((339, "No extra wait"), (767, "50 ms extra wait")):
        label(x, 536, title, 22, MUTED, 700, "middle")
    line(40, 550, 959, 550)
    add('<rect x="32" y="600" width="936" height="45" rx="7" fill="#f9eddc"/>')
    line(40, 692, 959, 692)
    line(553, 559, 553, 790)
    for d, y in ((12, 576), (20, 622), (28, 668), (16, 719), (40, 765)):
        label(42, y + 8, f"{d} m", 23, INK, 700)
        for w, start in ((0, 171), (3, 599)):
            for n, schedule in enumerate(schedules):
                a, b = (abs(cases[d, name, w, schedule].positions[1] - d)
                        for name in ("on", "early"))
                mark(start + 21 * n + 7 * (n // 4), y,
                     "on" if a < b else "early" if a > b else "tie")
    line(40, 791, 959, 791)
    label(41, 830, "At 40 m with the wait, the on-time press wins 14 of 16 schedules. Two tie.", 22, INK, 700)
    add('</g>')
    add('</svg>')
    svg = "\n".join(lines) + "\n"
    fromstring(svg)
    return svg
