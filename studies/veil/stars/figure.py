"""Draw the two equal task comparisons from aggregate measurements only."""

import csv
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent


def plot():
    with (HERE / "effects.tsv").open(encoding="utf-8") as f:
        values = {(q["pair"], q["task"], q["speed"]): q for q in csv.DictReader(f, delimiter="\t")
                  if q["sample"] == "complete" and q["metric"] == "magnitude"}
    ink, gray, green, rust = "#132d3b", "#52616b", "#00685d", "#96321e"
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="1020" height="654" viewBox="0 0 1020 654"'
           ' role="img" aria-labelledby="title desc">',
           '<title id="title">The middle density changes the comparison</title>',
           '<desc id="desc">On the stopping task, comparing 100 with 10 stars changes from a smaller '
           'error at one metre per second to a larger error at ten. Comparing 1000 with 10 '
           'stars, the mean never crosses zero on either task.</desc>',
           '<rect width="1020" height="654" fill="#fffaf0"/>',
           '<g font-family="Arial, Helvetica, sans-serif">']

    def label(x, y, words, size=18, color=ink, weight=400, anchor="start"):
        out.append(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}"'
                   f' text-anchor="{anchor}">{escape(words)}</text>')

    def line(a, y, b, h, color, size=1):
        out.append(f'<path d="M{a} {y}L{b} {h}" stroke="{color}" stroke-width="{size}"/>')

    def x(origin, value):
        return round(origin + 222 + 500 * float(value), 2)

    label(32, 44, "The middle density changes the comparison", 32, ink, 700)
    label(32, 78, "Error at the higher star count minus error at the lower one. Fourteen complete files.", 21, gray)
    offsets = (151, 577)
    bands = (("DL", "1,000 vs 10"), ("ML", "100 vs 10"), ("DM", "1,000 vs 100"))
    for j, (pair, title) in enumerate(bands):
        top = 191 + 129 * j
        out.append(f'<rect x="15" y="{top-13}" width="990" height="124" fill="{("#f3ede0", "#e4efe9")[j == 1]}"/>')
        label(30, top + 37, title.split(" vs ")[0], 25, ink, 700)
        label(30, top + 65, "vs " + title.split(" vs ")[1], 21, gray)
    for i, (task, name) in enumerate((("stop", "Stop moving"), ("adjust", "Place a marker afterward"))):
        x0 = offsets[i]
        label(x0, 122, name, 23, ink, 700)
        for t in (-.4, -.2, 0, .2):
            at = x(x0, t)
            line(at, 173, at, 560, "#879998" if t == 0 else "#b6c5bf", 1.7 if t == 0 else 1)
            label(at, 163, ("0" if not t else f"{t:+.1f}".replace("-", "−")), 17, gray, 500, "middle")
        label(x0 + 387, 162, "m/s", 16, gray, 400, "middle")
        for j, (pair, _) in enumerate(bands):
            for k, speed in enumerate(("1", "5", "10")):
                y = 201 + 129 * j + k * 37
                v = values[pair, task, speed]
                a, b = x(x0, v["min_file"]), x(x0, v["max_file"])
                mean = float(v["mean"])
                dot = x(x0, mean)
                c = green if mean < 0 else rust
                line(a, y, b, y, c, 3)
                for point in (a, b):
                    line(point, y - 5, point, y + 5, c, 2)
                out.append(f'<circle cx="{dot}" cy="{y}" r="7" stroke="#fffaf0" stroke-width="1" fill="{c}"/>')
                label(x0 + 387, y + 6, speed, 18, ink, 700, "middle")
    label(34, 596, "Left of zero", 18, green, 700)
    label(148, 596, "Smaller error with more stars", 18, ink)
    label(573, 596, "Right of zero", 18, rust, 700)
    label(702, 596, "Larger error with more stars", 18, ink)
    label(34, 630, "Dots show mean differences in absolute log gain. Lines span the means with one file left out.", 19, gray)
    out.append("</g></svg>")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    (HERE / "distance.svg").write_text(plot(), encoding="utf-8", newline="\n")
