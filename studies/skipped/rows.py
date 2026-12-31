"""Show which synchronized inspections would catch the six known case–issue pairs."""

from html import escape
from io import StringIO

from review import HERE, inputs, require, slices, tsv


def figure():
    rows = dict(inputs())["all-fresh"]
    issues, steps, runs = slices.load(StringIO(tsv(rows)))
    failed = []
    for key, run in runs.items():
        for i, issue in enumerate(issues):
            bad = [s for s in steps if run[s].values[i] == "1"]
            if bad:
                failed.append((key, i, bad))
    notes = {
        "course.long.block": "Blocks steering",
        "course.reverse.coast": "Ignores reversal",
        "course.long.hold": "Uses held press",
        "course.release.queue": "Fires on release",
        "transfer.between.level": "Misses new press",
        "transfer.tap-timer.fresh": "No flag on redraw",
    }
    require(set(notes) == {s[0] for s in failed})
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="1020" height="474" viewBox="0 0 1020 474"',
           '  role="img" aria-labelledby="title desc">',
           '<title id="title">Which moments expose the six problems?</title>',
           '<desc id="desc">Orange bars show all faulty steps in six affected cases. '
           'Checking 10, 25 and 40 finds only blocked steering. An event schedule '
           'that checks the first new drawing, 14 and 32 finds all six.</desc>',
           '<rect width="1020" height="474" fill="#fbf6ec"/>',
           '<g font-family="Arial, Helvetica, sans-serif" fill="#122f39">']
    ink = "#122f39"
    dull = "#49636c"
    sea = "#006860"
    red = "#ae401f"

    def text(x, y, s, px=18, weight=400, color=ink, align="start"):
        out.append(f'<text x="{x}" y="{y}" font-size="{px}" fill="{color}" '
                   f'text-anchor="{align}" font-weight="{weight}">{escape(str(s))}</text>')

    def line(x1, y1, x2, y2, c, width=1):
        out.append(f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{c}" stroke-width="{width}"/>')

    def at(t):
        return 240 + (t - 10) * 17

    def tick(x, y, found):
        if found:
            out.append(f'<circle cx="{x}" cy="{y}" r="13" fill="{sea}"/>')
            out.append(f'<path d="M{x-6} {y}l4 4 8 -9" fill="none" stroke="#fff" stroke-width="3"/>')
        else:
            line(x - 7, y, x + 7, y, dull, 2)

    text(29, 42, "Three looks at the same race", 30, 700)
    text(29, 74, "A fresh press is required. Bars show faulty steps, one line per affected case.", 19, color=dull)
    for step in (10, 14, 18, 25, 32, 40):
        text(at(step), 120, step, 18, 700, dull, "middle")
        line(at(step), 133, at(step), 376, "#b8c5bd", 1)
    text(29, 120, "What went wrong", 18, 700)
    for x, label in ((836, "Spaced"), (944, "By event")):
        text(x, 120, label, 18, 700, ink, "middle")
    counts = [0, 0]
    for j, (case, issue, bad) in enumerate(failed):
        y = 152 + j * 41
        text(29, y + 6, notes[case], 18)
        line(at(10), y, at(40), y, "#cad4d0", 1)
        for t in bad:
            out.append(f'<rect x="{at(t)-8}" y="{y-8}" width="16" height="16" fill="{red}"/>')
        schedule = {s for s in steps if runs[case][s].pick}
        for idx, group in enumerate(({10, 25, 40}, schedule)):
            found = bool(group.intersection(bad))
            counts[idx] += found
            tick(836 + idx * 108, y, found)
    line(29, 389, 990, 389, "#b2c5bd")
    text(29, 420, "Spaced", 18, 700)
    text(130, 420, "10, 25 and 40", 18, color=dull)
    text(29, 449, "By event", 18, 700)
    text(130, 449, "14 and 32, plus the first new drawing at 10 or 18", 18, color=dull)
    for j, n in enumerate(counts):
        text(836 + 108 * j, 432, f"{n} / {len(failed)}", 25, 700, sea, "middle")
    out += ["</g>", "</svg>"]
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    (HERE / "three.svg").write_text(figure(), encoding="utf-8", newline="\n")
