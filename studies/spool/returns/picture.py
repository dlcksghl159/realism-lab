#!/usr/bin/env python3
"""Show movement outside the ring and the share that came back."""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent


def svg():
    with (HERE / 'counts.csv').open(encoding='utf-8', newline='') as f:
        rows = [r for r in csv.DictReader(f) if r['pitch'] == '0.5'
                and r['group'] in ('ABA', 'ABC')]
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 538" role="img" aria-labelledby="title desc">',
        '<title id="title">Outside, then home</title>',
        '<desc id="desc">At half a key pitch, 25 of 38 ABA paths went out and came back in the first collection. '
        'In the second, 36 of 46 did. The ABC comparison returned far less often.</desc>',
        '<rect width="960" height="538" fill="#152f32" rx="16"/>',
        '<g fill="#fef0d7" font-family="Segoe UI,Arial,sans-serif">',
    ]

    def say(x, y, text, size=18, color='#fef0d7', weight='400', align='start'):
        parts.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" '
                     f'text-anchor="{align}" font-weight="{weight}">{text}</text>')

    def rule(y):
        parts.append(f'<path d="M40 {y}H920" fill="none" stroke="#44605e"/>')

    peach, mint, dim = '#ffa479', '#98dbc8', '#c0d6cd'
    say(40, 54, 'Outside, then home', 32, weight='700')
    say(40, 87, 'The prompt names three letters. The ring measures travel from the first touch.', 19, dim)
    rule(112)
    say(40, 149, 'PROMPT', 15, dim, '700')
    say(215, 149, 'SHARE OF PATHS AT HALF A KEY PITCH', 15, dim, '700')
    say(920, 149, 'RETURNED / VALID', 15, dim, '700', 'end')
    for i, r in enumerate(rows):
        y = 201 + 57*i + 38*(i//2)
        valid = int(r['valid'])
        p = int(r['returned'])
        last = int(r['last'])
        say(40, y+6, ('1   ' if i < 2 else '2   ') + r['group'], 21, weight='600')
        say(920, y+6, f'{p:,} / {valid:,}', 21, peach, '600', 'end')
        for dx, dw, color in [(0, valid, '#516867'), (p, last, mint), (0, p, peach)]:
            x = 215 + 530*dx/valid
            parts.append(f'<rect x="{x:.4f}" y="{y-13}" width="{530*dw/valid:.4f}" height="26" fill="{color}"/>')
        say(201, y+6, f"{float(r['returned_pct']):.1f}%", 17, peach, '600', 'end')
        if i == 1:
            rule(y+47)
    rule(451)
    for x, color, title in [(40, peach, 'Went out and returned'),
                            (375, mint, 'Finished outside'),
                            (663, '#698481', 'Never went outside')]:
        parts.append(f'<rect x="{x}" y="478" width="18" height="18" fill="{color}"/>')
        say(x+28, 493, title)
    parts.append('</g></svg>')
    return '\n'.join(parts) + '\n'


if __name__ == '__main__':
    (HERE / 'home.svg').write_bytes(svg().encode('utf-8'))
