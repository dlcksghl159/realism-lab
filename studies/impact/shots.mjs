/** A film of the same geometry, schedules and first-contact calculation as the replay. */
import { ink } from '../../web/impact/lines.js'
import { rig } from '../../web/impact/rig.js'
import { setup } from '../../web/impact/replay.js'

const main = document.querySelector('#stage')
const c = main.getContext('2d', { alpha: false })
const layer = document.createElement('canvas')
const annotation = document.createElement('canvas')
const overlay = ink(annotation)
const gpu = await rig(layer)
const marker = new Image()
marker.src = '../mark.svg'
await Promise.all([
  marker.decode(),
  document.fonts.load('620 34px Instrument'),
  document.fonts.load('700 28px Instrument'),
  document.fonts.load('130px Barlow'),
])
const warm = setup(340, 24, 0, 'seven')
const fine = setup(340, 144, 0, 'seven')
const actual = setup(340, 144, 0, 'turn')
const hit = warm.actual / warm.total
const centre = (16.317 + 68) / 136
const gold = '#ffd18b',
  mint = '#76f6dc',
  light = '#f4f4ec',
  white = '#ffffff',
  dim = '#acc2be',
  red = '#ff8a61',
  black = '#0c1618'
const unit = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => unit(x) ** 2 * (3 - 2 * unit(x))
function text(v, x, y, size, col = light, face = 640, align = 'left', spacing = 0) {
  c.font = face === 'big' ? size + 'px Barlow' : face + ' ' + size + 'px Instrument'
  c.textAlign = align
  c.textBaseline = 'alphabetic'
  c.letterSpacing = spacing + 'px'
  c.fillStyle = col
  c.fillText(v, x, y)
  c.letterSpacing = '0px'
}
function rect(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function label(title = 'SWING   /   340', right = true) {
  c.drawImage(marker, 100, 73, 48, 48)
  text('REALISM LAB', 167, 109, 30, white, 700, 'left', 3)
  if (right) text(title, 1820, 108, 27, dim, 640, 'right', 3)
}
function compose(
  e,
  t,
  {
    w = 1920,
    h = 1080,
    left = 0,
    top = 0,
    x = 0,
    z = -0.5,
    y = 0,
    s = 900,
    beta = 0.74,
    paths = true,
    quiet = true,
  } = {},
) {
  const sin = Math.sin(beta),
    cos = Math.cos(beta)
  const project = ([u, v], height = 0) => [
    w * 0.5 + (u - x) * s,
    h * 0.5 + ((v - z) * cos - (height - y) * sin) * s,
  ]
  const fr = { width: w, height: h, phase: t, project, beta, sin, cos, x, y, z, s }
  const view = { paths, tilt: beta > 0.01, zoom: quiet }
  gpu.render(e, t, fr, view)
  c.drawImage(layer, left, top, w, h)
  const p = overlay(e, fr, view, false)
  if (paths) c.drawImage(annotation, left, top, w, h)
  return p
}
function shade(cover = 1) {
  const g = c.createLinearGradient(0, 0, 1920, 0)
  g.addColorStop(0, '#081416fa')
  g.addColorStop(0.26, '#081416ed')
  g.addColorStop(0.54, '#08141667')
  g.addColorStop(0.75, '#08141600')
  c.globalAlpha = cover
  rect(0, 0, 1920, 1080, g)
  c.globalAlpha = 1
}
function ruled(y, x = 100, w = 570) {
  rect(x, y, w, 2, '#94c1bc75')
}
function key(y, label, color = gold) {
  rect(100, y - 10, 64, 3, color)
  text(label, 185, y, 30, color, 670, 'left', 4)
}
function title(t, hero = false) {
  const shift = hero ? 1 : ease(t / 83)
  const phase = hero ? hit : 0.107 + (hit - 0.107) * ease(t / 62)
  compose(fine, phase, {
    x: -0.338,
    z: -0.476,
    y: 0.012,
    beta: 0.96 - 0.19 * shift,
    s: 1010 + 36 * shift,
    paths: true,
  })
  shade()
  label('', false)
  key(360, 'HIT DETECTION')
  text('DID IT HIT', 92, 570, 215, light, 'big')
  c.font = '215px Barlow'
  text('?', 92 + c.measureText('DID IT HIT').width, 570, 215, gold, 'big')
  text('One swing. Seven points.', 100, 683, 54, light, 570, 'left', -1.4)
  text('Two answers.', 100, 755, 54, light, 570, 'left', -1.4)
  if (hero) {
    ruled(882, 100, 486)
    text('24 Hz', 100, 956, 44, dim, 590)
    text('Hit', 232, 956, 45, mint, 660)
    text('144 Hz', 341, 956, 44, dim, 590)
    text('Miss', 492, 956, 45, red, 660)
  }
}
function run(local, e) {
  const progress = unit((local + 1) / 77)
  const t = centre * (1 - Math.pow(1 - progress, 1.65))
  const g = compose(e, t, { x: -0.452, z: -0.463, y: 0, beta: 0.135, s: 765 })
  shade(0.95)
  label('CASE 340')
  const slow = e.hz === 24
  key(324, 'SEVEN POINTS')
  text(String(e.hz) + ' HZ', 95, 505, 173, light, 'big')
  const lock = t >= centre - 1e-8
  if (lock) text(slow ? 'HIT' : 'MISS', 95, 691, 170, slow ? mint : red, 'big')
  else text('···', 95, 661, 142, dim, 600)
  ruled(754, 100, 413)
  text(slow ? 'Longer steps cut' : 'Shorter steps stay', 100, 831, 43, light, 560, 'left', -0.8)
  text(slow ? 'inside the turn.' : 'closer to the arc.', 100, 891, 43, light, 560, 'left', -0.8)
  return g
}

function compare(local, hero = false) {
  rect(0, 0, 1920, 1080, black)
  const t = hero ? centre : 0.47 + (centre - 0.47) * ease(local / 127)
  const f = hero ? 1 : ease(local / 113)
  const scale = 1500 + 1100 * f
  const elapsed = (t * 100).toFixed(2)
  text('BETWEEN THE POINTS', 86, 139, 100, light, 'big')
  text(elapsed + ' ms', 1822, 130, 54, light, 610, 'right', -1.6)
  for (const [i, e] of [warm, fine].entries()) {
    const left = 90 + i * 924,
      edge = left + 816
    const g = compose(e, t, {
      w: 816,
      h: 612,
      left,
      top: 207,
      x: e.goal[0],
      z: e.goal[1],
      s: scale,
      beta: 0,
    })
    const x = left + 408,
      y = 513
    const r = e.row.radius * scale
    if (f > 0.85) {
      const px = x + (g.best.x - e.goal[0]) * scale,
        py = y + (g.best.z - e.goal[1]) * scale
      c.beginPath()
      c.arc(px, py, 0.016 * scale, 0, 2 * Math.PI)
      c.strokeStyle = gold
      c.lineWidth = 4
      c.stroke()
      if (g.best.gap < 0) {
        c.save()
        c.clip()
        c.beginPath()
        c.arc(x, y, r, 0, 2 * Math.PI)
        c.fillStyle = mint
        c.fill()
        c.restore()
      }
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.strokeStyle = white
      c.lineWidth = 3
      c.stroke()
    }
    c.lineWidth = 2
    c.strokeStyle = '#486060'
    c.strokeRect(left, 207, 816, 612)
    text(e.hz + ' HZ', left, 933, 85, light, 'big')
    const d = g.best.gap * 1000
    const value = Math.abs(d).toFixed(1) + ' mm ' + (d < 0 ? 'overlap' : 'gap')
    text(value, edge, 928, 46, d < 0 ? mint : gold, 640, 'right', -0.85)
  }
  text('The same target sits between two sample paths.', 90, 1010, 36, dim, 540)
}
function truth(local) {
  const t = 0.515 + (hit - 0.515) * ease(local / 72)
  const f = ease(local / 156)
  compose(actual, t, {
    x: actual.goal[0] - 0.161,
    z: actual.goal[1] - 0.027,
    y: 0,
    s: 2460 + 190 * f,
    beta: 0.17 + 0.34 * f,
  })
  shade()
  label('', false)
  key(344, 'FULL BLADE', mint)
  text('FIRST CONTACT', 96, 508, 128, light, 'big')
  const value = (t * 100).toFixed(2)
  text(value + ' ms', 94, 682, 148, t >= hit - 1e-8 ? mint : gold, 680, 'left', -7)
  text('Follow the blade through', 100, 828, 45, light, 560, 'left', -0.6)
  text('the entire turn.', 100, 887, 45, light, 560, 'left', -0.6)
}
function end(local) {
  const t = hit + (0.98 - hit) * ease(local / 108)
  compose(fine, t, { x: -0.4, z: -0.455, y: 0.065, s: 998 - local * 0.85, beta: 0.775 + 0.0016 * local })
  shade()
  label('', false)
  key(346, 'CASE 340')
  text('YOUR TURN.', 94, 536, 178, light, 'big')
  text('Move the blade. Change the rate.', 100, 662, 49, light, 570, 'left', -1.1)
  text('Try the rotating arc.', 100, 729, 49, light, 570, 'left', -1.1)
  text('REALISM LAB    /    DID IT HIT?', 100, 974, 29, gold, 660, 'left', 3)
}
function render(i) {
  c.resetTransform()
  rect(0, 0, 1920, 1080, black)
  if (i === 'cover') title(0, true)
  else if (i === 'pair') compare(150, true)
  else if (i === 'tile') {
    compose(fine, hit, { x: 0.07, z: -0.517, y: 0.024, beta: 0.79, s: 1008 })
  } else if (i === 'macro') {
    compose(fine, hit, { x: fine.goal[0] - 0.042, z: fine.goal[1] + 0.042, beta: 0.48, s: 3075 })
  } else if (i === 'above') {
    const raised = setup(1438, 24, 0, 'wide')
    compose(raised, centre, {
      x: raised.goal[0] - 0.06,
      z: raised.goal[1] + 0.024,
      y: 0.124,
      beta: 1.21,
      s: 1565,
      paths: false,
    })
  } else if (i === 'chord') {
    compose(warm, centre, { x: 0.143, z: -0.779, beta: 0, s: 1940 })
  } else if (i === 'pivot') {
    compose(actual, 0.215, { x: -0.088, z: -0.065, y: -0.115, beta: 0.98, s: 2330, paths: false })
  } else if (i === 'angle') {
    compose(actual, 0.286, { x: -0.156, z: -0.356, y: 0.012, beta: 1.19, s: 1090, paths: false })
  } else if (i < 84) title(i)
  else if (i < 198) run(i - 84, warm)
  else if (i < 312) run(i - 198, fine)
  else if (i < 522) compare(i - 312)
  else if (i < 678) truth(i - 522)
  else end(i - 678)
  return main.toDataURL('image/jpeg', 0.956).split(',')[1]
}
window.capture = { render, software: gpu.software }
