"""Draw the same two visibility tests at two aspect ratios."""

from pathlib import Path
import sys

if __name__ == "__main__":
    sys.dont_write_bytecode = True

from framing import END, LIMIT, NARROW, START, WIDE, Shot


def chart():
    def at(t):
        return 210 + (t - START) * 136

    edge = "#153b37"
    teal = "#12665c"
    cream = "#f7f4eb"
    rust = "#a33b23"
    dim = "#425e58"
    page = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1008 505" role="img" '
        'aria-labelledby="name desc">',
        '<title id="name">How long can I see the whole order?</title>',
        '<desc id="desc">A camera 0.55 units right of center sees the left sign before '
        'the turn. The right appears much later. In the narrower frame the left sign '
        'leaves before the collision limit. The central repeat remains throughout.</desc>',
        f'<rect width="1008" height="505" fill="{cream}"/>',
        '<g font-family="Segoe UI, Helvetica, Arial, sans-serif">',
    ]

    def label(x, y, words, size=17, ink=edge, weight=500, side="start"):
        page.append(
            f'<text x="{x:.2f}" y="{y}" font-size="{size}" fill="{ink}" '
            f'font-weight="{weight}" text-anchor="{side}">{words}</text>'
        )

    def rule(t, y1, y2, color, width=1.4, dash=""):
        dashed = f' stroke-dasharray="{dash}"' if dash else ""
        page.append(
            f'<path d="M{at(t):.2f} {y1}V{y2}" stroke="{color}" '
            f'stroke-width="{width}"{dashed}/>'
        )

    label(34, 44, "When can I see the whole order?", 30, edge, 700)
    label(34, 75, "Camera 0.55 units to the right   ·   48° in the wide frame   ·   Seconds from crossing", 18, dim)
    label(at(-1) - 11, 112, "Finish turn by crossing", 16, rust, 650, "end")
    label(at(-1) - 11, 134, "Start by −1.000", 16, rust, 500, "end")
    label(at(LIMIT) + 10, 112, "Avoid contact", 16, rust, 650)
    label(at(LIMIT) + 10, 134, "Start before −0.622", 16, rust, 500)
    label(953, 133, "Full sign visible", 16, teal, 650, "end")
    page.append(f'<rect x="803" y="120" width="25" height="13" fill="{teal}"/>')
    for tick in (-2, 0, 1, 2, 3):
        rule(tick, 150, 419, "#c2cec5")
    for i, (aspect, title) in enumerate(((WIDE, "16:9"), (NARROW, "4:3"))):
        y = 180 + i * 148
        camera = Shot(0.55, 48, 0.1, aspect)
        label(33, y + 6, title, 21, edge, 700)
        for j, (x, name) in enumerate(((-1.52, "Left"), (1.52, "Right"), (0, "Repeat"))):
            line = y + j * 37
            label(116, line + 6, name, 17, edge, 550)
            span = camera.sight(x)
            a, b = at(span.first), at(span.last)
            page.append(f'<rect x="210" y="{line-10}" width="748" height="20" fill="#dfe5dc"/>')
            page.append(
                f'<rect x="{a:.2f}" y="{line-10}" width="{b-a:.2f}" height="20" fill="{teal}"/>'
            )
    for t in (-1, LIMIT):
        rule(t, 143, 419, cream, 5)
        rule(t, 143, 419, rust, 2.6, "5 4")
    rule(0, 170, 419, edge, 1.8)
    label(at(0), 161, "Crossing", 16, edge, 650, "middle")
    for tick in (-2, -1, 0, 1, 2, 3):
        label(at(tick), 442, str(tick).replace("-", "−"), 17, dim, 550, "middle")
    label(34, 481, "In 4:3 the left sign starts to leave the frame 47 ms before the contact limit.", 19, edge, 600)
    page.append("</g></svg>")
    return "\n".join(page) + "\n"


if __name__ == "__main__":
    Path(__file__).with_name("sight.svg").write_bytes(chart().encode("utf8"))
