"""Plot every paired mirror cost in the draw-only follow-up."""

from argparse import ArgumentParser
from statistics import median

from budget_score import HERE, CELLS, inspect, SIZES
from span_score import load

GOLD, PAPER, FAINT = "#ffbe42", "#f8f5ec", "#b3c6c7"


def chart():
    times, _ = inspect(load())
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="535" viewBox="0 0 1060 535" role="img" aria-labelledby="head details">',
        '<title id="head">How much time did the fallback save?</title>',
        '<desc id="details">Every size has both gains and regressions. All four paired medians are below 0.5 ms.</desc>',
        '<rect width="1060" height="535" fill="#0a1b21"/>',
        '<g font-family="system-ui, sans-serif">',
    ]

    def text(x, y, s, sz=16, fill=PAPER, bold=500, at="start"):
        parts.append(
            f'<text x="{x}" y="{y}" fill="{fill}" font-size="{sz}" font-weight="{bold}" text-anchor="{at}">{s}</text>'
        )

    def col(ms):
        return round(377 + ms * 289, 2)

    text(32, 48, "What did the second camera cost?", 31, PAPER, 750)
    text(
        32,
        82,
        "Planar minus horizon, measured between the first and last draw. Each dot is a pair of 24-frame medians.",
        18,
        FAINT,
    )
    text(31, 130, "Output", 17)
    for tick in [-0.5, 0, 0.5, 1.0, 1.5]:
        x = col(tick)
        color = PAPER if tick == 0 else GOLD if tick == 0.5 else "#3b5157"
        style = ' stroke-dasharray="4 5"' if tick == 0.5 else ""
        parts.append(f'<path d="M{x} 145v313" stroke="{color}"{style}/>')
        text(
            x,
            130,
            "−0.5" if tick < 0 else f"{tick:g} ms",
            16,
            GOLD if tick == 0.5 else PAPER,
            600,
            "middle",
        )
    text(1027, 130, "Median", 17, GOLD, 650, "end")
    for i, (size, _, _) in enumerate(SIZES):
        y = 185 + 78 * i
        diffs = [
            (median(times[(i, *key, 0)]) - median(times[(i, *key, 2)])) / 1e6
            for key in CELLS
        ]
        value = median(diffs)
        x = col(value)
        text(31, y + 6, f"{size[0]} × {size[1]}", 18, PAPER, 650)
        text(1027, y + 6, f"{value:+.3f} ms", 18, GOLD, 650, "end")
        for j, d in enumerate(diffs):
            px = col(d)
            py = y + (j % 14 - 6.5) * 3.75
            tint = "#ff926c" if d < 0 else "#60d9be" if d > 0 else PAPER
            assert 164 < px < 887
            parts.append(
                f'<circle cx="{px}" cy="{py}" r="4.1" fill="{tint}" opacity=".78"/>'
            )
        parts.append(f'<path d="M{x} {y - 30}v60" stroke="{GOLD}" stroke-width="3.2"/>')
    text(32, 499, "Horizon slower", 17, "#ff926c", 600)
    text(218, 499, "Horizon faster", 17, "#60d9be", 600)
    text(
        1027, 499, "Dotted line marks the local 0.5 ms threshold", 17, GOLD, 550, "end"
    )
    return ("\n".join(parts + ["</g>", "</svg>"]) + "\n").encode()


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    target = HERE / "budget.svg"
    result = chart()
    if cli.parse_args().write:
        target.write_bytes(result)
    assert target.read_bytes() == result
    print("168 pairs plotted")
