"""Build the timeline directly from the checked 60 Hz samples."""
from itertools import groupby
from xml.sax.saxutils import escape

INK, MUTED, GRID = '#163531', '#475e5a', '#cfdbd4'


def timeline(signals):
    left, right = 280, 1120  # One horizontal SVG unit per 60 Hz tick.
    rows = [('retry', 'Restore now', '#ad4125'),
            ('full', 'Wait for 4 m', '#385689'),
            ('ease2', 'Close at 2 m/s', '#006d5d')]
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 790" width="1160" height="790"'
        ' role="img" aria-labelledby="title desc">',
        '<title id="title">One roof, three camera returns</title>',
        '<desc id="desc">Arm length in metres over 14 seconds. The player reverses at 7 seconds.'
        ' At tick 544 the first camera jumps from 4 m to 20 cm. The second keeps its distance.'
        ' The third moves in gradually. Horizontal bars mark the time spent at 10 cm near.</desc>',
        '<rect width="1160" height="790" fill="#fbfaf5"/>',
        '<g font-family="Arial, sans-serif" fill="' + INK + '">',
    ]

    def text(x, y, s, size=18, color=MUTED, align='start', weight=400):
        out.append(f'<text x="{x}" y="{y}" text-anchor="{align}" font-weight="{weight}"'
                   f' font-size="{size}" fill="{color}">{escape(s)}</text>')

    def line(x, y, xx, yy, color=GRID, width=1, dash=''):
        pattern = f' stroke-dasharray="{dash}"' if dash else ''
        out.append(f'<path d="M{x},{y} L{xx},{yy}" fill="none" stroke="{color}"'
                   f' stroke-width="{width}"{pattern}/>')

    def rect(x, y, w, h, color):
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>')

    text(40, 58, 'One roof, three camera returns', 39, INK, weight=700)
    text(1120, 56, '1 m/s    /    60 Hz', 21, INK, 'end', 700)
    text(41, 94, 'Lines show arm length. Bars mark time with the near plane at 10 cm instead of 20 cm.', 21)
    line(40, 116, right, 116)
    turn = left + 7 * 60
    tick = left + 544
    text(turn - 13, 148, 'Player reverses', 18, MUTED, 'end', 700)
    text(tick + 13, 148, '20 cm fits again', 18, MUTED, weight=700)
    for row, (rule, label, color) in enumerate(rows):
        samples = signals['roof', rule]
        assert len(samples) == 841
        step = max(a.arm - b.arm for a, b in zip(samples, samples[1:]))
        short = sum(s.near == .1 for s in samples[:-1]) / 60
        top = 176 + row * 185
        bar = top + 133
        bottom = top + 116

        def ordinate(k):
            return round(bottom - 29 * samples[k].arm, 2)

        text(40, top + 18, label, 24, color, weight=700)
        text(41, top + 57, 'Peak inward step', 17)
        text(40, top + 88, f'{step:.3f} m', 28, INK, weight=700)
        text(41, bar + 12, f'{short:.2f} s at 10 cm', 18, color, weight=700)
        rect(left, bar, 840, 11, '#e2e8e1')
        for near, group in groupby(range(840), key=lambda i: samples[i].near):
            ids = list(group)
            if near == .1:
                rect(left + ids[0], bar, len(ids), 11, color)
        for m in (0, 2, 4):
            y = bottom - m * 29
            text(left - 16, y + 6, f'{m} m', 16, MUTED, 'end')
            line(left, y, right, y)
        for x in (turn, tick):
            line(x, top - 16, x, bar + 15, '#8e9c94', 1.4, '4 5')

        # Omit internal points of straight runs only. No smoothing across changes.
        points = []
        for i, s in enumerate(samples):
            if 0 < i < 840 and abs(2 * s.arm - samples[i - 1].arm - samples[i + 1].arm) < 1e-11:
                continue
            points.append(f'{left + i},{ordinate(i)}')
        out.append(f'<polyline points="{" ".join(points)}" fill="none" stroke="{color}"'
                   ' stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>')
        out.append(f'<circle cx="{tick}" cy="{ordinate(544)}" r="6" fill="{color}"'
                   ' stroke="#fbfaf5" stroke-width="2"/>')
    for t in range(0, 15, 2):
        x = left + t * 60
        text(x, 729, str(t), 18, MUTED, 'middle')
    text((left + right) // 2, 766, 'Elapsed seconds', 19, INK, 'middle', 700)
    out.extend(['</g>', '</svg>'])
    return '\n'.join(out) + '\n'
