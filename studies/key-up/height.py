"""Trace one boot through a variable-height jump. MIT. No simulation stepping error."""

import argparse
from fractions import Fraction as F
from pathlib import Path
from xml.etree import ElementTree

from action import Binding, Button, Policy, Report

HOME = Path(__file__).resolve().parent
KEY = Binding("Numpad7", "7", "Home")
PHYSICAL = Policy("Position")
NAMES = Policy("Either + repeat", "either", use_repeat=True)
WALL = (F(6, 5), F(9, 5), F(6, 5))  # left, right, height in m
SPEED, LIFT, RISE, CUT, FALL = 4, 8, 20, 50, 24


def edges(rule, ms):
    event = Button(KEY, rule)
    output = []
    for time, code, key, action, repeated in [
        (0, "Numpad7", "7", "down", False),
        (ms - 25, "Home", "Home", "down", False),
        (ms, "Home", "Home", "up", False),
        ((ms + 350) // 2, "Numpad7", "7", "down", True),
        (350, "Numpad7", "7", "up", False),
    ]:
        value = event.feed(Report(action, code if rule is PHYSICAL else None, key, repeated))
        if value != "-":
            output.append((time, value))
    assert not event.held and output[0] == (0, 'start') and len(output) == 2 and output[1][1] == 'end'
    return output[1][0]


def parabola(v, a, time):
    return time * (v - a * time / 2)


def path(ms):
    t = F(ms, 1000)
    assert 0 < t < F(LIFT, RISE)
    y, v = parabola(LIFT, RISE, t), LIFT - RISE * t
    apex = t + v / CUT
    peak = y + v * v / (2 * CUT)

    def height(time):
        assert isinstance(time, F)
        if time <= t:
            return parabola(LIFT, RISE, time)
        if time < apex:
            return y + parabola(v, CUT, time - t)
        return peak - FALL * (time - apex)**2 / 2

    return apex, peak, height


def gap(ms):
    # All pieces are concave with continuous speed, so a minimum is at an endpoint.
    _, _, height = path(ms)
    a, b, h = WALL
    return min(height(a / SPEED), height(b / SPEED)) - h


def draw():
    # Screen coordinates use one scale for both directions.
    def point(x, y):
        return f"{102 + 390*float(x):.2f},{797 - 390*float(y):.2f}"

    s = ['''<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="928" viewBox="0 0 1100 928" role="img" aria-labelledby="name desc" lang="en">
  <title id="name">One jump each, two heights</title>
  <desc id="desc">A Home release cuts the jump after 100 milliseconds if either name can release the keypad. The projected boot path falls below a 1.2 metre barrier. Keeping the position code gives a 350 millisecond hold with 30 centimetres to spare at the near edge. Both methods accept one jump.</desc>
  <defs>
    <style>
      text {font-family:Arial,'Liberation Sans',sans-serif;fill:#193c38;font-size:24px}
      .hero {font: bold 55px Georgia,'Times New Roman',serif;letter-spacing:-1.3px}
      .fine {font-size:20px}
      .heavy {font-weight:bold}
      .number {font-weight:bold;fill:#f2f1de}
      .high {fill:#076651}
      .low {fill:#a8351a}
      .measure {font-size:20px;fill:#375d52}
    </style>
    <pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M-1 1l2-2M0 16L16 0M15 17l2-2" fill="none" stroke="#466959" stroke-width="4"/>
    </pattern>
  </defs>
  <path fill="#faf6eb" d="M0 0H1100V928H0Z"/>
  <text x="46" y="76" class="hero">One jump each, two heights</text>
  <text x="48" y="119">Keep keypad 7 down for 350 ms. Release Home at 100 ms.</text>
  <g stroke="#c7d2c3" stroke-width="1.8">''']
    for n in range(5):
        y = 797 - 156*n
        s.append(f'    <path d="M102 {y}H1038"/>')
    s += ['''  </g>
  <path d="M102 173V797H1038" fill="none" stroke="#183d35" stroke-width="2"/>
  <path d="M570 797V329H804V797" fill="#dce0c9" stroke="#355644" stroke-width="3"/>
  <path d="M570 797V329H804V797" fill="url(#hatch)" opacity=".28"/>
  <rect x="570" y="709" width="234" height="88" fill="#315443"/>
  <text x="687" y="744" text-anchor="middle" class="number">Barrier</text>
  <text x="687" y="775" text-anchor="middle" class="number">1.20 m</text>''']
    for i in range(5):
        s.append(f'  <text x="86" y="{804-156*i}" text-anchor="end" class="measure">{i*.4:.1f}</text>')
    for i in range(5):
        x = 102 + 234*i
        s.append(f'  <text x="{x}" y="829" text-anchor="middle" class="measure">{i*.6:.1f}</text>')
    for ms, color in [(350, '#097461'), (100, '#b34322')]:
        t, y, height = path(ms)
        samples = [F(i, 1000) for i in range(601)]
        if ms == 100:
            samples = [a for a in samples if height(a) >= 0]
        p = ' '.join(point(SPEED*a, height(a)) for a in samples[::2])
        dash = '' if ms == 350 else ' stroke-dasharray="16 11"'
        s.append(f'  <polyline fill="none" points="{p}" stroke="{color}" stroke-width="7" stroke-linecap="round"{dash}/>')
        px, py = point(SPEED*t, y).split(',')
        s.append(f'  <circle cx="{px}" cy="{py}" r="9" fill="{color}"/>')
    s.append('''  <g fill="none" stroke-width="2.5">
    <path stroke="#076651" d="M679 161V135H777"/>
    <path stroke="#a8351a" d="M440 396L481 430V467H554"/>
    <path stroke="#315443" d="M570 212H598M587 212V329M575 329H598"/>
  </g>
  <text x="793" y="143" class="high heavy">1.585 m</text>
  <text x="865" y="211" class="high heavy">Position code</text>
  <text x="599" y="279" class="measure">30.0 cm</text>
  <text x="543" y="502" text-anchor="end" class="low heavy">1.060 m</text>
  <text x="543" y="537" text-anchor="end" class="low heavy">Either name</text>
  <text x="543" y="567" text-anchor="end" class="low heavy">+ repeat flag</text>
  <text x="102" y="873" class="heavy">Distance and boot height in metres</text>
  <text x="102" y="902" class="fine">Projected paths without collision response. The dashed path would strike the front face.</text>
</svg>''')
    svg = '\n'.join(s)+'\n'
    ElementTree.fromstring(svg)
    return svg


def check(write=False):
    for ms in [100, 300]:
        assert edges(PHYSICAL, ms) == 350 and edges(NAMES, ms) == ms
    assert path(100)[:2] == (F(22, 100), F(106, 100))
    assert path(350)[:2] == (F(37, 100), F(1585, 1000))
    assert gap(350) == F(3, 10)
    assert gap(100) == F(-7748, 10000)
    assert gap(300) == F(1948, 10000) < gap(350)
    assert path(100)[2](F(3, 10)) == F(9832, 10000)
    offsets = range(25, 349)
    fails = [ms for ms in offsets if gap(edges(NAMES, ms)) < 0]
    assert all(gap(edges(PHYSICAL, ms)) > 0 for ms in offsets)
    assert len(offsets) == 324 and len(fails) == 218
    assert fails == list(range(25, 243)) and gap(242) < 0 < gap(243)
    path_out = HOME / 'arc.svg'
    content = draw()
    if write:
        with path_out.open('x', encoding='utf-8', newline='') as f:
            f.write(content)
    assert path_out.read_text('utf8') == content
    print(len(fails), 'hits in', len(offsets), 'cases. Last hit', max(fails), 'ms. Gap at 300 ms', gap(300))


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--write', action='store_true')
    check(cli.parse_args().write)
