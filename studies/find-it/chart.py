"""Draw the wider list for the 18 external cases. The names below are our short summaries."""

import argparse
from collections import Counter
from html import escape
from xml.etree import ElementTree

from check import HERE, rows

LABELS = [
    ('EN', 'A tap fails to start a jump', 'A camera sees through a wall'),
    ('KO', 'The stick misses a blank area', 'A faster enemy starts to shake'),
    ('ZH-HANS', 'One finger cancels the other', 'Tiles flicker as the camera moves'),
    ('JA', 'A tap fires outside the button', 'A wall makes the screen shake'),
    ('FR', 'Repeated jumps in midair', 'Old poses pile up over the map'),
    ('PT-BR', 'Two buttons, one response', 'An idle pose drifts out of place'),
    ('ZH-HANT', 'The camera turns one way', 'The sprite runs backward'),
    ('DE', 'One flick skips a menu item', 'A shadow vanishes indoors'),
    ('ES', 'The game cannot find the pad', 'The jump leaves its collider behind'),
]


def draw():
    results = [r for r in rows('by-case') if r['method'] == 'wide' and r['sample'] == 'external']
    assert len(results) == len(LABELS) * 2 == 18
    symbols = {'DD': 'direct', 'PP': 'partial', 'OO': 'wrong'}
    first = Counter(symbols.get(r['rank1'], 'split') for r in results)
    assert first == {'direct': 3, 'partial': 4, 'wrong': 8, 'split': 3}
    assert all('DD' not in [r['rank2'], r['rank3']] or r['rank1'] == 'DD' for r in results)
    image = ['''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1180" viewBox="0 0 1080 1180" role="img" aria-labelledby="title desc" lang="en">
  <title id="title">Which suggestions offered a direct test?</title>
  <desc id="desc">Both AI readers considered the first suggestion direct in three of eighteen external cases, partial in four, and off target in eight. They disagreed on the other three. Looking at the next two suggestions added no new cases with a jointly direct result.</desc>
  <defs>
    <style>
      text { font-family:Arial, Helvetica, 'Liberation Sans', sans-serif; fill:#1a3c38; font-variant-numeric:tabular-nums }
      .title {font: bold 53px Georgia, 'Times New Roman', 'Liberation Serif', serif;letter-spacing:-1px}
      .head {font-size:20px;letter-spacing:2px;font-weight:bold}
      .sub {font-size:24px}
      .key {font-size:21px;font-weight:bold}
      .id {font-size:20px;fill:#46675f}
      .item {font-size:23px}
      .lang {font-size:18px;letter-spacing:.8px;font-weight:bold}
      .caption {font-size:20px}
      .bottom {font-size:22px;font-weight:bold}
    </style>
    <g id="direct"><circle r="15" fill="#176953"/><path d="M-8 0l5 5 11-11" fill="none" stroke="#ffffee" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g id="partial"><circle r="13" fill="#fff9e9" stroke="#85551f" stroke-width="2.5"/><path d="M0 -13a13 13 0 1 0 0 26Z" fill="#cf851d"/></g>
    <g id="wrong"><path d="M-9 -9L9 9M9 -9L-9 9" fill="none" stroke="#b3442d" stroke-width="5" stroke-linecap="round"/></g>
    <g id="split"><path d="M0 -15L15 0 0 15 -15 0Z" fill="#fff9e9" stroke="#505b7a" stroke-width="2.5"/><path d="M-7 -7L7 7" stroke="#505b7a" stroke-width="3"/></g>
  </defs>
  <rect width="1080" height="1180" fill="#fcf8ed"/>
  <text x="43" y="54" class="head">FROM A SYMPTOM TO A TEST</text>
  <path stroke="#658d82" stroke-width="1.5" d="M414 47H799"/>
  <text x="1037" y="54" text-anchor="end" class="head">WIDER SEARCH</text>
  <text x="41" y="124" class="title">Would a second suggestion help?</text>
  <text x="43" y="167" class="sub">Two readers rated each test without seeing its rank. Each row starts with a</text>
  <text x="43" y="200" class="sub">short search based on a game creator’s or player’s report.</text>
  <g class="key">
    <use href="#direct" x="58" y="252"/><text x="86" y="260">Direct</text>
    <use href="#partial" x="238" y="252"/><text x="266" y="260">Partial</text>
    <use href="#wrong" x="433" y="252"/><text x="461" y="260">Off target</text>
    <use href="#split" x="672" y="252"/><text x="700" y="260">Readers disagree</text>
  </g>
  <path d="M42 290H1038M42 347H1038" stroke="#22483e" stroke-width="2"/>
  <text x="43" y="326" class="key">Edition</text>
  <text x="172" y="326" class="key">Case</text>
  <text x="270" y="326" class="key">Reported symptom</text>
  <g class="key" text-anchor="middle">
    <text x="763" y="326">First</text><text x="877" y="326">Second</text><text x="990" y="326">Third</text>
  </g>''']
    for i, (label, left, right) in enumerate(LABELS):
        y = 348 + i*80
        if i % 2 == 0:
            image.append(f'  <rect x="42" y="{y}" width="996" height="80" fill="#ecefe2"/>')
        image.append(f'  <text x="44" y="{y+46}" class="lang">{label}</text>')
        for j, title in enumerate((left, right)):
            r = results[2*i+j]
            assert int(r['question'][1:]) == i*4+j+1
            cy = y + 20 + j*39
            image.append(f'  <text x="172" y="{cy+8}" class="id">{r["question"]}</text>')
            image.append(f'  <text x="270" y="{cy+8}" class="item">{escape(title)}</text>')
            for x, rank in zip([763, 877, 990], ['rank1', 'rank2', 'rank3']):
                vote = r[rank]
                assert len(vote) == 2 and set(vote) <= set('PDO')
                image.append(f'  <use href="#{symbols.get(vote, "split")}" x="{x}" y="{cy}"/>')
    image.append('''  <path d="M42 1069H1038" stroke="#22483e" stroke-width="2"/>
  <text x="43" y="1114" class="bottom">A direct test appeared first for 3 of 18 requests. Two more slots added no new cases.</text>
  <text x="43" y="1153" class="caption">AI review of one collection. The study did not measure whether a player’s problem was fixed.</text>
</svg>''')
    content = '\n'.join(image)+'\n'
    ElementTree.fromstring(content)
    return content


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--write', action='store_true')
    path = HERE / 'suggestions.svg'
    content = draw()
    if cli.parse_args().write:
        with path.open('x', encoding='utf8', newline='') as f:
            f.write(content)
    assert path.read_text('utf8') == content
    print('Verified the 54 chart marks.')
