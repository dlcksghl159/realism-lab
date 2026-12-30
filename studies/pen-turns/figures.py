"""Original vector figures, built from the same geometry and audited tables."""

import csv
import json
from html import escape
from math import cos, sin, sqrt, tau
from pathlib import Path

from measure import HEADERS, KNOT, bend, corner
from ink import ImageOval
from strokes import A, B, SCALE, Stroke

HERE = Path(__file__).resolve().parent
PAPER = "#F4F1E6"
WHITE = "#FFFDF7"
INK = "#123940"
MUTED = "#496368"
FINE = "#CDD7D0"
RULE = "#B3C6BC"
SLATE = "#55757A"
SEA = "#007568"
SEA_DARK = "#07554F"
OLD = "#B9432C"
GOLD = "#ECAC39"


def tables():
    result = {}
    for name in HEADERS:
        with (HERE / (name + ".tsv")).open(encoding="ascii", newline="") as stream:
            result[name] = list(csv.DictReader(stream, delimiter="\t"))
    return result


def row(data, file, **filters):
    [entry] = [r for r in data[file] if all(r[k] == str(v) for k, v in filters.items())]
    return entry


def num(x):
    return f"{x:.2f}" if abs(x) >= 0.005 else "0"


def xy(point):
    return f"{num(point.real)},{num(point.imag)}"


def path(points):
    return "M" + " ".join(xy(p) for p in points)


