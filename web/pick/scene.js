/** Paint exactly the parts supplied to the picker. The brass and shadows are decoration. */
import { center } from '../../studies/choice/layouts.mjs'
import { kit } from './kit.js'
import { rng } from './terrain.js'
export const ink = '#192622'
export const cream = '#fff5da'
export const ochre = '#fbd347'
export const red = '#c64024'
const tau = 2 * Math.PI
const mono = '"Courier New", monospace'
function circle(x, y, r) {
  const p = new Path2D()
  p.arc(x, y, r, 0, tau)
  return p
}
function rect(x, y, w, h, r) {
  const p = new Path2D()
  p.roundRect(x, y, w, h, r)
  return p
}
export function area(r) {
  if (r.disk) return circle(...r.disk)
  if (r.box) {
    const [l, t, x, y, v = 0] = r.box
    return rect(l, t, x - l, y - t, v)
  }
  const p = new Path2D()
  for (const a of r.polygon) p.lineTo(...a)
  p.closePath()
  return p
}
function fill(c, p, f, b, w = 1) {
  if (f) {
    c.fillStyle = f
    c.fill(p)
  }
  if (b) {
    c.strokeStyle = b
    c.lineWidth = w
    c.stroke(p)
  }
}
function text(c, x, y, value, size, font, colour, weight = 700) {
  c.save()
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillStyle = colour
  c.font = `${weight} ${size}px ${font}`
  c.fillText(value, x, y)
  c.restore()
}
function grad(c, y, h, colours, x = 0, d = 0) {
  const g = c.createLinearGradient(x, y, x + d, y + h)
  colours.forEach((f, i) => g.addColorStop(i / (colours.length - 1), f))
  return g
}
function shadow(c, p, col, blur, y) {
  c.save()
  c.translate(0, y)
  c.shadowBlur = blur * c.getTransform().a
  c.shadowColor = col
  fill(c, p, col)
  c.restore()
}
function inset(c, p, stroke, w) {
  c.save()
  c.clip(p)
  fill(c, p, null, stroke, 2 * w)
  c.restore()
}
function tag(c, x, y, t, r = 7) {
  fill(c, circle(x, y, r), '#18201ef5', cream, 0.45)
  text(c, x, y + 0.4, t, r * 1.29, 'Body, sans-serif', cream)
}
function pin(c, r) {
  const [x, y, z] = r.disk,
    p = area(r)
  shadow(c, p, '#051b1c98', 2, 1.4)
  fill(c, p, grad(c, y - z, z * 2, ['#fffae3', '#f2deb1']))
  inset(c, p, ink, Math.min(1.4, z * 0.155))
  if (z > 10) fill(c, circle(x, y, z - 3.1), null, '#a68b56', 0.45)
  text(c, x, y + z * 0.07, r.id, Math.max(9, z * 0.93), 'Body,sans-serif', ink)
}
function plaques(c, r) {
  const [l, t, x, y] = r.box,
    p = area(r)
  shadow(c, p, '#051b1ca1', 1.65, 0.98)
  fill(c, p, '#162d32')
  inset(c, p, cream, 0.8)
  if (l > 100) {
    const a = l + 18,
      b = (y + t) / 2
    fill(c, circle(a, b, 9), null, '#e8cc96', 0.66)
    c.save()
    c.translate(a, b)
    c.rotate(0.45)
    fill(c, new Path2D('M0 -13L3 2L0 0L-3 2Z'), '#fb633d')
    fill(c, new Path2D('M0 10L3 2L0 0L-3 2Z'), cream)
    c.restore()
    text(c, l + 53, t + 11, 'LYNX', 9, 'Georgia, serif', cream)
    text(c, l + 53, t + 21, 'SOUND', 8, mono, '#edd59f')
  } else {
    text(c, (l + x) / 2, t + 8, '3 miles', 7.5, mono, cream)
    fill(c, new Path2D('M20 250v3h31v-3M35.5 251v2'), null, cream, 1)
  }
}
function background(c, green) {
  const r = rng(103)
  c.save()
  const base = green ? '#143732' : '#392019'
  c.fillStyle = base
  c.fillRect(0, 0, 360, 270)
  if (!green) {
    for (let j = 0; j <= 270; j += 0.35) {
      c.beginPath()
      c.moveTo(0, j)
      c.bezierCurveTo(
        75,
        j + 10 * Math.sin(j * 0.02),
        122,
        j - 3 * Math.cos(j * 0.3),
        270,
        j + 6 * Math.cos(j * 0.01),
      )
      c.lineTo(361, j - 3 * Math.sin(j * 0.33))
      c.lineWidth = r() * 0.75
      c.strokeStyle = `rgba(${r() < 0.55 ? '215,112,60' : '54,20,12'},${r() * 0.34})`
      c.stroke()
    }
    for (let i = 0; i < 6; i++) fill(c, rect(0, 43 * i + 17, 360, 1, 0.5), '#230f0baa')
  }
  const light = c.createRadialGradient(149, 72, 10, 135, 96, 263)
  light.addColorStop(0, green ? '#5182779e' : '#e7955440')
  light.addColorStop(0.6, '#35190100')
  light.addColorStop(1, '#000c14cc')
  c.fillStyle = light
  c.fillRect(0, 0, 360, 270)
  c.restore()
}
function texture(c) {
  const r = rng(10)
  for (let i = 0; i < 27000; i++) {
    c.fillStyle = r() < 0.5 ? '#fff6c216' : '#0a0c1724'
    c.fillRect(r() * 360, r() * 270, 0.5 + r() * 0.64, 0.27 + r() * 0.22)
  }
}
function bolt(c, x, y, r = 3) {
  fill(c, circle(x, y + 0.6, r), '#19120e')
  fill(c, circle(x, y, r), grad(c, y - r, 2 * r, ['#f4d290', '#865c39'], x - r, r), '#452514', 0.6)
  c.beginPath()
  c.moveTo(x - r * 0.54, y - r * 0.5)
  c.lineTo(x + r * 0.54, y + r * 0.5)
  c.strokeStyle = '#362718'
  c.lineWidth = 0.83
  c.stroke()
}
function pack(c, list) {
  background(c, true)
  const outer = rect(2, 2, 356, 266, 12)
  fill(c, outer, null, '#63311a', 9)
  fill(c, outer, null, '#e4b673', 0.4)
  c.save()
  c.setLineDash([1, 2])
  fill(c, rect(9, 9, 342, 252, 7), null, '#dab87c', 0.56)
  c.restore()
  for (const x of [13, 347]) for (const y of [13, 257]) bolt(c, x, y)
  for (const [i, r] of list.entries()) {
    const [l, t, x, y] = r.box
    const p = area(r)
    c.save()
    c.translate(0, 1.1)
    fill(c, p, '#d3c998ab')
    c.restore()
    fill(c, p, grad(c, t, y - t, ['#061619', '#182723', '#394b40']))
    inset(c, p, '#18231d', 1.2)
    fill(c, rect(l + 2, t + 3, x - l - 4, y - t - 5, 6), null, '#ae965f6e', 0.49)
    const [u, v] = center(r)
    const shadowShape = new Path2D()
    shadowShape.ellipse(u + 2, v + 5, (x - l) * 0.29, 10, 0, 0, tau)
    shadow(c, shadowShape, '#00080fa5', 4, 2)
    kit(c, i, u + 1.8, v)
  }
  texture(c)
  for (const r of list) {
    const [l, t] = r.box
    if (r.id) tag(c, l + 8.5, t + 8.5, r.id, 6.4)
  }
  text(c, 180, 20, 'T H E    F I E L D    P A C K', 7.1, 'Georgia, serif', cream)
  text(c, 180, 250, '21 ITEMS    /    1 LOCKED', 7.3, mono, '#ffe2aa')
}
function roundedScale(p, s, dy = 0) {
  const [x, y] = center({ polygon: p })
  return p.map(([u, v]) => [x + s * (u - x), y + s * (v - y) + dy])
}
function surface(c, p, dy, size, col, b, w) {
  fill(c, area({ polygon: roundedScale(p, size, dy) }), col, b, w)
}
function extrude(c, p, h, scale, palette) {
  const edge = roundedScale(p, scale)
  const sides = []
  for (let i = 0; i < 4; i++) {
    const a = edge[i],
      b = edge[(i + 1) % 4]
    if (b[0] <= a[0]) continue
    sides.push([a, b, [b[0], b[1] + h], [a[0], a[1] + h]])
  }
  for (const polygon of sides)
    fill(c, area({ polygon }), palette[polygon[0][1] > polygon[1][1] ? 1 : 0], palette[2], 0.46)
}
function plate(c, list) {
  background(c, false)
  const border = [list[15].polygon[0], list[19].polygon[1], list[4].polygon[2], list[0].polygon[3]]
  const foot = roundedScale(border, 1.091, 6)
  shadow(c, area({ polygon: foot }), '#0d0605ca', 6.5, 8)
  extrude(c, foot, 7, 1, ['#603021', '#3a211b', '#1e130e'])
  surface(
    c,
    foot,
    0,
    1,
    grad(c, 30, 164, ['#b47135', '#ebbd62', '#925336', '#e2aa63'], 55, 250),
    '#452416',
    1.1,
  )
  surface(c, foot, 0, 0.979, null, '#623a1d', 0.65)
  surface(c, foot, 0, 0.953, grad(c, 10, 230, ['#28554a', '#142c2c', '#113839']), '#0f201d', 1.2)
  for (const [x, y] of roundedScale(foot, 0.965)) bolt(c, x, y, 1.57)
  texture(c)
  const cells = list.slice().sort((a, b) => center(a)[1] - center(b)[1])
  for (const r of cells) {
    const [x, y] = center(r)
    const poly = r.polygon
    const h = (poly[0][1] - poly[3][1] + poly[1][1] - poly[2][1]) * 0.5,
      w = poly[1][0] - poly[0][0]
    const size = Math.min(w, h * 1.2)
    const active = !!r.id
    shadow(c, area(r), '#071513c2', 3, 7)
    extrude(c, poly, 5, 1, ['#744729', '#423126', '#332114'])
    const glaze = active
      ? grad(c, y - h * 0.4, h * 0.8, ['#ffecb4', '#d18d46', '#ac6138', '#f3d694'], x - w * 0.4, w * 0.8)
      : '#2e302a'
    surface(c, poly, 0, 1, glaze, '#2a1813', 0.55)
    surface(c, poly, 0, 0.945, null, '#fff1b4', 0.45)
    const stone = active ? ['#2c5958', '#376462', '#1c4141'] : ['#2e302a', '#302b2a']
    surface(c, poly, 0, 0.83, grad(c, y - h * 0.34, h * 0.56, stone), '#473422', 0.47)
    surface(c, poly, 0, 0.73, null, '#ecd48b73', 0.36)
    c.save()
    c.translate(x, y)
    c.transform(1, (poly[1][1] - poly[0][1]) / w, -0.12, 0.89, 0, 0)
    const font = Math.max(8.8, Math.min(24, size * 0.68))
    text(c, 0, 0.08 * font, active ? r.id : '×', font, 'Georgia, serif', active ? cream : '#e4d6b4')
    c.restore()
  }
}
export function paintScene(c, key, list, bg) {
  c.save()
  c.scale(c.canvas.width / 360, c.canvas.height / 270)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (key === 'pins') {
    if (bg?.naturalWidth) c.drawImage(bg, 0, 0, 360, 270)
    else {
      c.fillStyle = '#276068'
      c.fillRect(0, 0, 360, 270)
    }
    for (const r of [...list].reverse())
      if (r.disk) pin(c, r)
      else plaques(c, r)
  } else if (key === 'slots') pack(c, list)
  else plate(c, list)
  c.restore()
}
