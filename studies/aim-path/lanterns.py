"""Draw the two-distance comparison. The lanterns illustrate a hypothetical game."""
from __future__ import annotations

import csv
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent


def draw():
    with (HERE / "scores.tsv").open(encoding="utf-8", newline="") as stream:
        scores = {(r["group"], r["rule"]): r for r in csv.DictReader(stream, delimiter="\t")}
    ink, paper, muted = "#102f39", "#f8f5eb", "#49636b"
    teal, rust, light = "#00665f", "#a5371d", "#ffcf74"
    out = ['<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc"',
           ' width="1120" height="780" viewBox="0 0 1120 780">',
           '<title id="title">Would the near lantern slow aim?</title>',
           '<desc id="desc">On long and short approaches, direction scatter flagged every '
           'entry. The short step rule flagged 77 and 79 percent of real excursions, and '
           '43 and 94 percent of crossings of invisible added objects. The sketch shows '
           'a possible game, not a participant path.</desc>',
           '<g font-family="Arial,Helvetica,sans-serif">']

    def label(x, y, value, size=20, color=ink, weight=400, align="start"):
        out.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
                   f'fill="{color}" text-anchor="{align}">{escape(str(value))}</text>')

    def box(x, y, w, h, color):
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>')

    def path(d, fill, options=""):
        out.append(f'<path d="{d}" fill="{fill}" {options}/>')

    def lantern(x, y, scale):
        out.append(f'<g transform="translate({x} {y}) scale({scale})">')
        box(-5, 33, 10, 38, "#0a1e25")
        for k, w in enumerate((21, 38, 15, 26, 11)):
            box(-w/2 + (3 if k % 2 else -3), 72+7*k, w, 2.5, "#d89b53")
        path("M-25 26 H25 L32 34 H-32 Z", "#081b24")
        box(-21, -17, 42, 43, "#c56c39")
        box(-16, -14, 32, 37, light)
        box(-7, -9, 14, 27, "#fff3ba")
        for u in (-18, -9, 8, 16):
            box(u, -17, 2, 43, "#4e3029")
        box(-26, -21, 52, 5, "#081b24")
        path("M-34 -20 Q-11 -27 0 -44 Q11 -27 34 -20 L34 -18 H-34 Z", "#071d26")
        path("M-34 -20 Q-11 -27 0 -44 Q11 -27 34 -20", "none", 'stroke="#ffc875" stroke-width="2"')
        out.append(f'<circle cx="0" cy="-45" r="3" fill="{light}"/></g>')

    box(0, 0, 1120, 780, paper)
    box(0, 0, 1120, 193, ink)
    path("M657 104 Q738 65 782 70 Q855 71 911 37 Q956 16 992 37 L1120 9 V120 H754 Z", "#1d4850")
    path("M637 129 L739 102 Q772 94 799 97 Q833 100 901 75 L950 77 L1120 57 V193 H800 Z", "#26616a")
    path("M648 146 Q728 97 886 114 L1120 92 V193 H560 L660 169 H599 L765 143 Z", "#194c59")
    for x, y, width in [(704, 132, 55), (861, 141, 70), (751, 160, 45), (902, 175, 91),
                        (1032, 158, 42), (1000, 137, 99), (689, 175, 36), (924, 119, 49)]:
        box(x, y, width, 2, "#39737a")
    lantern(1017, 64, 0.70)
    lantern(805, 92, 0.94)
    path("M686 161 Q801 70 985 65", "none", 'stroke="#eeeacf" stroke-width="2.5" stroke-dasharray="7 8"')
    out.append('<circle cx="1017" cy="64" r="36" stroke="#fff7cf" fill="none" stroke-width="2.5"/>')
    path("M970 64 h18 M1046 64 h18 M1017 17 v18 M1017 93 v18", "none",
         'stroke="#fff7cf" stroke-width="3"')
    label(33, 56, "Would the near lantern slow aim?", 38, paper, 700)
    label(35, 101, "A flag marks a chance to brake on the next update.", 22, paper)
    label(35, 144, "48 people   /   960 reaches   /   No brake applied", 21, light, 700)

    label(33, 238, "How often did the rule flag each kind of entry?", 27, ink, 700)
    label(34, 290, "Rule", 20, muted, 700)
    label(342, 290, "Visit", 20, muted, 700, "end")
    for x, name in ((371, "Long sweep"), (750, "Short sweep")):
        label(x, 290, name, 23, ink, 700)
        label(x+322, 290, "591 px" if x == 371 else "197 px", 21, muted, 400, "end")
    box(28, 309, 1063, 1.5, "#a0b7b2")
    box(19, 419, 1082, 105, "#e4ece4")
    box(720, 271, 1, 369, "#a0b7b2")
    for i, (rule, name) in enumerate((("scatter", "Direction scatter"), ("short", "Short steps"),
                                      ("slowing", "Slowing down"))):
        y = 346 + 110*i
        label(33, y + (6 if i == 0 else 25), name, 21, ink, 700)
        if not i:
            label(34, y+39, "Same as every entry", 17, muted)
        for row, (field, kind, color) in enumerate((("catch_pct", "Goal slip", teal),
                                                   ("alarm_pct", "Added object", rust))):
            line = y + 36*row
            label(342, line+7, kind, 19, color, 700, "end")
            for left, group in ((371, "ring_300"), (750, "ring_100")):
                value = float(scores[group, rule][field])
                box(left, line-10, 231, 20, "#cedad3")
                box(left, line-10, round(2.31*value, 2), 20, color)
                label(left+322, line+7, f"{value:.1f}%", 21, color, 700, "end")
    box(28, 641, 1063, 1.5, "#a0b7b2")
    label(33, 680, "A goal slip went at least a quarter radius beyond the edge. The added objects were invisible.", 20)
    label(33, 714, "Distances are between target centers. Everyone completed the longer sweeps first.", 20)
    label(33, 754, "New comparison of the PartyAssist benchmark by Wen and colleagues, CC0 1.0. Lanterns are an illustration.", 17, muted)
    out.append("</g></svg>")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    (HERE / "lanterns.svg").write_text(draw(), encoding="utf-8", newline="\n")
