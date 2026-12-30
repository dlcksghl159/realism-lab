"""Draw the comparison directly from the captured pixels."""
# SPDX-License-Identifier: MIT

from collections import defaultdict
from itertools import groupby

from quay import PAINT


def picture(frame, left, top):
    paths = defaultdict(list)
    y = 0
    for line, rows in groupby(frame):
        height = len(list(rows))
        x = 0
        for ink, cells in groupby(line):
            width = len(list(cells))
            paths[ink].append(f"M{x} {y}h{width}v{height}h-{width}z")
            x += width
        y += height
    drawing = [f'<g transform="translate({left} {top}) scale(2)" shape-rendering="crispEdges">']
    for ink, runs in paths.items():
        drawing.append(f'<path fill="#{PAINT[ink]}" d="{"".join(runs)}"/>')
    return "\n".join(drawing + ["</g>"])


def figure(frames, xs, ys):
    def row(case):
        return [line[xs[0]:xs[-1]] for line in frames[case][ys[0]:ys[-1]]]

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 936 660" width="936" height="660"
     role="img" aria-labelledby="name detail" xml:lang="en">
<title id="name">The fish under the boot</title>
<desc id="detail">A bird stands on three tiles at sunset. The reference shows star, fish, star.
On the right the fish moves to the left tile and a star appears under the bird.
The boots, ledge and three pale bolts line up in both pictures.
In a separate trial the two identical stars trade places. Numbers painted onto the tiles
before the exchange reveal the order changing from 1, 2, 3 to 3, 2, 1.</desc>
<rect width="936" height="660" fill="#fff8e9"/>
<g fill="#15203b" font-family="Arial, sans-serif" font-size="20">
<text x="42" y="51" font-family="Georgia, serif" font-size="36" font-weight="bold">The fish under the boot</text>
<text x="894" y="49" text-anchor="end" font-size="18" fill="#23596b">First step back · Tick 9 · 2.5×</text>
<path d="M42 73H894M42 443H894" stroke="#b5b4a9"/>
<g font-weight="bold" font-size="22">
<text x="42" y="109">Reference</text>
<text x="494" y="109" fill="#962f33">Left and middle tiles exchanged</text>
</g>
{picture(frames["reference"], 42, 127)}
{picture(frames["paint"], 494, 127)}
<text x="42" y="480" font-size="24" font-weight="bold">What if the two stars trade places?</text>
<text x="42" y="512">Paint numbers onto the source tiles and replay the same turn.</text>
{picture(row("numbered"), 92, 536)}
{picture(row("numbered-twins"), 544, 536)}
</g>
</svg>
"""
