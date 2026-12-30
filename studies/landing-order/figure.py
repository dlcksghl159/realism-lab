"""Original isometric harbour and three pixel-center reconstructions, in plain SVG."""
from itertools import groupby
from xml.sax.saxutils import escape

from courier import COLORS, INK, SHOE
from order import DECK, PICTURE, RAIL, covers, hull, project, sight

DEEP = '#122c40'
PAPER = '#fbf3df'
STONE = ('#efba79', '#ab6150', '#774555')
COPPER = ('#ffde85', '#e4833f', '#b34e32')
JADE = ('#8eedc7', '#218d83', '#12576a')
DARK = ('#3a6670', '#214458', '#172e48')
PAVERS = ['#ffd894', '#edb475', '#f8c783', '#f9ce87', '#f5c482']
PIVOT = project(*PICTURE, 192)


def p(s, v, z):
    return project(128 * s, 128 * v, 128 * z)


def pixel_runs(rows, size, ox, oy):
    """Paint adjacent pixels sharing a color as one path, without a bitmap asset."""
    by_color = {}
    for y, row in enumerate(rows):
        x = 0
        for color, group in groupby(row):
            n = sum(1 for _ in group)
            if color:
                by_color.setdefault(color, []).append(
                    f'M{ox + x*size:g},{oy + y*size:g}h{n*size:g}v{size:g}h{-n*size:g}Z')
            x += n
    return ''.join(f'<path fill="{c}" d="{"".join(paths)}"/>' for c, paths in by_color.items())


def inset(which):
    """The 42 by 48 detail omits decoration. Count the final sprite visibility too."""
    deck, *bar = [hull(box) for box in [DECK, *RAIL]]
    sprite = {(x, y): COLORS[c] for x, y, c in INK}
    rows, lost, exposed, hidden = [], 0, 0, 0
    for y in range(-5, 43):
        row = []
        for x in range(-9, 33):
            u, v = x - 11.5, y - 39.5
            point = PIVOT[0] + u, PIVOT[1] + v
            floor = covers(deck, point)
            rail = any(covers(poly, point) for poly in bar)
            s, a = PICTURE[0] + 2*u - 4*v, PICTURE[1] + 2*u + 4*v
            surface = '#efba79' if 384 <= s <= 704 and -128 <= a <= 128 else '#ab6150'
            green = JADE[0] if 384 <= s-176 <= 704 and 112 <= a+176 <= 128 else JADE[2]
            ink = sprite.get((x, y))
            paint = [not (floor or rail), True, not rail][which]
            row.append(ink if paint and ink else green if rail else surface if floor else '#345767')
            if ink:
                show = sight(*PICTURE, x, y, [DECK, *RAIL])
                lost += show and not paint and y >= SHOE
                hidden += show and not paint
                exposed += paint and not show
        rows.append(row)
    return rows, (lost, hidden, exposed)


