"""Draw the margins before each request in the BitSummit exercise."""

from pathlib import Path


def chart(values):
    ink, light, paper = "#102f33", "#425d5a", "#f8f3e9"
    green, brick = "#086c65", "#ac422a"
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="960" height="432" viewBox="0 0 960 432"',
           ' role="img" aria-labelledby="title desc">',
           '<title id="title">What can we learn with the calls left?</title>',
           '<desc id="desc">After three requests the margin after an omission could be between '
           'minus five and two. Three more favorable reports could guarantee at most a tie.</desc>',
           f'<rect width="960" height="432" fill="{paper}"/>',
           '<g font-family="Arial,Helvetica,sans-serif">']

    def label(x, y, t, color=ink, size=18, weight=400, align="start"):
        out.append(f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
                   f'font-weight="{weight}" text-anchor="{align}">{t}</text>')

    def x(v):
        return 562 + 44 * v

    def line(x1, y1, x2, y2, color, w):
        out.append(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="{w}"/>')

    label(30, 46, "Could six reports settle it?", size=32, weight=700)
    label(30, 78, "Warnings found by the award rule minus the rival, allowing one omission", light, 20)
    label(30, 129, "Reports opened", size=19, weight=700)
    for v in range(-7, 7):
        line(x(v), 143, x(v), 342, light if v == 0 else "#e4ddce", 2 if v == 0 else 1)
        label(x(v), 129, f"{v:+}" if v else "0", light, 16, align="middle")
    for i, (a, b, p) in enumerate(values):
        y = 169 + 49 * i
        label(32, y + 6, str(i), size=21, weight=700)
        label(68, y + 6, f"{6-i} left", light)
        line(x(a), y, x(b), y, "#76988e", 8)
        for u in (a, b):
            line(x(u), y - 9, x(u), y + 9, ink, 3)
        color = green if p > 0 else brick
        out.append(f'<circle cx="{x(p)}" cy="{y}" r="12" fill="{color}" stroke="{paper}" stroke-width="3"/>')
        label(921, y + 6, f"{p:+}" if p else "0", color, 21, 700, "end")
    line(32, 371, 70, 371, "#76988e", 8)
    label(88, 378, "Possible margin now")
    out.append(f'<circle cx="357" cy="371" r="9" fill="{green}"/>')
    label(379, 378, "Best guarantee possible with the remaining calls")
    label(32, 412, "The guarantee reaches zero after three reports. Stop here. Either rule could still win.", brick, 18, 700)
    return "\n".join(out + ["</g></svg>", ""])


if __name__ == "__main__":
    from check import sequence
    Path(__file__).with_name("margin.svg").write_text(chart(sequence()), encoding="utf-8", newline="\n")
