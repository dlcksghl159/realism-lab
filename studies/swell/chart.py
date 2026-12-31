"""Proof plate. Render a cue comparison from the two locked strip modes."""
import argparse
from math import sqrt, tau
from pathlib import Path

from signal_math import G, band, components

HERE = Path(__file__).resolve().parent


def plate():
    def wave(wavelength, amplitude):
        f = sqrt(G * tau / wavelength) / tau
        return band(f, amplitude**2/2, 1, 1)

    train = [wave(128, 1), wave(16, 0.5)]

    def d(blur, speed):
        _, numer, denom = components(train, blur, speed)
        return numer / denom

    def crossing(blur):
        return d(blur, 0) / (d(blur, 0) - d(blur, 1))

    ink, sub, fine, broad = "#fdf4e2", "#b6cbd2", "#68dfd7", "#ffba77"
    xs, ys = (lambda v: 124 + 81*v), (lambda v: 292 - 158*v)
    at = [(sigma, crossing(sigma)) for sigma in (2, 12)]
    if not (at[0][1] < 7 < at[1][1] and d(2, 7) < -.1 and d(12, 7) > .1):
        raise ValueError("Need the two rightward waves from strip.tsv")
    body = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="498" viewBox="0 0 960 498">',
        '<title>Move right fast enough and the fine detail runs left</title>',
        '<desc>Both waves run right in world space. At seven metres per second the fine score '
        'is minus 0.18 and broad score is plus 0.50. Stopping restores both to plus one.</desc>',
        '<rect width="960" height="498" rx="18" fill="#0b2231"/>',
        '<g font-family="Segoe UI,Arial,sans-serif">',
    ]
    add = body.append

    def label(x, y, s, color=ink, size=18, weight=400, anchor="start"):
        add(f'<text x="{x:g}" y="{y:g}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}" fill="{color}">{s}</text>')

    def line(x1, y1, x2, y2, color="#345161", width=1, dash=""):
        attr = f' stroke-dasharray="{dash}"' if dash else ''
        add(f'<path d="M{x1:g} {y1:g}L{x2:g} {y2:g}" stroke="{color}" '
            f'stroke-width="{width}"{attr}/>')

    label(36, 51, "Two waves going right", ink, 31, 650)
    label(36, 85, "One camera. Same water. Two scales of detail.", sub, 20)
    for x, shade, name in [(547, fine, "Fine   2 m"), (737, broad, "Broad   12 m")]:
        line(x, 61, x + 28, 61, shade, 5)
        label(x + 40, 67, name, shade, 19, 630)

    add(f'<rect x="124" y="{ys(.1)}" width="729" height="{ys(-.1)-ys(.1):g}" fill="#354454"/>')
    for v in (1, .5, 0, -.5):
        y = ys(v)
        line(xs(0), y, xs(9), y, sub if not v else "#345161")
        label(108, y + 6, (f"{v:+.1f}" if v else "0").replace("-", "−"), sub, anchor="end")

    label(137, 201, "RIGHT", sub, 15, 600)
    label(137, 343, "LEFT", sub, 15, 600)
    add('<rect x="124" y="280" width="155" height="25" fill="#354454"/>')
    label(137, 298, "WEAK DIRECTION", ink, 14, 600)
    for v in range(10):
        color = ink if v == 7 else sub
        if v == 7:
            line(xs(v), 130, xs(v), 391, sub, 2, "5 6")
        line(xs(v), 391, xs(v), 399, color, 1.5)
        label(xs(v), 422, str(v), color, 18, 700 if v == 7 else 400, "middle")
    for sigma, color in [(12, broad), (2, fine)]:
        line(xs(0), ys(d(sigma, 0)), xs(9), ys(d(sigma, 9)), color, 4)
        y = ys(d(sigma, 7))
        add(f'<circle cx="{xs(7)}" cy="{y:g}" r="8" fill="{color}" stroke="#0b2231" stroke-width="3"/>')
        score = f"{d(sigma,7):+.2f}".replace("-", "−")
        label(xs(7)+17, y - 11 if sigma == 12 else y + 1, score, color, 23, 650)
    zero = xs(at[0][1])
    line(zero, ys(0)-6, zero, 245, fine, 1.5)
    label(zero, 236, "Zero at 5.94 m/s", fine, 16, 550, "middle")
    label(484, 468, "Camera speed to the right (m/s)", ink, 20, 600, "middle")
    label(854, 116, "Signed motion D", sub, 16, 500, "end")
    body.extend(["</g>", "</svg>"])
    return "\n".join(body) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--draw", action="store_true")
    out = HERE / "view.svg"
    if parser.parse_args().draw:
        out.write_text(plate(), encoding="utf-8", newline="\n")
    elif out.read_text(encoding="utf-8") != plate():
        raise SystemExit("view.svg differs from the motion scores")
    print("Camera plot matches both rightward waves.")
