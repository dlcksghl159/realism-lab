"""Illustrate the four 100 ms conditions from the recount. No audio playback."""

import csv
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def draw():
    with (ROOT / "counts.tsv").open(encoding="utf-8") as f:
        rows = {(r["experiment"], r["condition"]): r for r in csv.DictReader(f, delimiter="\t")}
    ink = "#152e35"
    faint = "#486268"
    coral = "#ac341f"
    green = "#006b65"
    carrier = "#135971"
    lines = ['<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc"',
             ' width="1020" height="520" viewBox="0 0 1020 520">',
             '<title id="title">The bounce reports when sound stops</title>',
             '<desc id="desc">In each of two groups, a hundred millisecond gap in a continuous tone '
             'drew more bounce responses than either silence or the uninterrupted tone. '
             'One group heard a gap begin at overlap, one heard it end there.</desc>',
             '<rect width="1020" height="520" fill="#f6f3e9"/>',
             '<g font-family="Arial,Helvetica,sans-serif">']

    def text(x, y, s, size=18, color=ink, weight=400, align="start"):
        lines.append(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
                     f'font-weight="{weight}" text-anchor="{align}">{escape(str(s))}</text>')

    def bar(x, y, w, h, color):
        lines.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>')

    text(32, 46, "Did the discs bounce?", 32, ink, 700)
    text(32, 79, "Share of bounce reports in two groups of 24 listeners", 21, faint)
    text(35, 130, "Sound", 19, ink, 700)
    for j, title in enumerate(("First change at overlap", "Second change at overlap")):
        left = 230 + j * 390
        text(left, 130, title, 21, ink, 700)
        middle = left + 91
        bar(middle, 148, 2, 263, "#cf7f61")
        start = middle - 52 * j
        for idx, (condition, label) in enumerate((("silent", "Silence"), ("tone", "Brief tone"),
                                                  ("steady", "Steady tone"), ("gap", "Brief gap"))):
            y = 183 + idx * 62 + (idx // 2) * 12
            if not j:
                text(35, y + 6, label, 21, ink, 700 if idx % 2 else 400)
            bar(left, y + 9, 182, 2, "#a2b6b5")
            for x, z in ({"silent": [], "tone": [(start, start + 52)],
                          "steady": [(left, left + 182)],
                          "gap": [(left, start), (start + 52, left + 182)]}[condition]):
                bar(x, y - 12, z - x, 13, carrier)
            pct = float(rows[("14"[j], condition)]["percent"])
            c = green if idx % 2 else faint
            text(left + 205, y - 1, f"{pct:.1f}%", 22, c, 700)
            bar(left + 205, y + 8, 140, 6, "#d5ddd7")
            bar(left + 205, y + 8, round(pct * 1.4, 2), 6, c)
        for i in (-1, 0, 1):
            t = ("−100", "0", "+100")[i + 1]
            text(middle + 52 * i, 432, t, 16, coral if not i else faint, 400, "middle")
    bar(35, 472, 25, 12, carrier)
    text(72, 485, "Tone present")
    bar(260, 464, 2, 26, "#cf7f61")
    text(277, 485, "Full visual overlap at 0 ms")
    text(985, 485, "960 responses per condition", 18, faint, 400, "end")
    lines.append("</g></svg>")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    (ROOT / "sound.svg").write_text(draw(), encoding="utf-8", newline="\n")
