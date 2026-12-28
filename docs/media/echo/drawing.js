/** Draw in map coordinates so bearings and lengths share one scale. */
export function surface(el) {
  const { width: w, height: h } = el.getBoundingClientRect()
  const dpr = Math.min(devicePixelRatio || 1, 2)
  const x = Math.max(1, Math.round(w * dpr)),
    y = Math.max(1, Math.round(h * dpr))
  if (el.width !== x || el.height !== y) {
    el.width = x
    el.height = y
  }
  const c = el.getContext('2d')
  c.setTransform(x / Math.max(w, 1), 0, 0, y / Math.max(h, 1), 0, 0)
  c.clearRect(0, 0, w, h)
  return { w, h, c }
}
const amber = '#ffbd5c',
  mint = '#7bffe2'
const TAU = Math.PI * 2
function stroke(c, a, b, col, weight = 1) {
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.lineWidth = weight
  c.strokeStyle = col
  c.stroke()
}
function disk(c, x, y, r, col) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = col
  c.fill()
}
function ring(c, x, y, r, col, w, start = 0, end = TAU) {
  c.beginPath()
  c.arc(x, y, r, start, end)
  c.lineWidth = w
  c.strokeStyle = col
  c.stroke()
}
function fade(c, x, y, r, tint) {
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, tint)
  glow.addColorStop(1, tint.slice(0, 7) + '00')
  disk(c, x, y, r, glow)
}
function polygon(c, p, col) {
  c.beginPath()
  for (const [x, y] of p) c.lineTo(x, y)
  c.closePath()
  c.fillStyle = col
  c.fill()
}
function plaque(c, x, y, w, h, d, scale) {
  c.save()
  c.shadowBlur = scale * 0.51
  c.shadowOffsetX = scale * 0.24
  c.shadowOffsetY = scale * 0.28
  c.shadowColor = '#000000a8'
  c.fillStyle = '#18373c'
  c.fillRect(x, y, w, h)
  c.restore()
  polygon(
    c,
    [
      [x + w, y],
      [x + w + d, y + d],
      [x + w + d, y + h + d],
      [x + w, y + h],
    ],
    '#52626a',
  )
  polygon(
    c,
    [
      [x, y + h],
      [x + w, y + h],
      [x + w + d, y + h + d],
      [x + d, y + h + d],
    ],
    '#789196',
  )
  const col = c.createLinearGradient(x, y, x + w, y + h * 0.07)
  col.addColorStop(0, '#f4ead4')
  col.addColorStop(0.48, '#d7d4c9')
  col.addColorStop(1, '#a9b4b0')
  c.fillStyle = col
  c.fillRect(x, y, w, h)
  c.fillStyle = '#fff1d8'
  c.fillRect(x, y, 1, h)
  c.fillRect(x, y, w, 1.2)
  if (w >= 7 && h > w * 2) {
    for (const j of [y + w * 0.5, y + h - w * 0.5]) {
      disk(c, x + w * 0.5, j, w * 0.14, '#7c898a')
      disk(c, x + w * 0.5, j + 0.8, w * 0.1, '#e5e9da')
    }
  }
  for (let j = y + scale; j < y + h - scale * 0.5; j += scale) {
    stroke(c, [x + w * 0.2, j], [x + w * 0.8, j], '#85949389', 1)
  }
}

