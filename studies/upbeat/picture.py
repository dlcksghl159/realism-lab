"""Plot the measured grid, without smoothing or fitting a peak."""

from xml.sax.saxutils import escape

INK, SUB = "#132d45", "#445c70"
PAPER = "#fffcf2"


def pigment(value):
    # A single ramp for both groups. The named cells carry exact mean labels too.
    ramp = ((20, 42, 72), (36, 91, 132), (55, 158, 160), (161, 210, 181), (250, 218, 116))
    t = max(0, min(4, value / 70 * 4))
    i = min(int(t), 3)
    return "#" + "".join(f"{round(a + (b-a)*(t-i)):02x}" for a, b in zip(ramp[i], ramp[i+1]))


def chart(cells):
    a = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1184" height="822" viewBox="0 0 1184 822" '
        'role="img" aria-labelledby="title desc">',
        '<title id="title">Three ways over the apex</title>',
        '<desc id="desc">Two grids of mean naturalness. The intact figure scores 66.05 unchanged, '
        '63.23 for a faster rise paired with a slower fall, 56.05 for the reverse. '
        'The scrambled display gives 63.33, 57.00 and 60.61. All cells are linked in the data table.</desc>',
        f'<rect width="1184" height="822" rx="20" fill="{PAPER}"/>',
        '<g font-family="Segoe UI,Helvetica,Arial,sans-serif" style="font-variant-numeric:tabular-nums">',
    ]
    put = a.append

    def line(x1, y1, x2, y2):
        put(f'<path d="M{x1} {y1}L{x2} {y2}" stroke="#bbc6c9" stroke-width="1.5"/>')

    def label(x, y, s, size=18, weight=500, anchor="start", color=INK):
        put(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}">{escape(str(s))}</text>')

    label(44, 54, "Three ways over the apex", 37, 740)
    label(44, 87, "Naturalness, mean rating out of 100", 21, 520, color=SUB)
    for j in range(141):
        put(f'<rect x="{832+2*j}" y="37" width="2.1" height="17" fill="{pigment(j/2)}"/>')
    for v in (0, 35, 70):
        label(832+4*v, 80, v, 17, 550, "middle", SUB)
    line(44, 110, 1140, 110)
    levels = sorted({r["up"] for r in cells}, key=float)
    names = {("1.00", "1.00"): "N", ("1.19", "0.84"): "U", ("0.84", "1.19"): "D"}
    ys = {"N": 669, "U": 706, "D": 743}
    for i, (group, name) in enumerate([("figure", "Intact figure"), ("scrambled", "Scrambled dots")]):
        dx = 582*i
        subset = [r for r in cells if r["group"] == group]
        x0, y0, size = 138+dx, 186, 43
        label(48+dx, 154, name, 25, 720)
        label(x0+9*size-2, 154, f'{subset[0]["n"]} viewers', 18, 530, "end", SUB)
        for k, level in enumerate(levels):
            label(x0-12, y0+size*(8.5-k)+6, level, 16, 560, "end", SUB)
            label(x0+size*(k+0.5), y0+size*9+21, level, 16, 560, "middle", SUB)
        label(x0+size*4.5, 623, "Ascent playback speed  ×", 18, 640, "middle")
        put(f'<g transform="translate({58+dx} 381) rotate(-90)">')
        label(0, 0, "Descent playback speed  ×", 18, 640, "middle")
        put('</g>')
        readings = {}
        for cell in subset:
            up, dn, v = cell["up"], cell["down"], float(cell["mean"])
            x = x0 + size*levels.index(up)
            y = y0 + size*(8-levels.index(dn))
            put(f'<rect x="{x}" y="{y}" width="41" height="41" rx="3" fill="{pigment(v)}">'
                f'<title>Up {up}, down {dn}, mean {v:.2f}</title></rect>')
            if key := names.get((up, dn)):
                put(f'<circle cx="{x+20.5}" cy="{y+20.5}" r="16" fill="{PAPER}" stroke="{INK}" stroke-width="2.5"/>')
                label(x+20.5, y+27, key, 18, 800, "middle")
                readings[key] = v
        for k, mode, speed in [("N", "Original", "1.00  /  1.00"),
                               ("U", "Quicker rise", "1.19  /  0.84"),
                               ("D", "Quicker fall", "0.84  /  1.19")]:
            y = ys[k]
            put(f'<circle cx="{76+dx}" cy="{y-7}" r="14" fill="{INK}"/>')
            label(76+dx, y-1, k, 16, 720, "middle", PAPER)
            label(104+dx, y, mode, 20, 660)
            label(362+dx, y, speed, 18, 550, "middle", SUB)
            label(524+dx, y, f"{readings[k]:.2f}", 22, 740, "end")
    line(44, 767, 1140, 767)
    label(44, 800, "Ratings by Yokosaka, Ujitoko and Kawabe (2026)   /   Figshare 31078738 v1   /   CC BY 4.0", 17, 520, color=SUB)
    label(1140, 800, "Realism Lab", 18, 720, "end")
    put('</g></svg>')
    return "\n".join(a) + "\n"
