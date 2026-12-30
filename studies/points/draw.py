"""Original diagrams made from the computed point display and camera trace."""

from html import escape

from rack import CENTER, DARK, SWITCH, check, encode, shot

INK, GREEN, AMBER = "#152f39", "#006856", "#a63b1a"
GRAY, WASH, PAPER = "#486066", "#d6e2e1", "#fbfbf8"


class Figure:
    def __init__(self, height, title, description):
        self.lines = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="{height}" '
            f'viewBox="0 0 1120 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(description)}</desc>',
            f'<rect width="1120" height="{height}" fill="{PAPER}"/>',
            f'<g font-family="Arial,sans-serif" font-size="19" fill="{INK}">',
        ]
        self.text(30, 45, title, 29, bold=True)

    def text(self, x, y, words, size=19, align="start", color=INK, bold=False):
        weight = ' font-weight="bold"' if bold else ""
        self.lines.append(
            f'<text x="{x}" y="{y}" text-anchor="{align}" fill="{color}"'
            f' font-size="{size}"{weight}>{escape(str(words))}</text>'
        )

    def rect(self, x, y, w, h, color):
        self.lines.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>'
        )

    def marker(self, x, y, rule):
        if rule == "Fine":
            self.lines.append(f'<circle cx="{x}" cy="{y}" r="7" fill="{GREEN}"/>')
        elif rule == "Above":
            self.lines.append(f'<path d="M{x} {y - 9}l9 16h-18z" fill="{AMBER}"/>')
        else:
            self.rect(x - 7, y - 7, 14, 14, INK)

    def end(self):
        return "\n".join(self.lines) + "\n</g>\n</svg>\n"


def rack_figure():
    photo = shot(True, False, 0, 16)
    cuts = photo.cuts(photo.errors(), 2)
    fig = Figure(
        760,
        "Which socket lit up?",
        "Two states of a rack. The full reference and the protected pair have "
        "a 53-code peak difference. The least-error cut shows the same image twice.",
    )
    fig.text(
        30,
        78,
        "First detail change at 6 m. Each panel enlarges the same 30 by 16 pixels.",
    )
    for label, side, y in (("A", "Left", 214), ("B", "Right", 394)):
        fig.text(60, y, label, 28, "middle", bold=True)
        fig.text(60, y + 29, side, 19, "middle", GRAY)
    fig.text(30, 523, "At the center", 24, bold=True)
    fig.text(
        215, 523, "A minus B in 8-bit display codes. Each square below is one pixel."
    )
    settings = (
        ("18 points / Fine", range(len(photo.patches))),
        ("11 points / Image", cuts["Image"]),
        ("11 points / Keep", cuts["Keep"]),
    )
    for col, (label, cut) in enumerate(settings):
        x = 118 + col * 336
        fig.text(x + 150, 117, label, 21, "middle", bold=True)
        a, b = photo.images(cut)
        for y, image in ((135, a), (315, b)):
            fig.rect(x, y, 300, 160, "#" + f"{encode(DARK):02x}" * 3)
            for j in range(16):
                for i in range(30):
                    v = encode(image[29 + j][59 + i])
                    if v != encode(DARK):
                        fig.rect(x + i * 10, y + j * 10, 10, 10, "#" + f"{v:02x}" * 3)
            # Edge ticks point toward the measured patch without covering it.
            fig.rect(x - 7, y + 70, 4, 20, GREEN)
            fig.rect(x + 303, y + 70, 4, 20, GREEN)
        peak = 0
        for j in range(2):
            for i in range(5):
                v = encode(a[36 + j][72 + i]) - encode(b[36 + j][72 + i])
                peak = max(peak, abs(v))
                u, w = x + i * 60, 551 + j * 60
                fill = WASH if not v else (GREEN if v > 0 else AMBER)
                fig.rect(u + 1, w + 1, 58, 58, fill)
                fig.text(
                    u + 30,
                    w + 37,
                    f"{v:+d}" if v else "0",
                    20,
                    "middle",
                    "#ffffff" if v else GRAY,
                    bool(v),
                )
        p = photo.patches[CENTER]
        control = p.fine if CENTER in cut else p.parent
        check(peak == control.peak(), "The crop missed the peak response")
        fig.text(x + 150, 707, f"Peak change    {peak}", 21, "middle", bold=True)
    fig.text(
        30,
        742,
        "Positive values brighten on A. Negative values brighten on B.",
        18,
        color=GRAY,
    )
    return fig.end()


def post_figure(results):
    tests = results["Camera", True]
    check(tests[18, "Fine"].delays == tests[11, "Keep"].delays, "Different delays")
    fig = Figure(
        624,
        "How long until the switch changes a pixel?",
        "A foreground post hides both lamps at the switch. Across eight phases the "
        "full reference first differs after six to nine frames and the image optimum "
        "after 25 to 63. A point drawn above the post leaks immediately or one frame later.",
    )
    fig.text(
        30,
        78,
        f"Perspective view with the post. At frame {SWITCH} the left socket hands off to the right.",
    )
    marks = [
        (9, "Above", "Above / 9 points", 40),
        (18, "Fine", "Fine or Keep / 18 or 11", 327),
        (11, "Image", "Image / 11 points", 740),
    ]
    for _, rule, label, x in marks:
        fig.marker(x, 117, rule)
        fig.text(x + 18, 124, label, 19, color=GRAY)
    fig.text(32, 162, "Phase", bold=True)
    fig.text(244, 162, "Frames after the switch", bold=True)
    # At delays 0 through 4 the post covers both complete supports.
    start, step = 241, 12
    fig.rect(start - 6, 180, 5 * step, 326, "#fae4d5")
    for t in range(0, 65, 8):
        x = start + step * t
        fig.rect(x, 181, 1, 325, "#cad5d4")
        fig.text(x, 533, str(t), 17, "middle", GRAY)
    for row in range(len(tests[18, "Fine"].delays)):
        y = 200 + row * 41
        fig.text(57, y + 7, str(row), 20, "middle", GRAY)
        x0 = start + step * tests[18, "Fine"].delays[row]
        x1 = start + step * tests[11, "Image"].delays[row]
        fig.rect(x0, y - 2, x1 - x0, 4, "#9fbbb8")
        for n, rule, _, _ in marks:
            t = tests[n, rule].delays[row]
            x = start + step * t
            fig.marker(x, y, rule)
            if rule == "Above":
                fig.text(x - 14, y + 6, t, 17, "end", AMBER, True)
            elif rule == "Fine":
                fig.text(x - 12, y + 6, t, 17, "end", GREEN, True)
            else:
                fig.text(x + 15, y + 6, t, 17, color=INK, bold=True)
    fig.rect(30, 562, 20, 20, "#fae4d5")
    fig.text(
        62,
        579,
        "Both lamps fully hidden. The triangle marks a false response in every run.",
    )
    fig.text(
        30,
        607,
        "Each row compares the same camera path at one subpixel offset.",
        18,
        color=GRAY,
    )
    return fig.end()
