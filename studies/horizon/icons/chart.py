"""Plot the hardware samples on their original pixel grid."""

from collections import defaultdict

from compare import ROOT, W, score
from hardware import frames


def chart():
    _, data = frames()
    buf = [
        '<svg width="1040" height="850" viewBox="0 0 1040 850" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="name details">',
        '<title id="name">A dark rim and a poorly sampled outline</title>',
        '<desc id="details">Top row. A white pointer on white disappears with matching premultiplied alpha. A dark edge remains in both mismatched cases. Bottom row. The most detailed input gives a rougher projected mask at one tap. Sixteen taps recover much of the coverage.</desc>',
        '<rect width="1040" height="850" fill="#f8f6ef"/><g font-family="Arial, sans-serif">',
    ]

    def text(x, y, label, size=18, col="#1b2b28", bold=500):
        buf.append(
            f'<text x="{x}" y="{y}" font-size="{size}" fill="{col}" font-weight="{bold}">{label}</text>'
        )

    def plot(x, y, key, mask=False):
        img = data[key]
        white = not mask
        buf.append(
            f'<rect x="{x}" y="{y}" width="310" height="244" fill="{"#fff" if white else "#101f21"}" stroke="#d9d8cb"/>'
        )
        pixels = defaultdict(list)
        scale = 12 if mask else 7
        for row in range(W):
            for col in range(W):
                j = 4 * (row * W + col)
                if white:
                    rgb = tuple(img[j : j + 3])
                    if rgb == (255, 255, 255):
                        continue
                else:
                    code = img[j + 3]
                    if not code:
                        continue
                    rgb = tuple(
                        round(a + (b - a) * code / 255)
                        for a, b in zip((16, 31, 33), (255, 201, 98))
                    )
                a = x + 155 + (col - 32) * scale
                b = y + 122 + (row - 32) * scale
                assert x <= a <= x + 310 - scale and y <= b <= y + 244 - scale
                pixels["#%02x%02x%02x" % rgb].append(
                    f"M{a} {b}h{scale}v{scale}h-{scale}Z"
                )
        for color, runs in sorted(pixels.items()):
            buf.append(f'<path d="{"".join(runs)}" fill="{color}"/>')
        return score(key[:-1], img)

    text(32, 38, "REALISM LAB    /    RASTER TRANSFER", 15, "#146758", 700)
    text(32, 83, "What should be invisible?", 38, bold=700)
    text(
        32,
        114,
        "The pointer and paper are both white. A visible rim measures contamination.",
        21,
    )
    for i, (mode, label) in enumerate(
        [
            ("raw", "Straight color"),
            ("premul", "Premultiplied"),
            ("twice", "Alpha applied twice"),
        ]
    ):
        x = 32 + 333 * i
        key = ("white", 2, 0, 1, 1, mode, 1)
        _, peak, _, _ = plot(x, 137, key)
        text(x, 412, label, 21, bold=700)
        text(x, 436, f"Peak loss   {peak} / 255", 17, "#475757")

    text(32, 492, "What shape actually survived?", 33, bold=700)
    text(
        32,
        522,
        "The same marker, tilted 74°. Amber shows coverage in one grid alignment.",
        20,
    )
    for i, (density, taps, label) in enumerate(
        [
            (1, 1, "1× source, 1 sample"),
            (3, 1, "3× source, 1 sample"),
            (3, 4, "3× source, 16 samples"),
        ]
    ):
        x = 32 + 333 * i
        key = ("white", 1, 74, 2, density, "premul", taps)
        err, _, _, _ = plot(x, 541, key, True)
        text(x, 811, label, 20, bold=700)
        text(x, 835, f"Coverage error   {err:.2f}%", 17, "#475757")
    buf.append("</g></svg>")
    return "\n".join(buf) + "\n"


if __name__ == "__main__":
    (ROOT / "pixels.svg").write_bytes(chart().encode())
