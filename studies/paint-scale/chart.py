"""Use measured software-raster masks for both the feather and the enlarged crop."""

from collections import defaultdict
from html import escape
from itertools import groupby

from bird import feather
from measure import PROBE, VIEWS, addresses, roll_camera, texel_id
from paint import SIZE, atlas
from render import raster

INK = "#142f44"
MUTED = "#36636a"
GOLD = "#ffb237"
PAPER = "#f8efda"


def silhouettes(ids, target, left, top, palette):
    """Combine equal runs of actual pixels into rectangles without resampling."""
    w, h = PROBE
    previous, rectangles = {}, defaultdict(list)
    for j in range(h):
        row = [None if t == -1 else GOLD if t == target else "#" + palette[t].hex()
               for t in ids[w*j:w*(j+1)]]
        col, current = 0, {}
        for color, run in groupby(row):
            length = sum(1 for _ in run)
            key = (col, length, color)
            if color:
                if key in previous:
                    rect = previous[key]
                    rect[3] += 1
                else:
                    rect = [left+col, top+j, length, 1]
                    rectangles[color].append(rect)
                current[key] = rect
            col += length
        previous = current
    for color, boxes in rectangles.items():
        d = "".join(f"M{x} {y}h{w}v{h}h{-w}Z" for x, y, w, h in boxes)
        yield f'<path d="{d}" fill="{color}"/>'


def cell_grid(ids, target, x, y):
    w = PROBE[0]
    pixels = [n for n, t in enumerate(ids) if t == target]
    cx, cy = (sum(f(i) for i in pixels)/len(pixels) for f in (lambda i: i % w, lambda i: i//w))
    left, top = round(cx-11.5), round(cy-11.5)
    boxes = {}
    for j in range(24):
        for i in range(24):
            t = ids[(top+j)*w+left+i]
            if t == -1:
                raise ValueError("crop leaves the feather")
            a, b, _, _ = boxes.get(t, (i, j, i, j))
            boxes[t] = a, b, i, j
    yield f'<rect x="{x-1}" y="{y-1}" width="122" height="122" fill="{INK}"/>'
    for t, (a, b, c, d) in boxes.items():
        color = "#30767a" if (t % SIZE[0] + t//SIZE[0]) % 2 else "#4fa597"
        yield (f'<rect x="{x+5*a}" y="{y+5*b}" width="{5*(c-a+1)-1}" '
               f'height="{5*(d-b+1)-1}" fill="{GOLD if t == target else color}"/>')


def diagram(screen_rows):
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="676" '
        'viewBox="0 0 1060 676" role="img" aria-labelledby="title desc">',
        '<title id="title">A tilt can hide a stretched texel</title>',
        '<desc id="desc">In the front view the gold texel covers four by sixteen pixels '
        'or eight by eight. Tilting exchanges the long direction. At the final angle the '
        'stretched surface map has a square projected cell.</desc>',
        f'<rect width="1060" height="676" fill="{PAPER}"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
    ]

    def text(x, y, s, size=20, color=INK, bold=False, center=False):
        out.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" '
                   f'font-weight="{700 if bold else 400}" '
                   f'text-anchor="{"middle" if center else "start"}">{escape(s)}</text>')

    palette = atlas()
    text(32, 53, "A tilt can hide a stretched texel", 34, bold=True)
    text(32, 88, "Gold marks the cell under one point on a feather. Each grid enlarges a 24 × 24 pixel crop.",
         20, MUTED)
    text(32, 139, "Tile in texels", 19, MUTED)
    labels = ("Front", "60° tilt", "75.5° tilt")
    for i, label in enumerate(labels):
        text(350 + i*278, 139, label, 22, bold=True, center=True)
    lookup = {(v, m): (w, h) for v, m, s, _, w, h, *_ in screen_rows if s == 1}
    for j, mode in enumerate(("equal", "matched")):
        y = 158 + 254*j
        text(32, y + 92, ("16 × 12", "8 × 24")[j], 31, bold=True)
        text(32, y + 133, ("5 × 20 mm", "10 × 10 mm")[j], 21, MUTED, True)
        text(32, y + 161, "on the wing", 19, MUTED)
        for i, (label, compression) in enumerate(VIEWS):
            x = 218 + i*278
            ids = addresses(mode, 1, compression)
            target = texel_id(mode, 0.0325, 0.0825)
            out.append(f'<rect x="{x}" y="{y}" width="264" height="239" rx="18" fill="#fffcf3"/>')
            out.extend(silhouettes(ids, target, x+17, y+11, palette))
            out.extend(cell_grid(ids, target, x+119, y+36))
            w, h = lookup[label, mode]
            text(x+179, y+199, f"{w} × {h} px", 23, bold=True, center=True)
    return "\n".join([*out, "</g>", "</svg>", ""])


def rolled():
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="884" height="284" '
        'viewBox="0 0 884 284" role="img" aria-labelledby="title desc">',
        '<title id="title">Both pixel boxes are square</title>',
        '<desc id="desc">At 45 degrees of camera roll the stretched cell occupies a '
        'thin diagonal inside a square box. The matched cell occupies a diamond.</desc>',
        f'<rect width="884" height="284" fill="{PAPER}"/>',
        '<g font-family="Arial, Helvetica, sans-serif">',
        f'<text x="28" y="45" fill="{INK}" font-size="28" font-weight="700">'
        'Both boxes are square at 45° of camera roll</text>',
    ]
    for j, mode in enumerate(("equal", "matched")):
        ids, _ = raster(list(feather(mode)), roll_camera(0, 0), (224, 224))
        target = texel_id(mode, 0.0325, 0.0825)
        pixels = [(k % 224, k // 224) for k, value in enumerate(ids) if value == target]
        xs, ys = zip(*pixels)
        w, h = max(xs)-min(xs)+1, max(ys)-min(ys)+1
        left = 18+j*432
        out.append(f'<rect x="{left}" y="66" width="416" height="200" rx="15" fill="#fffcf3"/>')
        x, y = left+102-5*w, 166-5*h
        out.append(f'<rect x="{x-2}" y="{y-2}" width="{10*w+3}" height="{10*h+3}" fill="{INK}"/>')
        for px, py in pixels:
            out.append(f'<rect x="{x+10*(px-min(xs))}" y="{y+10*(py-min(ys))}" '
                       f'width="9" height="9" fill="{GOLD}"/>')
        for y, s, bold in ((125, "16 × 12 tile" if j == 0 else "8 × 24 tile", True),
                           (175, f"{w} × {h} px box", False), (205, f"{len(xs)} filled pixels", False)):
            out.append(f'<text x="{left+205}" y="{y}" fill="{INK if bold else MUTED}" '
                       f'font-size="{24 if bold else 20}" font-weight="{700 if bold else 400}">'
                       f'{s}</text>')
    return "\n".join([*out, "</g>", "</svg>", ""])
