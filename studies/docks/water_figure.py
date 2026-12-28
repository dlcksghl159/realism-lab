"""Run-length paths for two crops of the recorded binary ID masks."""

from argparse import ArgumentParser
from water import AREA, HERE, samples

INK, GRAY, CLEAR = "#f8f3ea", "#adbec2", "#091a21"
DRY, WET = "#43d6b4", "#ff7152"


def path(mask, x, y, w, h, scale):
    paths = []
    count = 0
    for row in range(h):
        start = AREA - (row + y) * 960 - x - w
        stripe = (mask >> start) & ((1 << w) - 1)
        count += stripe.bit_count()
        while stripe:
            right = w - stripe.bit_length()
            left = right
            while right < w and stripe & (1 << (w - right - 1)):
                stripe ^= 1 << (w - right - 1)
                right += 1
            length = (right - left) * scale
            paths.append(f"M{left * scale} {row * scale}h{length}v{scale}h-{length}Z")
    return "".join(paths), count


def figure():
    masks = {(a, b): c for a, b, c in samples()}
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1060 686" width="1060" height="686" role="img" aria-labelledby="title desc">',
        '<title id="title">On the wrong side of the lake</title>',
        '<desc id="desc">Actual enlarged ID pixels in two reflected views. Submerged fragments disappear. Visible above-water hardware survives.</desc>',
        '<rect width="1060" height="686" fill="#142d36"/>',
        '<g font-family="system-ui, sans-serif">',
    ]

    def text(x, y, message, size=18, color=INK, weight=500):
        svg.append(
            f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}">{message}</text>'
        )

    text(30, 44, "On the wrong side of the lake", 30, INK, 750)
    text(30, 77, "Reflected hardware", 17, GRAY)
    for left, color, label in (
        (238, WET, "Submerged"),
        (392, DRY, "Above water"),
        (572, CLEAR, "Everything else"),
    ):
        svg.append(f'<rect x="{left}" y="63" width="16" height="16" fill="{color}"/>')
        text(left + 24, 77, label, 17)
    for x, title in ((291, "Original"), (669, "With clip")):
        text(x, 125, title, 21, INK, 700)
    cases = [
        ("photos", "Lake rescue", "Boathouse", "602 × 338", 456, 332, 120, 64, 3),
        ("physical", "195", "Orbit at 195°", "960 × 540", 815, 240, 90, 48, 4),
    ]
    for row, (a, b, subject, size, x, y, w, h, k) in enumerate(cases):
        top = 143 + row * 259
        text(30, top + 31, subject, 23, INK, 680)
        text(30, top + 69, size + " mirror", 16, GRAY)
        text(30, top + 100, f"{w} × {h} crop", 16, GRAY)
        text(30, top + 129, f"From ({x}, {y})", 16, GRAY)
        text(30, top + 158, f"{k}× enlargement", 16, GRAY)
        for i in (0, 1):
            left = 291 + i * 378
            svg.append(
                f'<g transform="translate({left} {top})"><rect width="360" height="192" fill="{CLEAR}"/>'
            )
            for j, color in enumerate((WET, DRY)):
                d, num = path(masks[a, b][i * 2 + j], x, y, w, h, k)
                if num:
                    svg.append(f'<path d="{d}" fill="{color}"/>')
                text(
                    171 * j,
                    220,
                    format(num, ",") + (" above" if j else " submerged"),
                    17,
                    color,
                    650,
                )
            svg.append("</g>")
    return ("\n".join(svg + ["</g>", "</svg>"]) + "\n").encode()


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    out = HERE / "water.svg"
    content = figure()
    if cli.parse_args().write:
        out.write_bytes(content)
    assert out.read_bytes() == content
    print("Water diagnostic verified")
