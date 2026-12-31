"""A magnified ruler. Both rows in a pair use the same drawing scale."""
from pathlib import Path
from xml.etree import ElementTree

# The lab's own maple and silk illustration, reused from the landing figure.
ART = (Path(__file__).resolve().parents[1] / 'settle' / 'pause.svg').read_text(encoding='utf8')
DEFS = '<defs>' + ART.split('<defs>')[1].split('</defs>')[0] + '</defs>'


def drawing(rows):
    def at(life, path):
        found = [r for r in rows if r['room'] == 'overhead' and r['knots'] == 'all' and
                 r['hz'] == '60' and r['model'] == 'linear' and r['ms'] == str(life)
                 and r['path'] == path]
        assert len(found) == 1
        return found[0]

    ink, green, brick, gray = '#132f2c', '#096557', '#a03924', '#495e5b'
    paper = '#fffaf0'
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
             'width="1056" height="550" viewBox="0 0 1056 550" role="img" aria-labelledby="title desc">',
             '<title id="title">Two drops, a quarter millimetre apart</title>',
             '<desc id="desc">At a five millisecond half-life the lagged foot misses both drops. '
             'At ten it accepts both. The rim belongs to the stand. A point beyond it does not.</desc>',
             DEFS, f'<rect width="1056" height="550" fill="{paper}"/>',
             f'<g font-family="Arial, Helvetica, sans-serif" fill="{ink}">']
    add = parts.append

    def text(x, y, s, size=21, color=ink, anchor='start', weight=400, face=None):
        family = f' font-family="{face}"' if face else ''
        add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}"'
            f' fill="{color}" text-anchor="{anchor}"{family}>{s}</text>')

    def line(x0, y0, x1, y1, color, width=1):
        add(f'<path d="M{x0:.2f} {y0}L{x1:.2f} {y1}" stroke="{color}" stroke-width="{width}"/>')

    def pos(x):
        return 231 + 97 * (x-44)

    add('<path d="M0 100H50Q82 99 101 85Q111 77 119 92T153 100H1024" '
        'stroke="#398272" stroke-width="2" fill="none"/>')
    add('<use xlink:href="#spool" transform="translate(65 95) rotate(-9)"/>')
    text(126, 50, 'Two drops, a quarter millimetre apart', 36, ink, weight=700,
         face='Georgia, Times New Roman, serif')
    text(126, 80, 'Sweep past the rim. Turn back. Release on the rim or just outside it.', 20, gray)
    text(1025, 48, 'SPOOL   /   02', 16, green, 'end', 700)
    text(32, 143, 'Half-life', 19, gray, weight=700)
    text(803, 143, 'mm', 19, gray, 'end', 700)
    text(843, 143, 'Drop decision', 19, gray, weight=700)

    edge = pos(48)
    add(f'<rect x="184" y="159" width="{edge-184}" height="276" fill="#dfefe4"/>')
    add(f'<rect x="{edge}" y="159" width="{727-edge}" height="276" fill="#f9e3d3"/>')
    for n in range(44, 50):
        x = pos(n)
        line(x, 159, x, 435, '#30634e' if n == 48 else '#b8cec0', 2 if n == 48 else 1)
        text(x, 142, '48 rim' if n == 48 else str(n), 19, green if n == 48 else gray, 'middle', 700)
        for step in range(1, 4):
            p = x + 97 * step / 4
            if p < 727:
                line(p, 159, p, 166, '#6b8178')
    line(29, 297, 1025, 297, '#b8b795')
    for life, y in [(5, 204), (10, 343)]:
        text(32, y+32, f'{life} ms', 24, ink, weight=700)
        text(174, y+6, 'Rim', 16, gray, 'end')
        text(174, y+56, 'Past', 16, gray, 'end')
        for path, yy in [('edge', y), ('wide', y+50)]:
            r = at(life, path)
            x0, x1 = pos(float(r['want'])), pos(float(r['at']))
            success = r['follow'] == '1'
            changed = r['changed'] == '1'
            color = green if success else brick
            line(184, yy, 727, yy, '#a8b7a7')
            line(x0, yy, x1, yy, color, 4)
            add(f'<circle cx="{x1:.2f}" cy="{yy}" r="8.5" fill="{color}"/>')
            add(f'<path d="M{x0} {yy-9}l9 9 -9 9 -9 -9Z" fill="{paper}" stroke="{ink}" stroke-width="2.5"/>')
            text(804, yy+7, f"{float(r['at']):.2f}", 21, color, 'end', 700)
            verdict = ('Miss' if not success else 'Hit') + ('  /  changed' if changed else '  /  same')
            text(843, yy+7, verdict, 20, ink, weight=700 if changed else 400)

    add(f'<path d="M42 456l9 9 -9 9 -9 -9Z" fill="{paper}" stroke="{ink}" stroke-width="2.5"/>')
    text(69, 472, 'Release at 48 or 48.25 mm', 20)
    add(f'<circle cx="403" cy="465" r="8" fill="{green}"/>')
    text(426, 472, 'Foot after easing', 20)
    text(1026, 472, 'Right edge, enlarged', 19, gray, 'end')
    text(32, 519, 'Both take the same turn at 51 mm. Only the first drop should land.', 23, ink, weight=700)
    add('</g></svg>')
    svg = '\n'.join(parts) + '\n'
    ElementTree.fromstring(svg)
    return svg
