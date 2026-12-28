"""Draw one matched flat interval from the solved poses. No plotting dependencies."""

from math import dist, hypot
from pathlib import Path
from capture import read


def local(row, k):
    _, x, z, c, s = row[:5]
    px, py, pz = row[k : k + 3]
    dx, dz = px - x, pz - z
    return (dx * c - dz * s) / hypot(c, s), py, (dx * s + dz * c) / hypot(c, s)


def chart():
    rows = next(
        rows
        for hz, path, moving, rows in read()
        if (hz, path, moving) == (60, "weave", True)
    )
    ink, gray, gold, teal = "#fbf7e9", "#b2c4ca", "#ffbf47", "#75e1cc"
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 548" role="img">',
        "<title>One planted foot seen from the moving deck</title>",
        "<desc>In a 150 ms turn, stride scaling still leaves 31.74 mm of drift. Holding a world target is worse. Holding the deck target keeps the sole at its starting point.</desc>",
        '<rect width="1120" height="548" fill="#0b1a23"/>',
        '<g font-family="Arial, sans-serif" stroke-linecap="round" stroke-linejoin="round">',
    ]
    draw = out.append

    def text(x, y, s, size=17, color=gray, weight=400):
        draw(
            f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}">{s}</text>'
        )

    def line(points, color, w=1):
        coords = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        draw(
            f'<polyline points="{coords}" fill="none" stroke="{color}" stroke-width="{w}"/>'
        )

    def dot(x, y, r, color):
        draw(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{color}"/>')

    text(34, 44, "One step on a turning deck", 31, ink, 700)
    text(738, 43, "WEAVE   /   60 Hz   /   TICKS 4 – 13", 18, gray, 700)
    line([(34, 65), (1086, 65)], "#425860")
    for k, label in enumerate(
        ("Fixed sweep", "Stride scaled", "World anchor", "Deck anchor")
    ):
        left, off = 34 + 271 * k, 11 + 30 * k
        color = teal if k == 3 else gold
        assert [r[off] for r in rows[:15]] == [0.0] * 4 + [1.0] * 10 + [0.0]
        text(left, 102, label, 22, ink, 700)
        for gy in range(0, 11):
            y = 338 - 21 * gy
            line([(left, y), (left + 236, y)], "#49616b" if gy == 0 else "#162c37")
        centres = []
        for i, row in enumerate(rows[4:14]):
            joints = [local(row, off + j) for j in (2, 5, 8, 11)]
            centres.append((joints[-1][0], joints[-1][2]))
            pixels = [
                (left + 62 - 210 * (0.8 * x + 0.6 * z), 338 - 210 * y)
                for x, y, z in joints
            ]
            draw(f'<g opacity="{0.1 + i * 0.05 if i < 9 else 1.0:.2f}">')
            line(pixels, ink, 4.5)
            for x, y in pixels[:3]:
                dot(x, y, 5.6, ink)
                dot(x, y, 2.4, "#13252f")
            dot(*pixels[-1], 5, color)
            draw("</g>")
        text(left, 374, "Sole path from above", 16)
        x, z = centres[0]
        marks = [(left + 174 + (a - x) * 555, 414 + (b - z) * 555) for a, b in centres]
        line([(left + 6, 414), (left + 228, 414)], "#284653")
        line(marks, color, 2.4)
        for p in marks:
            dot(*p, 3.2, color)
        dot(*marks[0], 7, ink)
        dot(*marks[0], 4.5, "#0b1a23")
        dot(*marks[-1], 3.9, color)
        worst = max(dist(centres[0], p) for p in centres) * 1000
        text(
            left,
            471,
            (f"{worst:.2f}" if worst >= 0.01 else "&lt; 0.01") + " mm",
            27,
            color,
            700,
        )
    line([(34, 490), (1086, 490)], "#425860")
    text(
        34,
        524,
        "Left leg in deck space. Faint poses come first. Each value is the largest distance from the first sole point.",
        18,
    )
    out.append("</g></svg>")
    return ("\n".join(out) + "\n").encode()


if __name__ == "__main__":
    Path(__file__).with_name("gait.svg").write_bytes(chart())
