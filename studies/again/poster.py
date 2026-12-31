"""Two shelves of example directories and the count variation at the cutoff."""
from __future__ import annotations
import sys
from xml.etree import ElementTree as ET

import frame
import tally

INK, RAIL, OAK, PAPER, SEA, FAINT = '#182e38', '#768996', '#a75b2d', '#fffaf0', '#096457', '#405964'
WINDOW = 1152


def start(height, title, description):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WINDOW}" height="{height}" '
            f'viewBox="0 0 {WINDOW} {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{title}</title><desc id="desc">{description}</desc>',
            f'<rect width="{WINDOW}" height="{height}" fill="{PAPER}"/>',
            '<g font-family="Arial, Helvetica, sans-serif">',
            f'<text x="38" y="58" font-size="39" font-family="Georgia, Times New Roman, serif" '
            f'font-weight="700" fill="{INK}">{title}</text>']


def text(x, y, s, size=21, color=INK, anchor='start', bold=False):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}"'
            f' font-weight="{700 if bold else 400}">{s}</text>')


def line(x1, y1, x2, y2, color, width=1):
    return (f'<path d="M{x1:.3f} {y1:.3f}L{x2:.3f} {y2:.3f}" '
            f'fill="none" stroke="{color}" stroke-width="{width}"/>')


def finish(parts):
    s = '\n'.join([*parts, '</g></svg>']) + '\n'
    ET.fromstring(s)
    return s


def shelves():
    parts = start(572, 'What did three searches miss?',
                  'One spine per example. In Godot 53 of 66 confirmed leads lay outside all lists. '
                  'In Defold 51 of 67 did. Three quarters of directories were outside the lists.')
    put = parts.append
    put(text(38,95,'Every spine is one project. Can you test another press while a response is still going?',22))
    put('<rect y="122" width="1152" height="376" fill="#16333b"/>')
    pale = '#b7d7d7'
    cream = '#fff3cd'
    rows = frame.load(frame.HERE / 'all.tsv')
    colors = {'Y': '#82e3ba', 'N':'#7795a2', 'U':'#ffb16c'}
    for e, label, base in [('G','Godot',251),('D','Defold',431)]:
        data = [r for r in rows if r['engine'] == e]
        selected = [r for r in data if r['group'] not in tally.REST]
        other = [r for r in data if r['group'] in tally.REST]
        matches = [r for r in other if r['group'] == 'outside']
        quiet = [r for r in other if r['group'] == 'quiet']
        hits = lambda cases: sum(r['final']=='Y' for r in cases)
        put(text(38,base-77,label,30,cream,bold=True))
        put(text(38,base-39,f'{hits(other)} of {hits(data)}',26,colors['Y'],bold=True))
        put(text(38,base-10,'off the lists',20,pale))
        x = 206
        step = 5.9
        for caption, titles in [('Selected',selected),('Some match',matches),('No match',quiet)]:
            width = len(titles)*step
            mid = x+width/2
            put(text(mid,base-81,caption,18,cream,'middle',True))
            for n, project in enumerate(titles):
                result = project['final']
                spine = x+step*(n+0.5)
                high = {'Y': 59, 'U': 42, 'N': 22}[result]
                name = project['id']
                put(f'<g><title>{name} · {result}</title>')
                put(line(spine,base,spine,base-high,colors[result],4.4))
                if result != 'N':
                    put(line(spine,base-high+6,spine,base-high+8,'#203f42',4.4))
                put('</g>')
            put(line(x-2,base+3,x+width+2,base+3,'#c59a72',3))
            put(text(mid,base+34,f'{hits(titles)} / {len(titles)}',21,cream,'middle',True))
            x += width+19
        assert x-19 < 1128
    put(line(38,315,1115,315,'#39616b'))
    for x, label, h, color in [(43,'Two yes votes',31,SEA),(254,'Unresolved',22,OAK),
                               (438,'Two no votes',13,RAIL)]:
        put(line(x,548,x,548-h,color,8))
        put(text(x+17,544,label,20))
    put(text(1116,544,'AI readings in directory order within each group',20,FAINT,'end'))
    return finish(parts)


def lottery():
    parts = start(576,'How much can a tie change the count?',
                  'The marker is the published list. The thick bar holds the fifth through 95th '
                  'percentiles across ties, and the thin line includes every possible tie. '
                  'The average under uniform selection is just over seven for Godot and just under seven for Defold.')
    put = parts.append
    put(text(38,94,'Open 15 projects in each case. Change only how tied names get the final places.',21))
    data = frame.load(frame.HERE / 'ties.tsv')
    for e, name, left in [('G','Godot',40),('D','Defold',610)]:
        def x(n):
            return left+133+18.6*int(n)
        put(text(left,145,name,27,INK,bold=True))
        for i in (0,3,6,9,12,15):
            put(line(x(i),179,x(i),417,'#dcd3bc'))
            put(text(x(i),166,i,17,FAINT,'middle'))
        put(text(left+497,166,'Mean',17,FAINT,'end'))
        for j,(caption,r) in enumerate(zip(['Frequent','Category','Direct','Uniform'],
                                          [p for p in data if p['engine']==e])):
            y = 205+j*62
            col = SEA if j<3 else FAINT
            put(text(left,y+7,caption,20,col,bold=True))
            put(line(x(r['lowest']),y,x(r['highest']),y,col,2))
            for k in ('lowest','highest'):
                put(line(x(r[k]),y-6,x(r[k]),y+6,col,2))
            put(line(x(r['p05']),y,x(r['p95']),y,col,11))
            if r['fixed'] != '-':
                put(f'<circle cx="{x(r["fixed"])}" cy="{y}" r="8.5" fill="#f8954b" '
                    f'stroke="{INK}" stroke-width="2"/>')
            put(text(left+497,y+7,f"{float(r['expected']):.2f}",21,INK,'end',True))
    put(line(574,121,574,428,'#dcd3bc'))
    put(line(37,441,1116,441,'#c3b8a1'))
    put(f'<circle cx="49" cy="478" r="8.5" fill="#f8954b" stroke="{INK}" stroke-width="2"/>')
    put(text(72,485,'First list',20))
    put(line(224,478,284,478,SEA,11))
    put(text(300,485,'5th–95th percentile',20))
    put(line(551,478,611,478,SEA,2))
    for a in (551,611):
        put(line(a,472,a,484,SEA,2))
    put(text(627,485,'All possible counts',20))
    put(text(39,540,'Uniform gives every set of 15 the same chance, regardless of the names.',22,INK,bold=True))
    return finish(parts)


def verify(save=False):
    for name, content in [('shelves',shelves()),('lottery',lottery())]:
        f = frame.HERE/(name+'.svg')
        if save:
            f.write_bytes(content.encode())
        assert content == f.read_text(encoding='utf8')


if __name__ == '__main__':
    verify('--write' in sys.argv)
