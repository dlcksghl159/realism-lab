"""Rebuild the two drawings from the recorded tables with the standard library."""

import csv
import sys
from pathlib import Path

here = Path(__file__).resolve().parent


def table(file):
    with (here / file).open(encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def draw():
    teal, rust, ink, ash, gold = "#036353", "#a73a2a", "#162f30", "#465c60", "#e1ad39"
    page = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="730" viewBox="0 0 1200 730" '
        'role="img" aria-labelledby="title desc">',
        '<title id="title">One moving plane for a paper lantern</title>',
        '<desc id="desc">The rose and the paper fit at 362 of 480 times. Protecting one more bud '
        'leaves 252. In the first pose all three intervals overlap. In frame 303 even the rose and '
        'the paper are incompatible.</desc>',
        '<rect width="1200" height="730" fill="#faf5e9"/>',
    ]

    def label(x, y, s, size=20, color=ink, bold=400, anchor="start", font="Arial, sans-serif"):
        page.append(
            f'<text x="{x}" y="{y}" font-family="{font}" text-anchor="{anchor}" '
            f'font-weight="{bold}" font-size="{size}" fill="{color}">{s}</text>'
        )

    def line(x, y, z, w, color=ash, stroke=1, style=""):
        page.append(
            f'<path d="M{x:.2f},{y:.2f}L{z:.2f},{w:.2f}" stroke="{color}" '
            f'stroke-width="{stroke}" {style}/>'
        )

    def flower(x, y, color, n):
        for i in range(n):
            page.append(
                f'<ellipse cx="{x}" cy="{y-9}" rx="{6 if n == 6 else 5}" ry="10" fill="{color}" '
                f'transform="rotate({360*i/n} {x} {y})"/>'
            )
        page.append(f'<circle cx="{x}" cy="{y}" fill="{gold}" r="5"/>')

    label(47, 48, "MULBERRY     /     GEOMETRY", 17, teal, 700)
    label(1150, 48, "16 mm camera slide     ·     960 px focal length     ·     480 poses", 19, ash, anchor="end")
    line(48, 66, 1152, 66, ink)
    label(46, 118, "Which marks have to stay in place?", 44, font="Georgia, serif")
    label(48, 154, "Minimum error as a fraction of the allowance. At or below 1, one flat image can fit.", 22)
    data = table("choice.tsv")
    top = 186

    def x(i):
        return 98 + i / 479 * 780

    def y(a):
        return top + (2.4 - a) * 80

    page.append(f'<rect x="98" y="{y(1)}" width="780" height="80" fill="#e1ebdf"/>')
    for a in [0, 1, 2]:
        line(x(0), y(a), x(479), y(a), ink if a == 1 else "#c7cabe", 1.6 if a == 1 else 1)
        label(77, y(a) + 7, str(a), 19, ash, anchor="end")
    for i in (0, 120, 240, 303, 360, 479):
        if i == 303:
            line(x(i), y(2.4), x(i), y(0), ash, 1.3, 'stroke-dasharray="4 5"')
        label(round(x(i)), 405, str(i), 18, ink if i == 303 else ash, 700 if i == 303 else 400, "middle")
    for mark, color, base, name in [
        ("rose", teal, 315, "Rose alone"),
        ("rose+bud4", rust, 223, "Rose + fourth bud"),
    ]:
        rows = [r for r in data if r["brief"] == mark and r["path"] == "motion" and r["frame"] != "all"]
        ratios = [float(r["bestRatio"]) for r in rows]
        assert len(ratios) == 480 and max(ratios) < 2.4
        pts = " ".join(f"{x(i):.1f},{y(a):.2f}" for i, a in enumerate(ratios))
        dash = 'stroke-dasharray="8 7"' if color == rust else ""
        page.append(
            f'<polyline fill="none" stroke="{color}" stroke-linejoin="round" '
            f'stroke-width="4" {dash} points="{pts}"/>'
        )
        page.append(f'<circle cx="{x(303):.2f}" cy="{y(ratios[303]):.2f}" r="6" fill="{color}"/>')
        flower(932, base + 5, color, 5 if color == teal else 6)
        label(962, base, name, 20, color, 700)
        label(962, base + 31, f"{sum(v <= 1 for v in ratios)} / {len(rows)} fit", 24, color)
    label(913, 405, "Frame number", 18, ash)
    line(48, 436, 1152, 436, ink)
    label(48, 476, "How far may the image move on screen?", 31, font="Georgia, serif")
    label(1152, 474, "Permitted shift in pixels", 19, ash, anchor="end")
    poses = table("depths.tsv")
    for j, i, name in [(0, 0, "All three overlap"), (1, 303, "No overlap")]:
        pose = poses[i]
        assert int(pose["frame"]) == i and pose["path"] == "motion"
        start = 48 + 575 * j
        label(start, 523, f"Frame {i}    /    {name}", 22, ink, 700)

        def at(a):
            return start + 127 + (a - 22) * 96

        for a in range(22, 27):
            line(at(a), 545, at(a), 669, "#c7cabe")
            label(int(at(a)), 699, str(a), 18, ash, 400, "middle")

        def p(k):
            return 960 * 16 / float(pose[k])

        intervals = [
            ("Paper", p("near") - 3, p("far") + 3, ink),
            ("Rose", p("rose") - 0.5, p("rose") + 0.5, teal),
            ("Bud 4", p("bud4") - 0.5, p("bud4") + 0.5, rust),
        ]
        lo, hi = max(s[1] for s in intervals), min(s[2] for s in intervals)
        if lo <= hi:
            page.append(f'<rect x="{at(lo):.2f}" y="545" width="{at(hi)-at(lo):.2f}" height="124" fill="#f9d983"/>')
        for k, (key, a, b, color) in enumerate(intervals):
            v = 565 + k * 42
            label(start, v + 7, key, 19, color, 700)
            line(at(a), v, at(b), v, color, 10)
            for m in (a, b):
                line(at(m), v - 10, at(m), v + 10, color, 3)
    return "\n".join(page + ["</svg>", ""])


if __name__ == "__main__":
    svg = here / "allowance.svg"
    data = draw().encode("utf8")
    if sys.argv[1:] == ["--write"]:
        svg.write_bytes(data)
    else:
        assert svg.read_bytes().replace(b"\r\n", b"\n") == data
    print("480 times, two briefs and six intervals")
