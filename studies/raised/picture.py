"""Draw share of opposite majorities and highlight two starting pictures."""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent
DARK, LIGHT = "#112f32", "#f6efdf"
BLUE, CORAL = "#80d7cc", "#ffad70"
DIM, LINE = "#bed2ce", "#3c585a"


def read(name):
    with (HERE / name).open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def figure():
    n = {r["experiment"]: int(r["people"]) for r in read("trials.tsv")}
    origins = read("origins.tsv")
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" viewBox="0 0 990 676">',
        '<title id="title">The starting picture changes which turn to try</title>',
        '<desc id="desc">Two experiments with 24 starting pictures. Opposite majority answers are more '
        'frequent for a half-turn on average. At 255 degrees a clockwise 60-degree turn has twice as '
        'many opposite majorities in each experiment.</desc>',
        f'<rect width="990" height="676" fill="{DARK}" rx="14"/>',
        f'<g font-family="Segoe UI,Arial,sans-serif" fill="{LIGHT}">',
    ]

    def label(x, y, s, size=17, shade=LIGHT, align="start", weight=400):
        out.append(f'<text x="{x}" y="{y}" fill="{shade}" font-size="{size}" '
                   f'text-anchor="{align}" font-weight="{weight}">{s}</text>')

    def rule(x, y, w, color=LINE):
        out.append(f'<path d="M{x} {y}h{w}" stroke="{color}" stroke-width="1"/>')

    def point(x, y, shade):
        if shade == BLUE:
            out.append(f'<circle cx="{x}" cy="{y}" r="4.2" fill="{BLUE}"/>')
        else:
            out.append(f'<path d="M{x} {y-5.6:.2f}l5.6 5.6-5.6 5.6-5.6-5.6Z" fill="{CORAL}"/>')

    label(35, 52, "The starting picture matters", 33, weight=650)
    label(35, 86, "Share of observers whose majority judgment differed between two pictures", 19, DIM)
    for y, s, shade in [(43, "60° clockwise", BLUE), (73, "180°", CORAL)]:
        rule(765, y, 36, shade)
        point(783, y, shade)
        label(813, y+6, s, shade=shade, weight=600)
    rule(35, 110, 920)
    for group, x in [("1", 88), ("2", 566)]:
        rows = [r for r in origins if r["experiment"] == group]
        label(x, 151, f"Experiment {group}", 21, weight=650)
        label(x+368, 151, f"{n[group]} observers", 17, DIM, "end")
        for j in range(5):
            y = 387 - 50*j
            rule(x, y, 368)
            label(x-12, y+5, f"{j*25}%", 14, DIM, "end")
        for start in [0, 255]:
            ix = x + 16*(start//15)
            out.append(f'<rect x="{ix-7}" y="180" width="14" height="212" fill="{LIGHT}" opacity=".10"/>')
        for key, shade in [("half", CORAL), ("cw60", BLUE)]:
            path = [(x+i*16, 387-200*int(r[key+"_opposite"])/n[group]) for i, r in enumerate(rows)]
            points = " ".join(f"{a},{b:.2f}" for a, b in path)
            out.append(f'<polyline points="{points}" stroke="{shade}" fill="none" stroke-width="2"/>')
            for a, b in path:
                point(a, round(b, 2), shade)
        for start in [0, 90, 180, 255, 345]:
            label(x+16*(start//15), 417, f"{start}°", 15,
                  LIGHT if start in (0, 255) else DIM, "middle")
        label(x+184, 448, "Starting angle in the archive", 16, DIM, "middle")
        for i, start in enumerate([0, 255]):
            s = next(row for row in rows if int(row["angle"]) == start)
            y = 514 + 49*i
            label(x-8, y, f"From {start}°", 19, weight=600)
            for j, (k, color) in enumerate([("cw60", BLUE), ("half", CORAL)]):
                cx = x+140+j*134
                point(cx, y-6, color)
                label(cx+18, y, f"{s[k+'_opposite']} of {n[group]}", 20, color, weight=600)
    rule(35, 475, 920)
    rule(35, 589, 920)
    label(35, 622, "Each point compares two separately shown stills. Ties stay in the denominator.", 18, DIM)
    label(35, 650, "The 255° example was selected after looking at all the starting angles.", 18, DIM)
    return "\n".join(out + ["</g></svg>"]) + "\n"


if __name__ == "__main__":
    (HERE / "origins.svg").write_bytes(figure().encode("utf8"))
