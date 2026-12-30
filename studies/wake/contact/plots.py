"""Make the two diagrams from measured distances and reconstructed labels."""

from html import escape

from model import grid_axis


INK = "#123340"
SLATE = "#49626a"
RUST = "#a83c1a"
TEAL = "#006658"
GRID = "#c3d3ce"
PAPER = "#faf8ef"


class Chart:
    def __init__(self, height, title, subtitle, description):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="{height}" '
            f'viewBox="0 0 1040 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(description)}</desc>',
            f'<rect width="1040" height="{height}" fill="{PAPER}" rx="20"/>',
            '<g font-family="Arial, Helvetica, sans-serif">',
        ]
        self.draw = self.parts.append
        self.text(36, 50, title, 30, INK, "start", 700)
        self.text(36, 83, subtitle, 19, SLATE, "start")
        self.line(35, 106, 1005, 106)

    def text(self, x, y, text, size=18, color=SLATE, anchor="middle", weight=400):
        self.draw(
            f'<text x="{x:.2f}" y="{y:.2f}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}" font-weight="{weight}">{escape(text)}</text>'
        )

    def line(self, x1, y1, x2, y2, color=GRID, weight=1):
        self.draw(
            f'<path d="M{x1:.2f} {y1:.2f}L{x2:.2f} {y2:.2f}" fill="none" '
            f'stroke="{color}" stroke-width="{weight}"/>'
        )

    def rect(self, x, y, w, h, color):
        self.draw(
            f'<rect x="{x:.2f}" y="{y}" width="{w:.2f}" height="{h}" fill="{color}"/>'
        )

    def cameras(self, x, y, first=False, second=False):
        if second:
            self.draw(
                f'<circle cx="{x:.2f}" cy="{y}" r="11" fill="{PAPER}" '
                f'stroke="{TEAL}" stroke-width="3.5"/>'
            )
        if first:
            r = 6 if second else 8
            self.rect(x - r, y - r, 2 * r, 2 * r, RUST)

    def finish(self):
        return "\n".join([*self.parts, "</g>", "</svg>", ""]).encode("utf8")


def eyes(data, key):
    chart = Chart(
        555,
        "One patch of water, two camera positions",
        "4.20 s   ·   90% compression   ·   60° crossing   ·   34 cm along +X from the buoy",
        "At one world point the pilot water moved over 3 mm between camera poses on "
        "both grids. Keeping the near strip unchanged removed that motion.",
    )
    chart.text(36, 144, "Nominal grid", 18, INK, "start", 700)
    chart.text(516, 144, "Absolute height error (mm)", 18, INK, "middle", 700)
    chart.text(929, 144, "Change (mm)", 18, INK, "middle", 700)
    for n in range(8):
        x = 236 + 81 * n
        chart.text(x, 176, str(n))
        chart.line(x, 188, x, 482, GRID if n else SLATE)
    chart.line(852, 158, 852, 482)
    chart.line(36, 339, 1004, 339)
    for i, (phase, label) in enumerate((("pilot", "Pilot"), ("strip", "Strip"))):
        for j, density in enumerate((15, 64)):
            v = data["shared", phase, density][key]
            y = 233 + i * 155 + j * 74
            a, b = 236 + 81 * v.front, 236 + 81 * v.oblique
            chart.text(36, y + 6, label, 20, INK, "start", 700)
            chart.text(182, y + 6, f"{density}/m", 20, SLATE, "end")
            chart.line(218, y, 820, y)
            chart.line(a, y, b, y, SLATE, 2.5)
            chart.cameras(b, y, second=True)
            chart.cameras(a, y, first=True, second=a == b)
            for x, value in {a: v.front, b: v.oblique}.items():
                chart.rect(x - 28, y - 42, 56, 24, PAPER)
                chart.text(x, y - 22, f"{value:.2f}", 20, INK, "middle", 700)
            chart.text(929, y + 7, f"{v.change:.2f}", 22, INK, "middle", 700)
    for i, (x, label) in enumerate(
        [(246, "Front"), (411, "Oblique"), (596, "Same reading")]
    ):
        chart.cameras(x, 517, first=i != 1, second=i != 0)
        chart.text(x + 25, 523, label, 18, INK, "start")
    return chart.finish()


def cells(labels, key):
    q = labels[15][key]
    chart = Chart(
        456,
        "Which grid interval contains the wave label?",
        "2.20 s   ·   90% compression   ·   82° stress case   ·   horizontal coordinates in metres",
        "A world point inside 2 m maps back to a wave label beyond 2.5 m. "
        "The highlighted label intervals are wider than the central grid spacing.",
    )

    def pos(x):
        return 158 + 628 * (x - 1.65)

    x, u = pos(q.x), pos(q.u)
    chart.text(x, 146, f"World X  {q.x:.3f}", 20, RUST, "middle", 700)
    chart.text(u, 146, f"Label u  {q.u:.3f}", 20, TEAL, "middle", 700)
    chart.line(x + 4, 170, u, 170, INK, 2.5)
    chart.draw(f'<path d="M{x:.2f} 170l14 -7v14z" fill="{INK}"/>')
    chart.draw(f'<circle cx="{u:.2f}" cy="170" r="6" fill="{TEAL}"/>')
    chart.text(931, 214, "Cell width", 18, INK, "middle", 700)
    for n in range(17, 27):
        color = INK if n == 20 else SLATE
        chart.text(pos(n / 10), 214, f"{n / 10:.1f}", 17, color)
    for d, y in ((15, 240), (64, 323)):
        label = labels[d][key]
        axis = grid_axis(d)
        chart.text(36, y + 30, f"{d}/m", 21, INK, "start", 700)
        chart.rect(pos(1.65), y, pos(2) - pos(1.65), 46, "#dce9de")
        chart.rect(pos(2), y, pos(2.7) - pos(2), 46, "#f5dfbd")
        chart.rect(pos(label.left), y, pos(label.right) - pos(label.left), 46, TEAL)
        for a in axis:
            if 1.65 < a < 2.7:
                chart.line(pos(a), y, pos(a), y + 46, PAPER, 1.6)
        width = (label.right - label.left) * 1000
        chart.text(931, y + 30, f"{width:.2f} mm", 21, INK, "middle", 700)
        chart.line(u, y - 15, u, y, TEAL, 3)
    chart.line(pos(2), 225, pos(2), 381, INK, 1.8)
    chart.text(
        36,
        420,
        "Cells widen beyond u = 2 m. Dark cells contain the smooth surface label.",
        19,
        INK,
        "start",
    )
    return chart.finish()
