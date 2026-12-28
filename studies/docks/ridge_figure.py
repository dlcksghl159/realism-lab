"""Plot best and worst changes in silhouette error over all held-out views."""

from pathlib import Path
from horizon import load

INK = "#faf5df"
GRAY = "#adc0c8"
GOLD = "#ffc45c"
MINT = "#74e4cf"


def extremes(data):
    samples = []
    for j in range(1, 7):
        for i, v in enumerate(data["reference"][j]):
            delta = abs(data["crest"][j][i] - v) - abs(data["log"][j][i] - v)
            samples.append((delta, j, i))
    return min(samples), max(samples)


def draw(data):
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" role="img">',
        "<title>One camera, the largest gain and the largest regression</title>",
        "<desc>Crest reduces a large miss near 183 degrees, but is high by 3.42 angle pixels near 35 degrees.</desc>",
        '<rect width="1200" height="560" fill="#0b1a23"/>',
        '<g fill="none" font-family="Arial, sans-serif" stroke-linejoin="round">',
    ]
    add = out.append

    def label(x, y, msg, size=18, color=GRAY, weight=400):
        add(
            f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}">{msg}</text>'
        )

    def line(coords, color, width=1, dash=""):
        points = " ".join(f"{x:.1f},{y:.1f}" for x, y in coords)
        add(
            f'<polyline stroke="{color}" stroke-width="{width}" points="{points}" {dash}/>'
        )

    label(32, 43, "Where the same triangle budget helps and hurts", 31, INK, 700)
    label(926, 41, "65,536 TRIANGLES", 19, GOLD, 700)
    label(32, 81, "Camera   (12, 5, 24) m", 18)
    for k, (name, color) in enumerate(
        [("Dense reference", INK), ("Log", GOLD), ("Crest", MINT)]
    ):
        x = (484, 772, 987)[k]
        line([(x, 74), (x + 50, 74)], color, 4)
        label(x + 64, 80, name, 18, color, 700)
    for k, (delta, j, i) in enumerate(extremes(data)):
        assert j == 4
        angle = (i + 0.371) * 360 / 4096
        left = 32 + k * 586
        from_x = left + 266
        coords = range(i - 32, i + 33)
        floor = 355 if k == 0 else 375
        label(left, 136, "Greatest gain" if not k else "Greatest loss", 23, INK, 700)
        label(left + 278, 136, f"Yaw   {angle:.2f}°", 18)
        for yy in range(0, 91, 10):
            y = 430 - 3.0 * yy
            line([(left, y), (left + 532, y)], "#243641")
        line([(from_x, 157), (from_x, 430)], "#90a2af", 1.4, 'stroke-dasharray="5 5"')
        for method, color, width in [
            ("reference", INK, 5.6),
            ("log", GOLD, 2.8),
            ("crest", MINT, 2.4),
        ]:
            line(
                [
                    (
                        from_x + 8.3 * (col - i),
                        430 - (data[method][j][col] - floor) * 3.0,
                    )
                    for col in coords
                ],
                color,
                width,
            )
            dot = 430 - (data[method][j][i] - floor) * 3.0
            add(
                f'<circle cx="{from_x}" cy="{dot:.2f}" r="5" fill="{color}" stroke="#11262b" stroke-width="1.6"/>'
            )
        base = data["reference"][j][i]
        a, b = [abs(data[method][j][i] - base) for method in ("log", "crest")]
        label(left, 473, f"Log   {a:.2f} px", 21, GOLD, 700)
        label(left + 180, 473, f"Crest   {b:.2f} px", 21, MINT, 700)
        label(left + 383, 473, f"{delta:+.2f} px", 21, INK, 700)
    label(
        32,
        531,
        "Each panel spans 5.625° horizontally. Grid spacing is 10 angular pixels. Values show the absolute error at the cursor.",
        18,
    )
    out.append("</g></svg>")
    return ("\n".join(out) + "\n").encode()


if __name__ == "__main__":
    Path(__file__).with_name("ridge.svg").write_bytes(draw(load()))
