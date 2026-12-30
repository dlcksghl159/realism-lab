"""One direct check of matched pixels, also used to draw a motion trace."""
from math import floor

from bend import FILL, SWATCHES, Pose, ink, plans


def registered(seq, rows):
    """Draw at each pose, then count each surviving matched pair once."""
    key = plans(2)['close']
    images, links = [], []
    for i, dx in ((40, -2), (41, 2)):
        other = Pose('far', 81-i)
        shot, pairs = {}, {}
        for xy, u, v, dots, code in Pose('far', i).pixels():
            inks = {}
            for mode in rows:
                if code != FILL:
                    inks[mode] = code
                elif mode == 'surface':
                    inks[mode] = ink(key, dots[1])
                else:
                    inks[mode] = ink(key, dots[0], seq[mode][i])
            shot[xy] = inks
            if code == FILL:
                p = tuple(map(floor, other.project(u, v)))
                if p != (xy[0]+dx, xy[1]):
                    raise ValueError('registration changed')
                pairs[xy] = p
        images.append(shot)
        links.append(pairs)
    common = [(a, b) for a, b in links[0].items() if links[1].get(b) == a]
    for mode, (_, steps) in rows.items():
        flips = sum(images[0][a][mode] != images[1][b][mode] for a, b in common)
        if (2*flips, 2*len(common)) != steps[40] or len(common) != 699:
            raise ValueError(mode)
    return images


def chart(seq, rows):
    images = registered(seq, rows)
    out = ['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1230 760" width="1230" height="760" role="img" aria-labelledby="title desc">
<title id="title">An index change on the moving sign</title>
<desc id="desc">Magnified paint on frames 40 and 41 at increased depth. The sign center rule flips all 699 matched pairs. Rounding the step flips none. Bars show 48 transitions.</desc>
<rect width="1230" height="760" fill="#fff6df"/>
<g fill="#202b46" font-family="Arial, sans-serif">''']
    add = out.append

    def text(x, y, label, size=18, anchor='start', ink='#202b46'):
        add(f'<text x="{x}" y="{y}" fill="{ink}" font-size="{size}" font-weight="bold" '
            f'text-anchor="{anchor}">{label}</text>')

    text(42, 60, 'Follow the paint through the bend', 38)
    text(1188, 56, 'FAR SIGN    /    HALF TONE', 18, 'end')
    for x, title in [(42, 'Pattern'), (220, 'Frame 40'), (374, 'Frame 41'),
                     (548, 'Pairs changed'), (736, 'Changes over 48 steps'), (1114, 'Overall')]:
        text(x, 117, title, 18)
    for j, mode in enumerate(('screen', 'surface', 'center', 'step', 'vote')):
        values, steps = rows[mode]
        top = 142 + 105*j
        text(42, top+45, mode.capitalize(), 24)
        for n, frame in enumerate(images):
            tiles = {}
            for y in range(10):
                for x in range(18):
                    k = frame[101+x-2*n, 56+y][mode]
                    path = f'M{220+154*n+x*7} {top+y*7}h7v7h-7Z'
                    tiles.setdefault(k, []).append(path)
            for k, parts in tiles.items():
                d = ''.join(parts)
                add(f'<path d="{d}" fill="#{SWATCHES[k].hex()}" shape-rendering="crispEdges"/>')
            for width, ink in ((4, '#131a2e'), (1, '#fff6df')):
                add(f'<rect x="{247+154*n}" y="{top+27}" width="9" height="9" stroke="{ink}" '
                    f'stroke-width="{width}" fill="none"/>')
        text(618, top+45, f'{steps[40][0]//2} / 699', 24, 'middle')
        add(f'<path d="M736 {top}h336M736 {top+70}h336" stroke="#bdc0b5"/>')
        add(f'<rect x="1015" y="{top-3}" width="8" height="76" fill="#ffd759"/>')
        paths = {True: [], False: []}
        for i, (m, n) in enumerate(steps):
            if m:
                paths[i == 40].append(f'M{736+7*i} {top+70}v-{70*m/n:.2f}h5V{top+70}Z')
        for selected, lines in paths.items():
            if lines:
                d = ''.join(lines)
                shade = '#aa3344' if selected else '#27716c'
                add(f'<path d="{d}" fill="{shade}"/>')
        text(1188, top+45, f'{values[0]:.1f}%', 24, 'end')
    add('<rect x="42" y="699" width="16" height="16" fill="#ffd759"/>')
    text(72, 714, 'Step 40 to 41', 19)
    text(1188, 714, 'The marked sample moves two pixels left. Bars span 0 to 100%.', 19, 'end')
    add('</g></svg>')
    return '\n'.join(out)
