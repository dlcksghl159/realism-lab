"""Two Wake diagrams. Recompute the curve using the independent planar audit."""

import argparse
from pathlib import Path

from numerical import track
from compact import rows, check

ROOT = Path(__file__).resolve().parent
BASE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 425" role="img" aria-labelledby="name desc">
<title id="name">{}</title>
<desc id="desc">{}</desc>
<rect width="1020" height="425" rx="12" fill="#0b222b"/>
<g font-family="Arial, sans-serif" fill="#c9d7d5" font-size="19">"""
PAPER = "#fff1d3"
GOLD = "#ffcc81"
GREEN = "#8de2cd"


def text(x, y, s, c=PAPER, n=20, pos="start", bold=False):
    weight = ' font-weight="bold"' if bold else ""
    return f'<text x="{x:g}" y="{y:g}" fill="{c}" font-size="{n}" text-anchor="{pos}"{weight}>{s}</text>'


def line(x, y, x2, y2, c="#38535c", width=1):
    return (
        f'<path d="M{x:g} {y:g} L{x2:g} {y2:g}" stroke="{c}" stroke-width="{width}"/>'
    )


def dot(x, y, c, r=6):
    return f'<circle cx="{x:.3f}" cy="{y:.3f}" r="{r}" fill="{c}" stroke="#0b222b" stroke-width="1.5"/>'


def arc():
    d = [
        BASE.format(
            "The turn between two ticks",
            "The motion peaks 6.128 ms after 2.1 s. Both surrounding 60 Hz samples lie on the segment.",
        )
    ]
    d += [
        text(47, 52, "The turn between two ticks", n=30, bold=True),
        text(966, 51, "Distance from segment · mm", GREEN, 19, "end"),
    ]
    read, _, _ = track(30, [(0, 0), (2, 1), (2.101, 0), (2.112, 0)])
    row = max(rows("turns"), key=lambda s: float(s["peak_mm"]) - float(s["end60_mm"]))
    peak = float(row["peak_s"])
    check(abs(abs(read(peak)) - float(row["peak_mm"])) < 1e-7, "turn")

    def x(t):
        return 91 + (t - 2.1) * 50520

    def y(v):
        return 320 - v * 18

    for h in (0, 5, 10):
        d.extend([line(91, y(h), 933, y(h)), text(72, y(h) + 7, h, PAPER, 19, "end")])
    for t, label in (
        (2.1, "2.100 s"),
        (2.101, "2.101"),
        (2.112, "2.112"),
        (2.1 + 1 / 60, "2.117 s"),
    ):
        a = x(t)
        edge = t == 2.1 or t > 2.116
        d.append(line(a, 109, a, 329, "#536b72", 1.5))
        d.append(
            text(
                a,
                360 if edge else 347,
                label,
                PAPER,
                19,
                "end"
                if t > 2.116
                else "middle"
                if t > 2.101
                else "end"
                if edge
                else "start",
            )
        )
        d.append(
            text(
                a,
                395,
                "Sample" if edge else "New goal" if t < 2.11 else "Same goal again",
                GREEN if edge else GOLD,
                18,
                "end"
                if t > 2.116
                else "middle"
                if t > 2.101
                else "end"
                if edge
                else "start",
            )
        )
    points = []
    for n in range(501):
        t = 2.1 + n / 30000
        points.append(f"{x(t):.2f},{y(abs(read(t))):.2f}")
    d.append(
        '<polyline points="'
        + " ".join(points)
        + '" fill="none" stroke="'
        + GOLD
        + '" stroke-width="4" stroke-linejoin="round"/>'
    )
    for t in (2.1, 2.1 + 1 / 60):
        d.append(dot(x(t), y(abs(read(t))), GREEN, 8))
    d += [
        dot(x(peak), y(abs(read(peak))), GOLD, 8),
        text(x(peak), 105, "10.39 mm at 2.106128 s", GOLD, 22, "middle", True),
    ]
    return d


def widths():
    d = [
        BASE.format(
            "One pixel wider",
            "The depth limit falls from three to two at width 303. The largest recorded interior error exceeds 1 mm at five tested widths. The released rule stays below 0.46 mm.",
        )
    ]
    d.extend(
        [
            text(45, 50, "One pixel wider", n=30, bold=True),
            dot(455, 44, GOLD),
            text(470, 50, "Density limit", GOLD),
            dot(652, 44, GREEN),
            text(667, 50, "Up to eight splits", GREEN),
        ]
    )
    src = rows("threshold")

    def x(w):
        return 119 + 43 * (w - 302)

    def y(h):
        return 304 - 185 * h

    for h in (0.25, 0.5, 0.75, 1):
        d += [
            line(94, y(h), 969, y(h), PAPER if h == 1 else "#45616a"),
            text(79, y(h) + 7, f"{h:.2f}", PAPER, 18, "end"),
        ]
    d += [
        text(94, 91, "Largest interior error · mm", PAPER, 18),
        text(969, 102, "1 mm limit", PAPER, 18, "end"),
    ]
    for r in src[:36]:
        w = int(r["set"])
        a = x(w)
        if r["method"] == "scale":
            d.extend([line(a, 310, a, 318), text(a, 343, w, PAPER, 18, "middle")])
        if r["method"] == "bound":
            continue
        h = float(r["peakQ"])
        if r["method"] == "scale":
            d.append(line(a, y(h), a, 304, "#876545", 4))
        d.append(
            dot(
                a,
                y(h),
                GOLD if r["method"] == "scale" else GREEN,
                10 if r["method"] == "scale" else 6,
            )
        )
    d += [
        line(95, 304, 969, 304),
        text(94, 388, "Drawing width · pixels", PAPER, 19),
        text(969, 388, "864 poses per width", GREEN, 19, "end"),
    ]
    return d


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    for name, render in [("peak", arc), ("step", widths)]:
        s = "\n".join([*render(), "</g></svg>", ""])
        path = ROOT / (name + ".svg")
        if p.parse_args().write:
            path.write_bytes(s.encode())
        check(path.read_text(encoding="utf8") == s, path)
    print("Reconstructed marker trajectory and subdivision limits.")
