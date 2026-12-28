"""Derive a floor plan and progress plot directly from one archived 24 Hz trial."""

import argparse
from gzip import decompress
import json
from math import hypot
from follow import HERE, METHODS, paths

INK, PAPER, GREY, GOLD, TEAL = "#081820", "#f6f5e9", "#b1c0c3", "#ffc353", "#65dfd3"


def render():
    score = json.loads((HERE / "follow.json").read_bytes())["all"]
    meta = json.loads(decompress((HERE / "follow.json.gz").read_bytes()))["manifest"]
    trials = paths(24, (HERE / "follow-24.jsonl.gz").read_bytes(), meta)
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1192" height="760" viewBox="0 0 1192 760" role="img" aria-labelledby="title detail">',
        '<title id="title">Four ways to receive a route while the target keeps moving</title>',
        '<desc id="detail">Amber lines show a guard rounding a glass case. Rejecting every old answer prevents departure. Joining a clear section of the new route catches the target.</desc>',
        f'<rect width="1192" height="760" fill="{INK}"/>',
        '<g font-family="system-ui, sans-serif">',
    ]
    put = parts.append

    def label(x, y, s, size=16, fill=PAPER, weight=500, anchor="start"):
        put(
            f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}">{s}</text>'
        )

    def line(x, y, x2, y2, fill="#32444b", width=1, dash=""):
        put(
            f'<path d="M{x:g} {y:g}L{x2:g} {y2:g}" stroke="{fill}" stroke-width="{width}" stroke-dasharray="{dash or "none"}"/>'
        )

    def dot(x, y, r, fill):
        put(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{fill}"/>')

    def plot(pts, fill, width):
        values = " ".join(f"{x:.2f},{y:.2f}" for x, y in pts)
        put(
            f'<polyline points="{values}" fill="none" stroke="{fill}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>'
        )

    label(36, 55, "Why does a chasing guard stand still?", 33, PAPER, 730)
    label(
        36,
        91,
        "One pursuit at 24 Hz    /    125 ms delivery    /    target at 1.8 m/s    /    solid glass case",
        18,
        GREY,
    )
    line(888, 84, 917, 84, TEAL, 4)
    label(927, 90, "Target", 17)
    line(1022, 84, 1051, 84, GOLD, 4)
    label(1061, 90, "Guard", 17)
    line(36, 118, 1156, 118)
    for i, (method, title) in enumerate(
        zip(
            METHODS,
            (
                "Cancel every tick",
                "Wait for 30 cm",
                "Restart the path",
                "Join ahead",
            ),
        )
    ):
        x = 36 + i * 286
        mid = x + 131
        if i:
            line(x - 12, 140, x - 12, 663)
        label(x, 160, str(i + 1).zfill(2), 16, GREY, 750)
        label(x + 35, 161, title, 20, PAPER, 680)
        points = trials[(-900, 1, 1800, 3, False, method)]

        def world(x, z):
            return mid + x * 0.044, 470 - z * 0.044

        for t in range(-2, 3):
            line(mid + t * 44, 195, mid + t * 44, 482, "#182c35")
        for t in range(0, 7):
            line(x + 10, 470 - t * 44, x + 252, 470 - t * 44, "#182c35")
        line(mid - 79.2, 206, mid + 79.2, 206, TEAL, 7)
        for dx in [-79.2, 79.2]:
            line(mid + dx, 199, mid + dx, 213, TEAL, 2)
        put(
            f'<rect x="{mid - 79.2}" y="333.6" width="158.4" height="8.8" fill="#87999e"/>'
        )
        label(mid, 365, "Glass", 14, GREY, 500, "middle")
        path = [world(-900, 0)] + [world(*r[-2:]) for r in points]
        plot(path, GOLD, 3)
        for p in path[24:-1:24]:
            dot(*p, 3, PAPER)
        dot(*path[0], 7, PAPER)
        dot(*path[-1], 5, GOLD)
        label(x + 11, 518, "Distance  /  m", 14, GREY)
        for m in [0, 3, 6]:
            line(x + 11, 626 - m * 15, x + 243, 626 - m * 15, "#31444b", 1, "3 4")
            label(x + 252, 631 - m * 15, m, 13, GREY, 400, "middle")
        plot(
            [
                (
                    x + 11 + (r[1] + 1) * (232 / 240),
                    626 - hypot(r[2] - r[-2], 6000 - r[-1]) * 0.015,
                )
                for r in points
            ],
            GOLD,
            2.5,
        )
        for s in [0, 5, 10]:
            label(x + 11 + 23.2 * s, 649, f"{s} s", 14, GREY, 480, "middle")
        label(x, 705, str(score[method]["arrived"]) + " / 576", 26, GOLD, 710)
    line(36, 668, 1156, 668)
    label(
        36,
        739,
        "Approaches within 35 cm across all rates, speeds, starts, delays and engagement changes. White dots mark seconds.",
        16,
        GREY,
    )
    return "\n".join(parts + ["</g>", "</svg>", ""])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    target = HERE / "follow.svg"
    data = render().encode()
    if args.write:
        target.write_bytes(data)
    if target.read_bytes() != data:
        raise ValueError("Figure changed")
