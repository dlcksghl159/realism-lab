"""Regenerate the explanatory diagram from exact center samples, to stdout."""

from itertools import groupby
import sys

from probe import (BASE, CHALLENGE, HEIGHT, WIDTH, forward, inverse, pick_masks,
                   require, trace)


def coverage(mask):
    """Group consecutive equal scanlines. SVG coordinates run down the page."""
    rows = []
    for y in range(HEIGHT):
        points = [x for x in range(WIDTH)
                  if (2 * x + 1 - WIDTH, HEIGHT - 2 * y - 1) in mask]
        runs = []
        for _, group in groupby(enumerate(points), key=lambda pair: pair[1] - pair[0]):
            xs = [x for _, x in group]
            runs.append((xs[0], len(xs)))
        rows.append(runs)
    path, y = [], 0
    for runs, group in groupby(rows):
        height = len(list(group))
        path.extend(f"M{x} {y}h{w}v{height}h-{w}z" for x, w in runs)
        y += height
    return "".join(path)


def figure():
    ink, muted = "#f6f5ed", "#b4cbce"
    blue, gold = "#78d0c7", "#ffbb62"
    p = (1, 7)  # Half pixels from center.
    frame = ['<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="532" '
             'viewBox="0 0 1120 532" role="img" aria-labelledby="title desc">',
             '<title id="title">One fixed address, four consecutive picks</title>',
             '<desc id="desc">Displayed alpha alternates between the bridge and '
             'channel. Two identical highlighted maps below need opposite targets.</desc>',
             '<rect width="1120" height="532" fill="#0c202d"/>',
             '<g font-family="Arial, sans-serif">']

    def label(x, y, words, size, fill=ink, weight=400):
        frame.append(f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}" '
                     f'font-weight="{weight}">{words}</text>')

    def tile(x, y, mask, hot, scale):
        color = gold if hot else blue
        cx, cy = (WIDTH + p[0]) / 2, (HEIGHT - p[1]) / 2
        frame.extend([f'<g transform="translate({x} {y}) scale({scale})">',
                      '<rect width="160" height="100" rx="5" fill="#173143"/>',
                      f'<path d="{coverage(mask)}" shape-rendering="crispEdges" fill="{color}"/>',
                      f'<circle cx="{cx}" cy="{cy}" r="3.25" stroke="#091522" '
                      'stroke-width="1.35" fill="#ffffff"/>',
                      f'<circle cx="{cx}" cy="{cy}" r="1.2" fill="#091522"/>',
                      '</g>'])

    label(40, 46, "Four picks under a stationary pointer", 32, ink, 700)
    label(815, 44, "3D   /   DISPLAYED ALPHA", 18, muted, 700)
    masks = inverse("board", False)
    pair = pick_masks(BASE["paint"], masks)["display"]
    hot = False
    for i, hit in enumerate(trace(pair, p, hot)):
        x = 40 + i * 266
        tile(x, 72, pair[int(hot)], hot, 1.5)
        label(x, 258, f"0{i + 1}", 20, muted, 700)
        label(x + 43, 258, "Bridge" if hit else "Channel", 25, ink, 700)
        hot = hit
    frame.append('<path d="M40 287H1078" stroke="#45616b"/>')
    label(40, 336, "Same highlight, opposite orders", 30, ink, 700)
    label(815, 334, "2D   /   INTENDED TARGET", 18, muted, 700)
    reference = forward("map", False)
    masks = inverse("map", False)
    for x, title, scene in [(40, "Painted gaps", BASE["paint"]),
                            (572, "Real openings", CHALLENGE["slats"])]:
        on_bridge = p in reference[scene.physical]
        require(p not in masks[scene.hot], "pointer should be in a clear stripe")
        tile(x, 366, masks[scene.hot], True, 1.25)
        label(x + 222, 416, title, 20, muted)
        label(x + 222, 455, "Pick bridge" if on_bridge else "Pick channel", 27, ink, 700)
    return "\n".join(frame + ["</g>", "</svg>", ""])


if __name__ == "__main__":
    sys.stdout.write(figure())
