"""A diagram of the six match scripts. The check supplies the measured counts."""

from collections import Counter


def diagram(panels, deadline):
    ink, teal, rust = "#192c29", "#08675d", "#95380d"
    chart = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="612" '
        'viewBox="0 0 1000 612" role="img" aria-labelledby="title description">',
        '<title id="title">Two ticks earlier on a second encounter</title>',
        '<desc id="description">A accepts four of six scripted pickups on both attempts. '
        'B accepts three on a first encounter and six after A. A command exactly at '
        'tick ten is late. See the adjacent table for all counts.</desc>',
        '<rect width="1000" height="612" fill="#fcfaf4"/>',
        f'<g fill="{ink}" font-family="Arial, sans-serif">',
    ]

    def label(x, y, value, size=16, color=ink, bold=False, align="start"):
        chart.append(
            f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{align}" '
            f'font-weight="{700 if bold else 400}" font-size="{size}">{value}</text>'
        )

    def line(x1, y1, x2, y2, color, width=1):
        chart.append(
            f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" '
            f'stroke="{color}" stroke-width="{width}"/>'
        )

    def x(t):
        return 222 + 38 * t

    def points(ticks, y):
        counts = Counter(ticks)
        used = Counter()
        out = []
        for t in ticks:
            offset = (2 * used[t] - counts[t] + 1) * 16
            out.append((x(t), y + offset))
            used[t] += 1
        return out

    label(34, 36, "REALISM LAB    /    SCRIPTED COMPARISON", 14, teal, True)
    label(34, 86, "Each command moves two ticks earlier", 38, bold=True)
    label(34, 120, "A command has to arrive before tick 10. Follow the same number across each pair of rows.", 19)
    label(34, 163, "Game tick", 16, bold=True)
    label(924, 163, "Accepted", 16, bold=True, align="middle")
    for i in range(17):
        cut = i == deadline
        label(x(i), 163, i, 16, rust if cut else ink, cut, "middle")
        line(x(i), 176, x(i), 525, rust if cut else "#dadcd6", 2 if cut else 1)
    line(34, 351, 966, 351, "#bfc5be")
    for panel, (name, earlier, later, previous) in enumerate(panels):
        y = 217 + panel * 176
        label(34, y - 22, name, 18, bold=True)
        before = points(earlier[0], y)
        after = points(later[0], y + 86)
        for (x1, y1), (x2, y2) in zip(before, after):
            line(x1, y1, x2, y2, "#96a9a3", 2)
        for (times, amount), slots, baseline, row in (
            (earlier, before, y, "First"),
            (later, after, y + 86, "After " + previous),
        ):
            label(34, baseline + 7, row, 18)
            label(924, baseline + 8, f"{amount}/{len(times)}", 26, bold=True, align="middle")
            for script, ((cx, cy), t) in enumerate(zip(slots, times), 1):
                if t < deadline:
                    chart.append(f'<circle cx="{cx}" cy="{cy}" r="14" fill="{teal}"/>')
                    label(cx, cy + 5, script, 15, "#fff", True, "middle")
                else:
                    chart.append(
                        f'<rect x="{cx - 13}" y="{cy - 13}" width="26" height="26" '
                        f'fill="#fcfaf4" stroke="{rust}" stroke-width="2"/>'
                    )
                    label(cx, cy + 5, script, 15, rust, True, "middle")
    chart.append(f'<circle cx="45" cy="568" r="10" fill="{teal}"/>')
    label(65, 575, "Accepted", 18)
    chart.append(f'<rect x="198" y="558" width="20" height="20" fill="none" stroke="{rust}" stroke-width="2"/>')
    label(231, 575, "Late", 18)
    label(964, 575, "Six input scripts on matching parcels", 18, align="end")
    return "\n".join([*chart, "</g>", "</svg>"]) + "\n"
