/** Measurements and magnified views. Never draw into the game buffers. */
import { GATE, plan, clamp } from './motion.mjs'
import { rig, project, signX, SIGN_Y, SIGN_Z, region } from './lens.mjs'

function line(c, a, b, color, w = 2) {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.stroke()
}

function dot(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

export function closeUp(canvas, row) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const side = row.side || 1
  const x = w * 0.67,
    y = h * 0.52
  const scale = Math.min(86000, (w * 0.325) / (Math.abs(row.gap) + 0.0003))
  const ink = row.hit ? '#fc8943' : '#8ae8c0'
  c.fillStyle = '#133a32'
  c.fillRect(0, 0, w, h)
  const points = plan(row.at, row.press)
  c.beginPath()
  for (const [i, [a, b]] of points.entries()) {
    c[i ? 'lineTo' : 'moveTo'](x + scale * (side * a - GATE), y - b * scale)
  }
  c.closePath()
  c.fillStyle = '#276356'
  c.fill()
  c.strokeStyle = '#86b495'
  c.lineWidth = 3
  c.stroke()
  const q = 10 ** Math.floor(Math.log10(94 / scale))
  const step = q * scale
  for (let i = -60; i <= 60; i++) {
    const at = x + step * i
    if (at < 0 || at > w) continue
    const size = i % 5 === 0 ? 13 : 7
    line(c, [at, h - size], [at, h], '#a6cfafaf')
    line(c, [at, 0], [at, size], '#a6cfafaf')
  }
  c.setLineDash([7, 8])
  line(c, [0, y], [w, y], '#d0d7a984')
  c.setLineDash([])
  line(c, [x, 0], [x, h], '#ebc06aa6')
  line(c, [x, y], [w, y], '#ffbe63', 10)
  line(c, [x, y - 22], [x, y + 22], '#ffe7a3', 5)
  const point = x - scale * row.gap
  line(c, [point, y], [point, y + 41], ink)
  line(c, [x, y + 33], [point, y + 33], ink, 4)
  line(c, [x, y + 24], [x, y + 41], ink)
  dot(c, point, y, 10, '#11342d')
  dot(c, point, y, 6.8, ink)
  // Fixed metric reference. Both axes use the same world scale.
  const mm = q * 1000 * (step < 48 ? 5 : 1)
  const mark = (mm * scale) / 1000
  if (mark < w * 0.31) {
    line(c, [24, 43], [24 + mark, 43], '#f1eac9', 3)
    for (const u of [24, 24 + mark]) line(c, [u, 38], [u, 48], '#f1eac9', 2)
    c.fillStyle = '#f6e9c9'
    c.font = '500 21px monospace'
    c.fillText(Number(mm.toPrecision(3)) + ' mm', 24, 76)
  }
}

function sightPlan(c, r, side, w, h) {
  const goal = signX(side),
    eye = r.x,
    k = Math.min(h / 9, w / 9)
  const sx = (x) => w * 0.5 + k * x * 2.85,
    sy = (z) => h * 0.45 - z * k
  const crossing = eye + ((goal - eye) * -r.z) / (SIGN_Z - r.z)
  const hidden = r.z < 0 && Math.abs(crossing) >= GATE
  const nearZ = r.z + r.near
  const omitted = r.z < 0 && nearZ > 0
  const color = hidden ? '#fc8748' : '#8ae8c0'
  for (const s of [-1, 1]) {
    line(c, [sx(GATE * s), sy(0)], [sx(5 * s), sy(0)], omitted ? '#957446' : '#ffbe63', 7)
    line(c, [sx(eye), sy(r.z)], [sx(eye + (SIGN_Z - r.z) * r.sx * s), sy(SIGN_Z)], '#d1d5a748')
  }
  line(c, [sx(eye), sy(r.z)], [sx(goal), sy(SIGN_Z)], color, 3)
  if (r.z < 0) dot(c, sx(crossing), sy(0), 6, color)
  dot(c, sx(eye), sy(r.z), 5, '#fff4d5')
  const extent = Math.max(r.sx * r.near, 0.14)
  line(c, [sx(eye - extent), sy(nearZ)], [sx(eye + extent), sy(nearZ)], '#8cdafb', 4)
  c.fillStyle = color
  c.fillRect(sx(goal) - 9, sy(SIGN_Z) - 9, 18, 18)
}

export function inspectSign(canvas, source, s, visible) {
  const c = canvas.getContext('2d')
  const w = canvas.width,
    h = canvas.height
  const r = rig({ ...s, view: 'lens' }, s.t)
  const status = region(r, s.side)
  c.fillStyle = '#102d28'
  c.fillRect(0, 0, w, h)
  const center = project(r, [signX(s.side), SIGN_Y, SIGN_Z])
  const key = status.cropped
    ? 'edge'
    : status.blocked
      ? r.z < 0 && r.near > -r.z
        ? 'removed'
        : 'blocked'
      : 'whole'
  if (!visible) {
    sightPlan(c, r, s.side, w, h)
    return { key, live: false }
  }
  const scale = source.width / 2 / r.sx / center.depth
  const zoom = clamp(h / (scale * 0.245), 1, 18)
  const px = center.x * source.width,
    py = center.y * source.height
  c.imageSmoothingEnabled = false
  c.drawImage(
    source,
    Math.round(w / 2 - zoom * px),
    Math.round(h / 2 - zoom * py),
    source.width * zoom,
    source.height * zoom,
  )
  const outside = status.pts.every((p) => p.x > 1) || status.pts.every((p) => p.x < 0)
  if (outside) return { key, live: true, outside }
  // A small reticle at the estimated panel center survives partial occlusion.
  const a = scale * zoom * 0.115
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      const x = w * 0.5 + a * dx,
        y = h * 0.5 + a * dy
      for (const [width, color] of [
        [6, '#0b2222b5'],
        [2.5, '#ffeeaf'],
      ]) {
        line(c, [x, y], [x - 14 * dx, y], color, width)
        line(c, [x, y], [x, y - 14 * dy], color, width)
      }
    }
  return { key, live: true, outside: false }
}