function drawRoute(c, p, col, alt, scale, active) {
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.beginPath()
  for (const v of p) c.lineTo(...v)
  const weight = Math.min(3.8, Math.max(2.1, scale * 0.095))
  c.strokeStyle = '#07161fb3'
  c.lineWidth = weight + 3
  c.stroke()
  if (alt) c.setLineDash([weight * 2.4, weight * 2.4])
  c.shadowBlur = active ? 18 : 9
  c.shadowColor = col
  c.strokeStyle = col
  c.lineWidth = weight + (active ? 1 : 0)
  c.stroke()
  c.setLineDash([])
  for (const [x, y] of p.slice(1, -1)) {
    disk(c, x, y, weight * 1.37, '#0e222c')
    ring(c, x, y, weight * 1.05, col, weight * 0.72)
  }
  const [[x, y], [u, v]] = p
  const offset = Math.hypot(x - u, y - v) * 0.56
  if (offset > scale * 0.85) {
    c.translate(x, y)
    c.rotate(Math.atan2(v - y, u - x))
    c.translate(offset, 0)
    c.scale(weight, weight)
    polygon(
      c,
      [
        [-2.4, 0],
        [1.4, -1.55],
        [0.45, 0],
        [1.4, 1.55],
      ],
      col,
    )
  }
  c.restore()
}
function token(c, [x, y], heading, scale, active) {
  const colour = heading !== null ? mint : amber
  const r = Math.min(22, Math.max(10, scale * 0.56))
  fade(c, x, y, r * 4, colour + (active ? '88' : '3e'))
  c.save()
  c.translate(x, y)
  if (heading !== null) {
    c.rotate(heading)
    const light = c.createLinearGradient(0, 0, r * 2.7, 0)
    light.addColorStop(0, '#7bffe299')
    light.addColorStop(1, '#7bffe200')
    polygon(
      c,
      [
        [0, 0],
        [r * 3.1, -r * 1.52],
        [r * 3.1, r * 1.52],
      ],
      light,
    )
  }
  c.shadowBlur = 7
  c.shadowOffsetY = 3
  c.shadowColor = '#00141b'
  disk(c, 0, 0, r * 1.1, '#071c21')
  c.shadowBlur = 0
  c.shadowOffsetY = 0
  ring(c, 0, 0, r, colour, Math.max(1.5, r * 0.12))
  ring(c, 0, 0, r * 1.23, colour + '90', 1)
  if (active) ring(c, 0, 0, r * 1.6, colour + 'a8', 2)
  if (heading !== null) {
    polygon(
      c,
      [
        [r * 0.73, 0],
        [-r * 0.46, -r * 0.52],
        [-r * 0.24, 0],
        [-r * 0.46, r * 0.52],
      ],
      colour,
    )
  } else {
    disk(c, 0, 0, r * 0.19, colour)
    c.lineCap = 'round'
    for (const a of [0, Math.PI])
      for (const step of [0.45, 0.69])
        ring(c, 0, 0, r * step, colour, Math.max(1.5, r * 0.095), a - 0.78, a + 0.78)
  }
  c.restore()
}
export function board(el, stage, view, pins, playing) {
  const { w, h, c } = surface(el)
  const depth = stage.bounds[2] / 1000
  const s = Math.min((w - (w < 450 ? 30 : 54)) / depth, (h - 30) / 10)
  if (s <= 0) return
  const x = (w - depth * s) / 2,
    y = (h - 10 * s) / 2,
    project = ([u, v]) => [x + (u * s) / 1000, y + (v * s) / 1000]
  c.save()
  c.fillStyle = '#0b1c21'
  c.fillRect(0, 0, w, h)
  fade(c, w * 0.42, h * 0.46, Math.max(w, h) * 0.7, '#286277a8')
  fade(c, w * 0.76, h * 0.7, w * 0.39, '#45795532')
  c.fillStyle = '#0619206a'
  c.fillRect(0, 0, x, h)
  c.fillRect(w - x, 0, x, h)
  c.fillRect(x, 0, w - 2 * x, y)
  c.fillRect(x, h - y, w - 2 * x, y)
  for (let i = 0; i <= depth * 2; i++) {
    const u = x + s * i * 0.5
    stroke(c, [u, y], [u, h - y], i % 2 ? '#41768042' : '#5e9ca760', 0.8)
    for (let j = 0; j <= 20; j += 2) if (i % 2 === 0) disk(c, u, y + s * j * 0.5, 1, '#b2d9dd50')
  }
  for (let i = 0; i <= 20; i++) {
    const v = y + s * i * 0.5
    stroke(c, [x, v], [w - x, v], i % 2 ? '#41768042' : '#5e9ca760', 0.8)
    for (const u of [x, w - x])
      stroke(c, [u, v], [u + (u === x ? -1 : 1) * (i % 2 ? 3 : 6), v], '#a4cbd686', 1)
  }
  c.lineWidth = 1.5
  c.strokeStyle = '#78a7b579'
  c.strokeRect(x, y, depth * s, 10 * s)
  for (const u of [x, w - x])
    for (const v of [y, h - y]) {
      stroke(c, [u, v], [u + (u === x ? 10 : -10), v], '#a9cbd2', 2)
      stroke(c, [u, v], [u, v + (v === y ? 10 : -10)], '#a9cbd2', 2)
    }
  for (const [l, b, r, t] of stage.boxes)
    plaque(
      c,
      x + (l * s) / 1000,
      y + (b * s) / 1000,
      ((r - l) * s) / 1000,
      ((t - b) * s) / 1000,
      Math.min(6, s * 0.15),
      s,
    )
  const a = project(view.a),
    b = project(view.b)
  for (const [i, p] of [a, b].entries()) {
    const col = i === 0 ? mint : amber
    c.setLineDash([3, 6])
    stroke(c, [p[0], y + s * 0.5], [p[0], h - y - s * 0.5], col + '73', 1.4)
    c.setLineDash([])
    for (const v of [y + s * 0.5, h - y - s * 0.5])
      stroke(c, [p[0] - 4, v], [p[0] + 4, v], col + 'a9', 1.4)
    Object.assign(pins[i].style, { left: p[0] + 'px', top: p[1] + 'px' })
  }
  const order = playing === 0 ? [1, 0] : [0, 1]
  for (const i of order)
    if (view.paths[i]) {
      c.globalAlpha = playing === -1 || playing === i ? 1 : 0.4
      drawRoute(c, view.paths[i].points.map(project), i === 0 ? mint : amber, i === 1, s, playing === i)
    }
  c.globalAlpha = 1
  token(c, a, Math.atan2(view.forward[1], view.forward[0]), s, false)
  token(c, b, null, s, playing !== -1)
  c.restore()
  return { y, scale: s }
}

export function strip(el, frames, key, tick) {
  const { w, h, c } = surface(el)
  const x0 = 40,
    step = (w - x0) / frames.length
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.font = '650 12px I, sans-serif'
  for (const [i, label] of ['Left', 'Right'].entries()) {
    c.fillStyle = '#cae0e1'
    c.fillText(label, 0, h * (0.25 + i * 0.5))
    c.fillStyle = '#1e343a'
    c.fillRect(x0, 1 + (i * h) / 2, w - x0, h / 2 - 2)
  }
  for (const [i, f] of frames.entries()) {
    const value = f[key]
    if (value) {
      const left = value === 'L',
        gap = step > 4 ? 0.75 : 0
      c.fillStyle = left ? mint : amber
      c.fillRect(x0 + step * i + gap, 1 + (left ? 0 : h / 2), step - gap * 2, h / 2 - 2)
    }
  }
  const x = x0 + step * (tick + 0.5)
  stroke(c, [x, 0], [x, h], '#09131c', 5)
  stroke(c, [x, 0], [x, h], '#fbfffa', 2)
}
