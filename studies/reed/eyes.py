"""Check the eye and phase sweeps and draw the 360 pixel comparison."""

import csv
from collections import defaultdict
from pathlib import Path
from statistics import fmean, pstdev
import sys

base = Path(__file__).resolve().parent


def read(name):
    with (base / (name + ".csv")).open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f))


def measured(name):
    data = defaultdict(list)
    for row in read(name):
        key = row["time"], int(row["h"]), row["mode"]
        assert not int(row["crop"])
        assert int(row["i"]) + 8 * int(row["j"]) == len(data[key])
        data[key].append(row)
    assert len(data) == 56
    assert all(len(series) == 64 for series in data.values())
    for mode in ("reference", "single", "msaa", "four", "nine", "sixteen", "off"):
        combined = [
            float(r["l1"])
            for (_, _, m), rows in data.items()
            if m == mode
            for r in rows
        ]
        print(name, mode, len(combined), round(fmean(combined), 5))
        for time in ("0.1", "1.22"):
            for h in (360, 720, 1080, 432):
                seq = [float(r["light"]) for r in data[time, h, mode]]
                if mode == "off":
                    assert max(map(abs, seq)) == 0
                if h == 360 and mode in ("msaa", "nine"):
                    print(
                        time,
                        mode,
                        seq.count(0),
                        *[
                            round(v, 5)
                            for v in [min(seq), max(seq), fmean(seq), pstdev(seq)]
                        ],
                    )
    return data


def draw(data, path):
    out = [
        '<svg width="1020" height="612" viewBox="0 0 1020 612" xmlns="http://www.w3.org/2000/svg" role="img">',
        "<title>Energy from the catchlight as the image moves by fractions of a pixel</title>",
        "<desc>Two rows for a side view and a turn. With four times MSAA, the sun vanishes in 26 and 11 of 64 positions. With nine samples across the reflection, it remains visible in both rows. The reference is nearly uniform.</desc>",
        '<rect width="1020" height="612" fill="#10282a"/>',
        '<g font-family="system-ui, sans-serif" fill="#f2f2e7">',
    ]

    def label(x, y, words, size=16, color="#f2f2e7", center=False):
        align = "middle" if center else "start"
        out.append(
            f'<text x="{x}" y="{y}" text-anchor="{align}" font-size="{size}" fill="{color}">{words}</text>'
        )

    def color(E):
        t = min(1.0, max(0.0, E)) ** 0.5
        low, mid, high = (34, 59, 59), (91, 192, 177), (255, 239, 176)
        lo, hi, u = (low, mid, t * 2) if t < 0.5 else (mid, high, t * 2 - 1)
        return "#%02x%02x%02x" % tuple(round(a + u * (b - a)) for a, b in zip(lo, hi))

    label(27, 42, "One highlight, 64 positions", 25)
    label(
        27,
        69,
        "Each square shifts the sampling grid by ⅛ pixel horizontally or vertically.",
        15,
        "#b4c8c2",
    )
    for j, (mode, title) in enumerate(
        zip(
            ("msaa", "four", "nine", "reference"),
            ("4× MSAA", "+ 4 samples", "+ 9 samples", "64× reference"),
        )
    ):
        x = 180 + j * 207
        label(x + 87, 108, title, 17, center=True)
        for i, (time, pose) in enumerate([("0.1", "Profile"), ("1.22", "Turn")]):
            y = 124 + i * 212
            rows = data[time, 360, mode]
            if j == 0:
                label(27, y + 76, pose, 20)
                label(27, y + 100, time + " s", 15, "#b4c8c2")
            for r in rows:
                col = color(float(r["light"]))
                out.append(
                    f'<rect x="{x + 22 * int(r["i"])}" y="{y + 22 * int(r["j"])}" width="20" height="20" fill="{col}"/>'
                )
            empty = sum(float(r["light"]) == 0 for r in rows)
            label(x + 87, y + 193, f"{empty} missing", 15, "#b4c8c2", True)
    label(27, 577, "Relative light", 16)
    for j in range(741):
        out.append(f'<path d="M{180 + j} 562v15" stroke="{color((j / 740) ** 2)}"/>')
    for v in [0, 0.04, 0.16, 0.36, 0.64, 1]:
        label(180 + int(740 * v**0.5), 599, str(v), 13, center=True)
    path.write_text("\n".join(out + ["</g></svg>", ""]), encoding="utf8")


def checks():
    rows = read("portrait")
    for name in ("seen", "portrait", "filtered"):
        current = read(name)
        assert len(current) == 596
        assert sum(x["blink"] == "1" for x in current) == 40
        assert all(
            not (int(x["a"]) or int(x["b"])) for x in current if x["blink"] == "1"
        )
        assert all(
            x["result"] == r["result"] and x["block"] == r["block"]
            for x, r in zip(rows, current)
        )
        groups = defaultdict(list)
        for t in current:
            if t["test"] == "play":
                groups[t["name"], t["detail"]].append(t["result"])
        assert len(set(tuple(x) for x in groups.values())) == 1
        print(name, len(current), len(groups), "matching play series")


if __name__ == "__main__":
    checks()
    first = measured("glint")
    measured("dense")
    if len(sys.argv) > 1:
        draw(first, Path(sys.argv[1]))
