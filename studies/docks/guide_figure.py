"""Three adjacent recorded bearings, with the actual reserved rectangles."""

from argparse import ArgumentParser
from guide_score import HERE, records


def chart():
    pans = records(HERE / "bearing-revisit.jsonl.gz")
    (shot,) = [r for r in pans if r[0:3] == [11, 0, 127] and round(r[3], 3) == 0.18]
    *_, w, h, frames = shot
    ink = "#fff9ee"
    sub = "#b8cbcf"
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1092" height="554" viewBox="0 0 1092 554" role="img" aria-labelledby="title desc">',
        '<title id="title">The cue crosses the screen at 156 degrees</title>',
        '<desc id="desc">In the centre column the old position jumps to the upper left. The corrected position stays near the right edge while the target crosses the camera plane.</desc>',
        '<rect width="1092" height="554" fill="#112e37"/><g font-family="system-ui, sans-serif">',
    ]

    def text(x, y, msg, size=17, fill=ink, weight=500):
        parts.append(
            f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{fill}">{msg}</text>'
        )

    text(28, 43, "One turn, two sign changes", 30, ink, 700)
    text(
        28,
        76,
        "The dot is the projected cue before layout. The boxes reserve room for the player and UI.",
        18,
        sub,
    )
    for col, n in enumerate((51, 52, 53)):
        f = frames[n]
        x = 28 + col * 350
        text(x, 123, f"{n * 3}°", 23, ink, 680)
        text(x + 82, 121, f"depth {f[2] * 100:+.2f} cm".replace("-", "−"), 17, sub)
        for j, (top, title, fill) in enumerate(
            ((141, "Near test", "#ff926c"), (344, "Camera direction", "#64e4c1"))
        ):
            cx, cy = f[4 + 4 * j : 6 + 4 * j]
            s = 335.0 / w
            parts.append(
                f'<g transform="translate({x} {top})"><rect width="335" height="{h * s:.3f}" fill="#071920"/>'
            )
            for a, b, r, d in f[12]:
                parts.append(
                    f'<rect x="{a * s:.3f}" y="{b * s:.3f}" width="{(r - a) * s:.3f}" height="{(d - b) * s:.3f}" fill="#33505a"/>'
                )
            for radius, color in ((10.4, "#061219"), (7.7, fill)):
                parts.append(
                    f'<circle cx="{cx * s:.3f}" cy="{cy * s:.3f}" r="{radius}" fill="{color}"/>'
                )
            parts.append("</g>")
            text(x, top + 168, title, 16, fill, 680)
            text(x + 199, top + 168, f"({cx:.0f}, {cy:.0f})", 16, sub)
    return ("\n".join(parts + ["</g>", "</svg>"]) + "\n").encode()


if __name__ == "__main__":
    options = ArgumentParser(description=__doc__)
    options.add_argument("--write", action="store_true")
    target = HERE / "guide.svg"
    svg = chart()
    if options.parse_args().write:
        target.write_bytes(svg)
    assert target.read_bytes() == svg
    print("Three paired bearings verified")