def picture():
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="800"'
           ' viewBox="0 0 1320 800" role="img" aria-labelledby="title desc">',
           '<title id="title">Who covers the boots?</title>',
           '<desc id="desc">An orange courier stands on a sandstone landing over dark water.'
           ' Three enlargements show a deck hiding both boots, a courier painted over a handrail,'
           ' and the courier correctly placed between the stone and the rail.</desc>',
           '<rect width="1320" height="800" fill="#102e42"/>',
           '<g font-family="Arial, sans-serif">']

    def text(x, y, label, size, color, weight=400):
        out.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}"'
                   f' font-weight="{weight}">{escape(label)}</text>')

    def polygon(points, ink):
        data = ' '.join(f'{x:g},{y:g}' for x, y in points)
        out.append(f'<polygon points="{data}" fill="{ink}"/>')

    def line(points, ink, width=.7):
        data = ' '.join(f'{x:g},{y:g}' for x, y in points)
        out.append(f'<polyline points="{data}" fill="none" stroke="{ink}"'
                   f' stroke-linejoin="round" stroke-width="{width}"/>')

    def oval(x, y, rx, ry, ink):
        out.append(f'<ellipse cx="{x:g}" cy="{y:g}" rx="{rx:g}" ry="{ry:g}" fill="{ink}"/>')

    def top(a, b, c, d, z, color):
        polygon([p(a, c, z), p(b, c, z), p(b, d, z), p(a, d, z)], color)

    def box(a, b, c, d, base, z, palette):
        lid, left, right = palette
        polygon([p(a, c, base), p(a, c, z), p(a, d, z), p(a, d, base)], left)
        polygon([p(a, d, base), p(a, d, z), p(b, d, z), p(b, d, base)], right)
        top(a, b, c, d, z, lid)

    def stone(a, b, c, d, z, count, rows):
        box(a, b, c, d, -.6, z, STONE)
        box(a, b, c, d, z-.11, z, ('#b57350', '#de8955', '#a95847'))
        w, h = (b-a)/count, (d-c)/rows
        for i in range(count):
            for j in range(rows):
                x, y = a + i*w, c + j*h
                top(x+.009, x+w-.009, y+.009, y+h-.009, z, PAVERS[(i*3+j*4+i*j) % 5])
        line([p(a, c, z), p(a, d, z), p(b, d, z)], '#ffebae', .8)

    def beacon(s, a, z):
        # Brass and green glass lantern with a folded roof.
        for width, rise, palette in [(.18, .11, DARK), (.14, .10, COPPER), (.09, .43, DARK),
                                     (.14, .08, COPPER), (.22, .09, JADE),
                                     (.17, .39, ('#fff3ad', '#fff8bc', '#ffb852')),
                                     (.22, .06, COPPER), (.26, .06, DARK)]:
            box(s-width, s+width, a-width, a+width, z, z+rise, palette)
            z += rise
        for dx, dy in [(-.165, .165), (.165, .165), (-.165, -.165)]:
            line([p(s+dx, a+dy, z-.51), p(s+dx, a+dy, z-.12)], '#534357', 1.3)
        peak = p(s, a, z+.31)
        polygon([p(s-.26, a-.26, z), peak, p(s-.26, a+.26, z)], JADE[1])
        polygon([p(s+.26, a+.26, z), peak, p(s-.26, a+.26, z)], JADE[2])
        oval(*peak, 1.5, 1.8, '#ffd664')

    def leaves(x, y):
        for i, (dx, dy) in enumerate([(-7,-2), (-5,-7), (-1,-10), (3,-9), (7,-4), (5,0)]):
            polygon([(x-2, y+1), (x+dx*.45-2, y+dy*.53), (x+dx, y+dy),
                     (x+dx*.45+2, y+dy*.53), (x+2, y+1)], ['#199279', '#62c28e', '#9bd778'][i%3])
        oval(x-1, y-4, 1.4, 1.4, '#ff8052')
        oval(x+2, y-2, 1, 1, '#ffe588')

    def koi(x, y, scale, sign):
        out.append(f'<g transform="translate({x} {y}) scale({scale*sign} {scale})">')
        line([(-19, 4), (-12, 7), (0, 7), (12, 2)], '#2b6470', .6)
        line([(0, -7), (8, -8), (15, -5), (17, -2)], '#3e7e84', .6)
        polygon([(-8,1), (-16,-1), (-13,3), (-15,6), (-7,4)], '#ffa552')
        polygon([(-8,3), (-4,-2), (0,-4), (7,-5.5), (11,-3), (9,0),
                 (4,2), (-1,3), (-7,4)], '#ff8250')
        polygon([(3,-4.5), (6,-5.3), (4,-2), (5,1.6), (2,2.5), (1,-1)], '#ffe0ae')
        polygon([(-6,.5), (-4,-2), (-3,1), (-1,3), (-4,3.5)], '#ffe0ae')
        polygon([(1,1), (5,1), (0,5)], '#e55e3d')
        oval(8,-3,.8,.65,DEEP)
        out.append('</g>')

    text(38, 67, 'Who covers the boots?', 46, PAPER, 700)
    text(40, 107, 'A courier reaches the top of six steps.', 22, '#a7d7d0')
    out.append('<g transform="translate(268 555) scale(2.35)">')
    # Quiet ripples, projected shadows and reflected lamps.
    for j in range(54):
        x, y = (j*79 % 314) - 100, (j*37 % 254) - 169
        line([(x, y), (x+5, y-2.5), (x+9, y-.5), (x+15, y-3.5)], '#1b485b', .75)
    koi(-48, -125, 1.25, 1)
    koi(-19, -111, .86, -1)
    for x, y in [(-48, 33), (190, -43)]:
        for j in range(13):
            xx = x + ((j*7) % 11) - 5
            w = 8 - j*.48
            line([(xx-w, y+3*j), (xx+w, y+3*j)], ['#327175', '#498480', '#c69557'][j%3], .95)
    for a, b, c, d in [(-2, 0, -1.25, 1.25), (0, 5.5, -1, 1)]:
        top(a-.13, b+.17, c-.16, d+.30, -.56, '#0c2437')
        line([p(a, c, -.57), p(a,d,-.57), p(b,d,-.57)], '#438383', .9)
    stone(3, 5.5, -1, 1, 1.5, 5, 4)
    # The two forward walls have staggered courses.
    for i in range(5):
        z = 1.38 - .36*i
        line([p(3,-1,z), p(3,1,z), p(5.5,1,z)], '#603c50', .5)
        for k in range(4):
            s = 3.14 + k*.61 + .24*(i%2)
            line([p(s,1,z), p(s,1,z-.36)], '#623e52', .5)
    for s in (3.5, 4.25, 5):
        box(s-.19, s+.19, 1, 1.035, .01, .85, DARK)
        panes = COPPER if s != 4.25 else ('#fff39c', '#ffcb71', '#ffb74a')
        box(s-.13, s+.13, 1.035, 1.05, .13, .75, panes)
        line([p(s,1.05,.13), p(s,1.05,.75)], '#643646', .8)
        line([p(s-.14,1.05,.4), p(s+.14,1.05,.4)], '#643646', .8)
    for i in reversed(range(6)):
        s = i*.5
        h = (i+1)*.25
        stone(s, s+.5, -1, 1, h, 1, 4)
        line([p(s,1,-.55), p(s,1,h-.12)], '#653748', .55)
        top(s+.06, s+.14, -.78, .78, h, '#ffebaa')
        top(s+.15, s+.38, -.14, .14, h, '#bb634b')
        top(s+.15, s+.38, -.065, .065, h, '#ffffcd')
    stone(-2, 0, -1.25, 1.25, 0, 4, 5)
    for s, v in [(-1.62,-.95), (-1.32,-.96)]:
        box(s-.16, s+.16, v-.16, v+.16, 0, .34, DARK)
        leaves(*p(s,v,.34))
    beacon(-.38, -.91, 0)
    for s, v in [(-1.65,.96), (-.4,.96)]:
        box(s-.105,s+.105,v-.105,v+.105,0,.31,DARK)
        box(s-.12,s+.12,v-.12,v+.12,.31,.37,COPPER)
    for s in (-1.25,-.75):
        line([p(s-.15,-.21,.03), p(s+.09,0,.03), p(s-.15,.21,.03)], '#a75140', 1.8)
    # The single sprite goes between its supporting deck and the near rail.
    x, y = PIVOT
    oval(x-1,y,13,4,'#b86b48')
    hero = [[None]*24 for _ in range(40)]
    for col, row, ink in INK:
        hero[row][col] = COLORS[ink]
    out.append(pixel_runs(hero, 1, x-12, y-40))
    for bounds in RAIL[1:]:
        box(*(k/128 for k in bounds), DARK)
    box(*(k/128 for k in RAIL[0]), JADE)
    for s in (3.065, 5.435):
        box(s-.067,s+.065,.875,1,2.73,2.875,COPPER)
    beacon(5.43,.94,2.875)
    leaves(*p(3.25,1.04,-.2))
    leaves(*p(2.91,1,-.36))
    for a,b in [(-18,73),(117,17),(154,-2)]:
        for dx,dy,r in [(0,0,5),(7,2,3),(2,4,2)]:
            oval(a+dx,b+dy,r,r/2,'#26957c')
        oval(a+1,b-1,2,1.5,'#ffa453')
    out.append('</g>')
    text(43, 765, '64 × 32 tile    /    24 × 40 courier    /    1 fixed pose', 19, '#98cfca')
    out.append('<rect x="800" width="520" height="800" fill="#fbf3df"/>')
    text(839, 66, 'Three draw orders', 32, DEEP, 700)
    text(840, 101, 'Same pixels, enlarged without decoration.', 20, '#4f5c60')
    labels = [('Floor and rail last', '54 shoe pixels lost', 'The landing hides', 'both boots.'),
              ('Courier last', '109 pixels exposed', 'The coat breaks', 'the rail.'),
              ('Rail last', '0 wrong pixels', 'Stone, then courier,', 'then the near rail.')]
    for i, (name, count, a, b) in enumerate(labels):
        y = 138 + i*216
        crop, scores = inset(i)
        assert scores == [(54, 370, 0), (0, 0, 109), (0, 0, 0)][i]
        out.append(pixel_runs(crop, 4, 840, y))
        text(1035, y+45, name, 24, DEEP, 700)
        text(1035, y+84, count, 21, '#006755' if i == 2 else '#a73a22', 700)
        text(1035, y+130, a, 20, '#4f5c60')
        text(1035, y+157, b, 20, '#4f5c60')
    return '\n'.join([*out, '</g>', '</svg>', ''])
