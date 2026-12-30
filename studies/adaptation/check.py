"""Verify the declared geometry, the two compact tables and the drawing without writing files."""

import sys
from collections import Counter
from functools import cache
from hashlib import sha256
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import crop as c
import figures

HERE = Path(__file__).resolve().parent
NOTES = {
    "plan.md": "eeb34899a5a9abe8c055fcebb1f9cb3526fd98c59b73ec747ebad09a77ff160e",
    "test.md": "0c12c003c7a60a1fdd11fbb128634b451ef8d4c0e0ddf9277d6558fb89be203b",
}


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def need(condition, reason):
    if not condition:
        raise ValueError(reason)


@cache
def nearest(previous, start, end, extent, size):
    """Try every integer origin on one axis. Independent of the model's interval clamping."""
    return min(
        (a for a in range(extent - size + 1) if a <= start and a + size >= end),
        key=lambda a: abs(a - previous),
    )


def origins(axis, direction, mode, inset):
    full, width = ((960, 320), (540, 180))[axis]
    distance, destination = ((280, 192), (164, 108))[axis]
    center = full // 2
    points = (center + direction * distance, center + direction * destination, center)
    origin = (full - width) // 2
    origins = []
    for p in points:
        if mode == "edge":
            origin = nearest(origin, p - inset, p + inset, full, width)
        elif mode == "centered":
            origin = p - width // 2
        elif mode == "midway":
            origin = (full - width + direction * destination) // 2
        elif mode == "whole":
            origin, width = 0, full
        elif mode != "parked":
            raise ValueError(mode)
        origins.append((origin, origin + width, p))
    return origins[1:]


def verify_stop(stop, x_axis, y_axis, across, row):
    x0, x1, x = x_axis
    y0, y1, y = y_axis
    need(stop.view == (x0, y0, x1, y1), "Unexpected crop")
    marker = (x - 8, y - 8, x + 8, y + 8)
    need(stop.marker == marker, "Mismatched projection")
    w, h = (112, 24) if row else (56, 48)
    left, top = (x - w // 2, y + 16) if across else (x + 16, y - h // 2)
    label = (left, top, left + w, top + h)
    need(stop.label == label, "Changed cell arrangement")
    need(c.SCREEN.contains(stop.label) and c.SCREEN.contains(stop.marker), "Off the game frame")
    need(
        stop.view.losses(stop.label)
        == (max(x0 - left, 0), max(y0 - top, 0), max(left + w - x1, 0), max(top + h - y1, 0)),
        "Wrong lost edge",
    )
    dx = nearest(x0, min(x - 8, left), max(x + 8, left + w), 960, x1 - x0) - x0
    dy = nearest(y0, min(y - 8, top), max(y + 8, top + h), 540, y1 - y0) - y0
    need(stop.pan == (dx, dy), "A smaller pan exists")
    need(stop.fits == (dx == dy == 0), "Bad fit decision")


def cases():
    counts = Counter()
    moves = 0
    directions = {"west": (-1, 0), "east": (1, 0), "north": (0, -1), "south": (0, 1)}
    for r, layout, mode in product(c.ROUTES, c.LAYOUTS, c.VIEWS):
        sx, sy = directions[r.name]
        for inset in range(73) if mode == "edge" else [0]:
            xs = origins(0, sx, mode, inset)
            ys = origins(1, sy, mode, inset)
            board, shelf = [
                c.inspect(scene, r, layout, mode, inset) for scene in ("board", "shelf")
            ]
            need(board == shelf, "Matched 2D and 3D projection disagreed")
            for stops in (board, shelf):
                for pos, (s, p) in enumerate(zip(stops, c.pinned(stops), strict=True)):
                    verify_stop(s, xs[pos], ys[pos], sx != 0, layout == "row")
                    need(p.view == s.view, "Pin moved crop")
                    verify_stop(
                        p, (*xs[pos][:2], 480), (*ys[pos][:2], 270), sx != 0, layout == "row"
                    )
                    moves += 1
                    if mode == "edge":
                        need(s.view.contains(s.marker), "Marker clipped during inset sweep")
                        if pos == 0:
                            need(s.fits, "Far stop failed during inset sweep")
                        else:
                            margin = max(inset, (40 if sx else 16) - inset)
                            reach = (
                                (56 if layout == "row" else 28)
                                if sx
                                else (12 if layout == "row" else 24)
                            )
                            need(s.fits == (margin >= reach), "Inset formula failed")
            if inset == 0:
                for pinned, group in enumerate((board, c.pinned(board))):
                    counts[mode, layout, pinned] += sum(s.fits for s in group)
    need(moves == 2464, "Changed case count")
    for mode, totals in {
        "whole": (8, 8),
        "parked": (4, 8),
        "midway": (8, 8),
        "centered": (8, 4),
        "edge": (6, 4),
    }.items():
        for layout in ("row", "stack"):
            need(tuple(counts[mode, layout, i] for i in (0, 1)) == totals, "Changed aggregate")
    return moves


def regions():
    for m in range(73):
        final = [c.inspect("board", r, "row", "edge", m)[1].view for r in c.ROUTES]
        common = c.intersection(*final)
        need(common.size == (2 * max(m, 40 - m), 2 * max(m, 16 - m)), "Unexpected shared span")
        if m == 0:
            need(common == (440, 254, 520, 286), "Unexpected shared area")
            need(80 * 32 < 2 * 56 * 24, "Room for two cells")
    # No single parked view can keep both opposite far markers, even without labels.
    for extent, span, center, amount in [(960, 320, 480, 192), (540, 180, 270, 108)]:
        need(
            not any(
                a <= center - amount - 8 and a + span >= center + amount + 8
                for a in range(extent - span + 1)
            ),
            "Parked view covers both directions",
        )


def placement():
    # Exploratory control. Change only the mounting side at the same middle stop.
    for pair, below, expected in (
        (c.ROUTES[:2], True, (0, 2)),
        (c.ROUTES[:2], False, (1, 1)),
        (c.ROUTES[2:], True, (1, 1)),
        (c.ROUTES[2:], False, (2, 0)),
    ):
        for layout, total in zip(c.LAYOUTS, expected, strict=True):
            label = c.arrange(c.MIDDLE, below, layout)
            stops = [c.inspect("board", r, layout, "edge")[1] for r in pair]
            fits = sum(s.view.contains(s.marker) and s.view.contains(label) for s in stops)
            need(fits == total, "Changed effect of mounting side")


def records():
    for name, digest in NOTES.items():
        need(
            sha256(read(name).encode()).hexdigest() == digest, f"Recheck the earlier plan in {name}"
        )
    need(read("stops.tsv") == "\n".join(c.trials()) + "\n", "Run table mismatch")
    need(read("insets.tsv") == "\n".join(c.sweep()) + "\n", "Inset table mismatch")
    for name, build in (("return.svg", figures.scene), ("views.svg", figures.views)):
        drawing = read(name)
        ElementTree.fromstring(drawing)
        need(drawing == build(), f"{name} drawing mismatch")


def main():
    count = cases()
    regions()
    placement()
    records()
    print(f"Verified {count} selections, including 73 edge insets and both projections.")
    print("At zero inset, row and stack each fit 6/8 edge stops. Common area 80 x 32.")
    print("Parked 4/8, pointer-centered 8/8. With the middle selection pinned, 8/8 and 4/8.")


if __name__ == "__main__":
    main()
