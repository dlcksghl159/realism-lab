/** Paint six original designs on billowing frames. The measured mark stays at the center. */
import { project, focal } from './rig.mjs'

const joins = [
  [256, 460],
  [256, 468],
  [287, 478],
]
const colors = [
  [
    ['#1e3262', '#514c99', '#d4b478'],
    ['#95273d', '#f05e39', '#ffe299'],
  ],
  [
    ['#185942', '#4da872', '#e1de8a'],
    ['#492a7e', '#9362cf', '#ffe79c'],
  ],
  [
    ['#1a466b', '#17a5aa', '#fff4ca'],
    ['#95284a', '#e85959', '#ffdd8d'],
  ],
]
const wind = (t, i) => 3.1 * t + 2.37 * i + 0.25 * Math.sin(4 * t + i)
const turn = (x, y, c, s) => [c * x - s * y, c * y + s * x]
const open = (ctx, path) => {
  ctx.beginPath()
  for (let i = 0; i < path.length; i++) ctx[i ? 'lineTo' : 'moveTo'](...path[i])
}
function stroke(ctx, col, w) {
  ctx.strokeStyle = col
  ctx.lineWidth = w
  ctx.stroke()
}
function patch(ctx, col) {
  ctx.closePath()
  ctx.fillStyle = col
  ctx.fill()
}
function ribbon(ctx, id, palette, knot, length, phase, second) {
  const n = 48
  const left = [],
    right = [],
    spine = [knot]
  const width = length * (second ? 0.021 : 0.038)
  const step = (length * (second ? 1.26 : 1.57)) / n
  // Integrate the tangent so a gust does not change the length of the cloth.
  for (let k = 1; k <= n; k++) {
    const u = (k - 0.5) / n
    const wave = 10.8 * u - phase * 1.16 + (second ? 1.85 : 0)
    const curl = (0.53 + 0.18 * u) * Math.sin(wave) + 0.13 * Math.sin(2.1 * wave + phase)
    const angle = (id === 3 ? 0.78 : 1.02) + 0.21 * (1 - 2 * u) + curl + (second ? -0.21 : 0)
    const last = spine[k - 1]
    spine.push([last[0] + step * Math.cos(angle), last[1] + step * Math.sin(angle)])
  }
  for (let k = 0; k <= n; k++) {
    const a = spine[Math.max(k - 1, 0)],
      b = spine[Math.min(n, k + 1)]
    const r = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const u = k / n
    const thickness = width * (0.6 + 0.4 * Math.cos(15 * u - phase)) * (1 - 0.45 * u)
    const dx = ((b[0] - a[0]) * thickness) / r,
      dy = ((b[1] - a[1]) * thickness) / r
    left.push([spine[k][0] + dy, spine[k][1] - dx])
    right.push([spine[k][0] - dy, spine[k][1] + dx])
  }
  open(ctx, [...left, ...right.slice().reverse()])
  patch(ctx, palette[0])
  stroke(ctx, '#1f2341', Math.max(0.7, length * 0.006))
  open(ctx, [...left, ...spine.slice().reverse()])
  patch(ctx, palette[1])
  open(ctx, left)
  stroke(ctx, palette[2], Math.max(0.6, length * 0.009))
  if (!second) {
    for (const k of [7, 8, 25, 44, 45]) {
      open(ctx, [left[k], right[k], right[k + 1], left[k + 1]])
      patch(ctx, palette[2])
    }
  }
}

export function paintKites(ctx, texture, flight, frame, clear = true) {
  const { width: w, height: h } = ctx.canvas
  if (clear) ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const points = frame.projected
  const order = [0, 1, 2, 3]
    .filter((i) => points[i] && points[i].depth > 1)
    .sort((a, b) => points[b].depth - points[a].depth)
  for (const i of order) {
    const p = points[i]
    const anchor = project(frame.view, [[-14, -12, -8, 15][i], -5, [34, 29, 40, 23][i]])
    if (!anchor) continue
    ctx.beginPath()
    ctx.moveTo(p.x * w, p.y * h)
    ctx.quadraticCurveTo(
      (anchor.x + p.x) * 0.5 * w + 0.009 * w,
      Math.max(p.y, anchor.y) * h,
      anchor.x * w,
      anchor.y * h,
    )
    stroke(ctx, 'rgba(255,224,168,.74)', w * 0.00135)
    stroke(ctx, 'rgba(32,25,56,.74)', w * 0.00056)
  }
  for (const i of order) {
    const p = points[i],
      bolts = i === 3 ? 1 : 0
    if (p.x < -0.6 || p.x > 1.3 || p.y < -0.7 || p.y > 1.3) continue
    const phase = wind(frame.t, i) + flight
    const tilt =
      (i - 1.5) * 0.056 - 0.22 + 0.143 * Math.sin(phase * 0.72) + 0.036 * Math.cos(phase * 2.8)
    const c = Math.cos(tilt),
      s = Math.sin(tilt)
    const size = ([2.04, 2.24, 2.1, 2.45][i] * w * focal) / p.depth
    const sx = size * (0.94 + 0.055 * Math.sin(phase * 0.84))
    const sy = size * (0.957 + 0.035 * Math.cos(phase * 1.35))
    const [kx, ky] = joins[flight]
    const shear = 0.058 * Math.cos(phase)
    const knot = turn((kx / 512 - 0.5 + shear * (ky / 512 - 0.5)) * sx, (ky / 512 - 0.5) * sy, c, s)
    ctx.save()
    ctx.translate(w * p.x, h * p.y)
    const set = colors[flight][bolts]
    ribbon(ctx, i, set, knot, size * 0.74, phase, true)
    ribbon(ctx, i, set, knot, size * 1.01, phase, false)
    ctx.rotate(tilt)
    ctx.transform(sx / 512, 0, (shear * sx) / 512, sy / 512, 0, 0)
    ctx.drawImage(texture, flight * 512, bolts * 512, 512, 512, -256, -256, 512, 512)
    ctx.restore()
  }
  ctx.restore()
}