class Sheet:
    def __init__(self, title, desc, height):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="{height}" '
            f'viewBox="0 0 1200 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(desc)}</desc>',
        ]
        self.rect(0, 0, 1200, height, PAPER)

    def raw(self, text):
        self.parts.append(text)

    def rect(self, x, y, w, h, color, r=0):
        self.raw(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{color}"/>')

    def text(self, x, y, words, size=20, color=INK, weight=400, align="start", extra=""):
        self.raw(
            f'<text x="{num(x)}" y="{num(y)}" text-anchor="{align}" '
            f'font-family="Arial, Helvetica, sans-serif" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}"{extra}>{escape(str(words))}</text>'
        )

    def dot(self, p, r, fill, stroke="none", width=0):
        self.raw(
            f'<circle cx="{num(p.real)}" cy="{num(p.imag)}" r="{r}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'
        )

    def line(self, points, stroke=INK, width=2, fill="none", closed=False, dash="", extra=""):
        d = path(points) + ("Z" if closed else "")
        pattern = f' stroke-dasharray="{dash}"' if dash else ""
        self.raw(
            f'<path d="{d}" stroke="{stroke}" stroke-width="{width}" '
            f'stroke-linecap="round" stroke-linejoin="round" fill="{fill}"{pattern}{extra}/>'
        )

    def heading(self, i, label, title):
        self.line([45 + 43j, 79 + 43j], GOLD, 6)
        self.text(94, 50, f"0{i}   /   {label}", 18, SEA_DARK, 700)
        self.text(43, 105, title, 43, INK, 700)

    def render(self):
        return "\n".join(self.parts + ["</svg>"]) + "\n"


def plus(sheet, p, delta, color, width):
    sheet.line([p - delta, p + delta], color, width)
    sheet.line([p - delta * 1j, p + delta * 1j], color, width)


def pencil(sheet, p, index, color):
    sheet.raw(f'<g id="pen{index}" transform="translate({xy(p)})">')
    sheet.dot(0j, 11, WHITE, color, 3)
    sheet.dot(0j, 5, color)
    sheet.raw('<g transform="rotate(34)">')
    sheet.line([0j, -10 - 21j, -10 - 88j, 10 - 88j, 10 - 21j], INK, 2, INK, True)
    sheet.line([0j, -10 - 21j, 10 - 21j], INK, 2, "#E6B675", True)
    sheet.line([0j, -3 - 7j, 3 - 7j], INK, 1, INK, True)
    sheet.rect(-9, -76, 18, 54, color)
    sheet.rect(-7, -76, 3, 54, "#72CABA" if index == 0 else "#F8A378")
    sheet.rect(-9, -83, 18, 7, GOLD)
    sheet.rect(-9, -32, 18, 4, GOLD)
    sheet.raw("</g></g>")


def board(sheet, origin, job):
    def place(x, y):
        return origin + complex(job.c * x, -y) * SCALE / (1 + job.h * x)

    corners = [(-0.74, 0.23), (0.74, 0.23), (0.74, -0.23), (-0.74, -0.23)]
    edge = [place(x, y) for x, y in corners]
    sheet.line([p + 5 + 12j for p in edge], "none", 0, "#CDD7CC", True)
    sheet.line([p + 7j for p in edge], INK, 2, INK, True)
    sheet.line(edge, INK, 3, "#FFF9E6", True)
    for i in range(-7, 8):
        sheet.line([place(i / 10, v) for v in (-0.22, 0.22)], "#E2DFCA", 1.2)
    for j in range(-4, 5):
        sheet.line([place(v, j / 20) for v in (-0.724, 0.724)], "#E2DFCA", 1.2)
    sheet.line([place(0.97 * x, 0.95 * y) for x, y in corners], RULE, 1.6, closed=True)
    for x, y in corners:
        p = place(0.94 * x, 0.88 * y)
        sheet.dot(p, 3.5, INK)
        sheet.dot(p - 1 - 1j, 1.5, GOLD)
    # Compass rose laid out in board coordinates.
    for i in range(16):
        a, b = i * tau / 16, (i + 1) * tau / 16
        ra = 0.09 if i % 4 == 0 else 0.062 if not i % 2 else 0.027
        rb = 0.09 if (i + 1) % 4 == 0 else 0.062 if (i + 1) % 2 == 0 else 0.027
        sheet.line(
            [
                origin,
                place(ra * 1.52 * cos(a), ra * sin(a)),
                place(rb * 1.52 * cos(b), rb * sin(b)),
            ],
            "none",
            0,
            "#789D8F" if i % 2 else "#A7C1B1",
            True,
        )
    sheet.dot(origin, 5, WHITE, SEA_DARK, 2)
    for sign in (-1, 1):
        sheet.line([place(sign * x, 0) for x in (0.18, 0.475)], RULE, 1.7)
        sheet.line([place(sign * x, 0) for x in (0.29, 0.37)], GOLD, 4)
    for i in range(44):
        a = tau * i / 44
        sheet.line(
            [place(k * A * cos(a), k * B * sin(a)) for k in (0.81, 0.87 if i % 2 else 0.90)],
            SLATE,
            1.2,
        )
    for i in range(2):
        pos = place(0, (0.2 - 0.012 * i))
        sheet.line([pos - 5, pos + 5], INK, 2.5)


def cue(data):
    job = Stroke("oval", "far")
    s = Sheet(
        "Two clocks on a tilted board",
        "At 250 milliseconds the board-timed stylus touches the mark. The screen-timed stylus "
        "has already crossed it. Both follow the same projected ellipse.",
        768,
    )
    s.heading(1, "THE TILTED SEAL", "One mark, two arrival times")
    s.rect(929, 39, 224, 65, INK, 16)
    s.text(1041, 82, "250.0 ms", 30, WHITE, 700, "middle", ' id="now"')
    frames = []
    for i, (rule, title, color) in enumerate(
        (("panel", "Panel curvature", SEA), ("screen", "Screen curvature", OLD))
    ):
        x = i * 578
        origin = complex(412 + x, 399)
        s.raw(f'<g id="panel{i}">')
        s.rect(36 + x, 136, 550, 536, WHITE, 20)
        s.dot(complex(75 + x, 173), 16, color)
        s.text(75 + x, 180, "AB"[i], 19, WHITE, 700, "middle")
        s.text(104 + x, 182, title, 25, INK, 700)
        board(s, origin, job)

        def pos(j):
            return origin + job.sample(j / 240, rule)[2].conjugate()

        points = [pos(t) for t in range(241)]
        frames.append([xy(p) for p in points])
        s.line(points, SLATE, 2.3)
        for p in points[::10]:
            s.dot(p, 4.1, WHITE, SLATE, 1.6)
        s.line(points[:61], color, 5, extra=f' id="trail{i}"')
        mark = origin + job.point(tau / 4).conjugate()
        s.dot(mark, 12, WHITE, INK, 2)
        plus(s, mark, 7.7, INK, 3)
        pencil(s, points[60], i, color)
        cue = float(row(data, "clock", shape="oval", view="far", rule=rule)["cue_ms"])
        s.text(315 + x, 582, "CROSSES THE MARK", 17, MUTED, 700)
        s.text(313 + x, 625, f"{cue:.2f} ms", 36, color, 700)
        s.raw("</g>")
    s.raw('<g id="legend">')
    s.text(48, 720, "Same 1 s stroke", 22, INK, 700)
    s.text(249, 720, "Board yaw +60°", 21, MUTED)
    s.dot(487 + 713j, 5, WHITE, SLATE, 2)
    s.text(505, 720, "One dot per 1/24 s", 21, MUTED)
    plus(s, 797 + 713j, 8, INK, 3)
    s.text(818, 720, "Cue fixed on the board", 21, MUTED)
    s.raw("</g>")
    return s.render(), frames


def diamond(sheet, p, r, color):
    sheet.line([p - r, p - r * 1j, p + r, p + r * 1j], WHITE, 2.5, color, True)


def alias(data):
    s = Sheet(
        "Four keys hide the speed difference",
        "Identical four-key diamonds from two different continuous motions. "
        "The fitted exponent separates only with additional samples.",
        719,
    )
    s.heading(2, "A SAMPLING TRAP", "Four keys hide the speed difference")
    s.rect(36, 134, 676, 451, WHITE, 21)
    s.rect(733, 134, 431, 451, WHITE, 21)
    s.text(67, 185, "The same four positions", 24, INK, 700)
    s.text(762, 185, "Fitted speed exponent", 24, INK, 700)
    job = Stroke()
    center = 374 + 348j

    def pos(t):
        return center + job.sample(t)[2].conjugate()

    outline = [pos(i / 240) for i in range(241)]
    knots = [pos(i / 4) for i in range(4)]
    s.line(outline, SEA_DARK, 3, "#E3EFE6", True)
    s.line(knots, SLATE, 2.4, WHITE, True, "8 6")
    for p in knots:
        s.dot(p, 8, INK, WHITE, 2)
    for p, dx, dy, label in zip(
        knots, (-5, 0, 3, 0), (-49, -19, -49, 35), ("0", "250", "500", "750")
    ):
        s.text(p.real + dx, p.imag + dy, label + " ms", 16, MUTED, 700, "middle")
    p = pos(1 / 8)
    chord = knots[1] - knots[0]
    foot = knots[0] + chord * ((p - knots[0]) / chord).real
    s.line([p, foot], OLD, 3)
    for a in (p, foot):
        s.dot(a, 4, OLD)
    s.line([p - 5j, p + 14 - 36j, p + 14 - 48j], OLD, 1.8)
    s.text(p.real + 14, p.imag - 57, f"{abs(p - foot):.2f} px", 21, OLD, 700, "middle")
    h = 0.625
    s.dot(pos(h), 8, SEA, WHITE, 2)
    diamond(s, center + job.sample(h, "distance")[2].conjugate(), 11, OLD)
    s.line([70 + 494j, 675 + 494j], FINE, 1.5)
    s.text(63, 543, "At 625 ms", 20, INK, 700)
    s.dot(212 + 536j, 7, SEA)
    s.text(228, 543, "Panel curvature", 19, SEA_DARK, 700)
    diamond(s, 429 + 536j, 11, OLD)
    s.text(445, 543, "Constant distance", 19, OLD, 700)

    def chart(x, beta):
        return complex(822 + 58 * x, 478 - 648 * beta)

    for val, label in ((1 / 3, "1/3"), (0.2, "0.2"), (0.1, "0.1"), (0, "0")):
        p = chart(0, val)
        s.line([p, chart(5, val)], RULE, 1.5)
        s.text(801, p.imag + 6, label, 17, MUTED, 400, "end")
    ticks = (4, 8, 12, 24, 30, 60)
    for i, n in enumerate(ticks):
        s.text(chart(i, 0).real, 510, n, 17, MUTED, 400, "middle")
    s.text(959, 551, "Keys per turn", 19, MUTED, 700, "middle")
    for rule, color in (("panel", SEA), ("distance", OLD)):
        ys = [
            float(row(data, "fit", view="flat", rule=rule, hz=n, phase=0)["beta"]) for n in ticks
        ]
        line = [chart(i, y) for i, y in enumerate(ys)]
        s.line(line, color, 3.5)
        for p in line:
            if rule == "panel":
                s.dot(p, 7, color, WHITE, 2)
            else:
                diamond(s, p, 10, color)
    s.dot(chart(0, 1 / 3), 13, WHITE, OLD, 3)
    s.dot(chart(0, 1 / 3), 7, SEA)
    s.text(1112, 241, "0.333", 18, SEA_DARK, 700, "end")
    s.text(1112, 400, "0.015", 18, OLD, 700, "end")
    s.rect(36, 610, 1128, 76, INK, 17)
    s.text(64, 656, "Both fits give R² = 1 at four keys.", 23, WHITE, 700)
    s.text(470, 655, "The straight segments still cut across the oval.", 22, "#D0E8DB")
    return s.render()


def counter(data):
    s = Sheet(
        "An inflection and a skipped corner",
        "The central sample of an S curve sits exactly on the chord. The largest gap is off center. "
        "Joining two updates across a held corner can cut it off.",
        696,
    )
    s.heading(3, "INFLECTIONS AND STOPS", "Check the bend between updates")
    for x in (0, 578):
        s.rect(36 + x, 134, 550, 525, WHITE, 21)
        s.line([complex(68 + x, 536), complex(554 + x, 536)], FINE, 1.6)
    s.text(68, 183, "Inflection", 26, INK, 700)
    s.text(68, 214, "One chord across the entire curve", 19, MUTED)
    mid = 311 + 371j

    def left(q):
        return mid + bend(q).conjugate()

    for sign in (-1, 1):
        points = [left(i * sign / 60) for i in range(61)]
        s.line(points, "none", 0, "#F9DDAB", True)
        s.line(points, SEA, 5)
        s.dot(points[-1], 7, SEA_DARK)
    s.line([left(-1), left(1)], INK, 2.6, dash="8 7")
    s.dot(mid, 7, WHITE, INK, 2)
    s.text(152, 283, "Midpoint", 18, MUTED, 700)
    s.line([226 + 290j, mid - 8 - 11j], SLATE, 1.7)
    q = 1 / sqrt(3)
    p = left(q)
    v = left(1) - mid
    foot = mid + v * ((p - mid) / v).real
    s.line([p, foot], OLD, 3)
    for x in (p, foot):
        s.dot(x, 4, OLD)
    s.text(461, 398, f"{abs(p - foot):.2f} px", 19, OLD, 700, "middle")
    s.text(66, 579, "Error at midpoint", 20, MUTED)
    s.text(66, 625, "0 px", 31, INK, 700)
    s.text(316, 579, "Largest gap", 20, MUTED)
    s.text(316, 625, f"{abs(p - foot):.2f} px", 31, OLD, 700)
    s.text(645, 183, "Missed hold", 26, INK, 700)
    s.text(645, 214, "24 Hz, skipped the 333 ms update, 8× detail", 19, MUTED)
    focus = 878 + 466j

    def right(t, rule="linear"):
        return focus + 8 * (corner(t, rule) - KNOT).conjugate()

    a, b = right(7 / 24), right(9 / 24)
    leg1 = focus + 2.1 * (a - focus)
    leg2 = focus + 2.6 * (b - focus)
    s.line([focus, a, b], "none", 0, "#F9DDAB", True)
    s.line([leg1, focus, leg2], SEA, 5)
    s.line([a, b], INK, 3, dash="8 6")
    gap = focus - a
    foot = a + ((gap / (b - a)).real) * (b - a)
    s.line([focus, foot], OLD, 3)
    s.dot(foot, 4, OLD)
    s.dot(focus, 8, WHITE, SEA_DARK, 3)
    for p in (a, b):
        s.dot(p, 7, INK, WHITE, 2)
    s.text(a.real - 9, a.imag + 4, "292 ms", 17, INK, 700, "end")
    s.text(b.real + 11, b.imag + 8, "375 ms", 17, INK, 700)
    s.text(873, 291, "One chord", 18, OLD, 700, "middle")
    s.text(873, 315, "over 83 ms", 18, OLD, 700, "middle")
    s.line([873 + 327j, foot - 8j], OLD, 1.5, dash="4 5")
    s.text(882, 512, "Hold from 310 to 350 ms", 18, MUTED, 700, "middle")
    for x, rule, label, places in (
        (645, "linear", "Constant legs", 2),
        (898, "quintic", "Eased legs", 3),
    ):
        d = float(row(data, "corner", rule=rule, hz=24, phase=0, skip=1)["corner_px"])
        s.text(x, 579, label, 20, MUTED)
        s.text(x, 625, f"{d:.{places}f} px", 31, OLD if rule == "linear" else SEA_DARK, 700)
    return s.render()


def replay(svg, frames):
    """A single local file, with fixed poses and extra render vertices."""
    job = Stroke("oval", "far")
    oval = ImageOval(job)
    samples = []
    for i, rule in enumerate(("panel", "screen")):
        origin = complex(412 + i * 578, 399)
        angles = [job.sample(k / 24, rule)[0] for k in range(25)]
        tips = frames[i][::10]
        extra = []
        for a, b in zip(angles, angles[1:]):
            extra.append([xy(origin + p.conjugate()) for p in oval.ink(a, b)[1:-1]])
        samples.append(dict(tips=tips, extra=extra))

    html = """<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pen turns · Two clocks on the same seal</title>
<style>
*{box-sizing:border-box}
body{background:#f4f1e6;color:#123940;font:16px/1.35 system-ui,sans-serif;margin:0}
main{width:min(1120px,96vw,max(650px,calc(156vh - 288px)));margin:0 auto 1rem}
svg{display:block;width:100%;height:auto}
section{border:1px solid #bdc8bc;background:#fffdf7;border-radius:16px;padding:12px 18px}
nav,label,div{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
nav{justify-content:center}
button{font:inherit;font-weight:600;padding:8px 12px;border-radius:8px;border:1px solid #b4c8ba;
background:white;color:inherit;min-height:44px;cursor:pointer}
#play{background:#07554f;color:white;min-width:104px}
button:disabled{opacity:.5;cursor:default}
button:hover:not(:disabled){border-color:#007568}
input,button{accent-color:#007568}
:focus-visible{outline:3px solid #b9432c;outline-offset:3px}
label{gap:6px}
input[type=checkbox]{width:18px;height:18px}
input[type=range]{height:26px;flex:1;min-width:120px}
div{margin:10px 0 6px}
output{display:block;text-align:center;font-variant-numeric:tabular-nums}
@media(max-width:660px){
  main{width:96vw}
  svg{width:min(100%,max(325px,calc(52svh - 124px)));margin:0 auto}
  p{text-align:center;margin:8px 0 0;font-size:14px}
  section{padding:10px;font-size:14px}
  nav{gap:6px 9px}
  button{padding:6px}
  #play{min-width:66px}
}
</style>
<main>
<p id="intro" hidden><strong>Two pens on the same tilted seal</strong><br>
Board yaw +60° · One dot per 1/24 s</p>
FIGURE
<section aria-label="Playback at 24 updates per second">
<nav aria-label="Time controls">
<button id="back">Back one</button><button id="play">Play</button>
<button id="next">Next one</button><button id="cue">At 250 ms</button>
<label><input type="checkbox" id="slow" checked>Quarter speed</label>
<label><input type="checkbox" id="fine" checked>Add ink vertices</label>
</nav>
<div><label for="time">Step</label><input id="time" type="range" min="0" max="24" value="6"></div>
<output id="status" for="time fine" aria-live="off"></output>
</section>
</main>
<script>
const samples = DATA_HERE
const element = id => document.getElementById(id)
const compact = matchMedia('(max-width:660px)')
function layout() {
  const stack = compact.matches
  element('intro').hidden = !stack
  element('sheet').setAttribute('width', stack ? 570 : 1200)
  element('sheet').setAttribute('height', stack ? 1102 : 768)
  element('sheet').setAttribute('viewBox', stack ? '26 126 570 1102' : '0 0 1200 768')
  element('panel1').setAttribute('transform', stack ? 'translate(-578 546)' : 'translate(0 0)')
  element('legend').setAttribute('transform', stack ? 'translate(0 600)' : 'translate(0 0)')
}
compact.addEventListener('change', layout)
layout()
let step = 6
let playing = false
let frame

function show(value) {
  step = Math.max(0, Math.min(24, value))
  const label = (1000 * step / 24).toFixed(1) + ' ms'
  element('now').textContent = label
  element('time').value = step
  element('time').setAttribute('aria-valuetext', label)
  element('back').disabled = step === 0
  element('next').disabled = step === 24
  const totals = samples.map(({tips, extra}, i) => {
    const points = [tips[0]]
    for (let j = 0; j < step; j++) {
      if (element('fine').checked) points.push(...extra[j])
      points.push(tips[j + 1])
    }
    element('trail' + i).setAttribute('d', 'M' + points.join(' '))
    element('pen' + i).setAttribute('transform', 'translate(' + tips[step] + ')')
    return points.length - 1
  })
  element('status').textContent = 'Step ' + step + ' of 24 · ' + label +
    ' · Ink segments so far   A ' + totals[0] + '   B ' + totals[1]
  element('desc').textContent = 'Two pens tracing the same ellipse at ' + label +
    '. Panel timing crosses the mark at 250 ms. Screen timing crosses at 189.48 ms.'
}
function pause() {
  playing = false
  cancelAnimationFrame(frame)
  element('play').textContent = step === 24 ? 'Replay' : 'Play'
}
function seek(index) {
  show(index)
  pause()
}
element('play').onclick = () => {
  if (playing) return pause()
  if (step === 24) show(0)
  const start = step
  const first = performance.now()
  const interval = (element('slow').checked ? 4000 : 1000) / 24
  playing = true
  element('play').textContent = 'Pause'
  function move(now) {
    if (!playing) return
    const n = start + Math.floor(Math.max(0, now - first) / interval)
    if (n !== step) show(n)
    if (step === 24) pause()
    else frame = requestAnimationFrame(move)
  }
  frame = requestAnimationFrame(move)
}
element('cue').onclick = () => seek(6)
element('next').onclick = () => seek(step + 1)
element('back').onclick = () => seek(step - 1)
element('time').oninput = e => seek(Number(e.target.value))
element('fine').onchange = () => show(step)
element('slow').onchange = pause
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
show(6)
</script>
</html>
"""
    graphic = svg.rstrip().replace("<svg ", '<svg id="sheet" ', 1)
    return html.replace("FIGURE", graphic).replace(
        "DATA_HERE", json.dumps(samples, separators=(",", ":"))
    )


def drawings(data):
    comparison, frames = cue(data)
    return {
        "cue.svg": comparison,
        "alias.svg": alias(data),
        "counter.svg": counter(data),
        "replay.html": replay(comparison, frames),
    }
