/** A one second oval on a flat board, with an independent clock on its image. */
export const radius = [0.6, 0.17]
export const distance = 1.4
export const scale = 480
export const rate = 24
export const tau = 2 * Math.PI
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const circles = (angle) => (angle < 0 ? angle + tau : angle)
const dot = (u, v) => u[0] * v[0] + u[1] * v[1]

export function oval(yaw = 60, parallel = false) {
  if (!Number.isFinite(yaw) || Math.abs(yaw) > 60)
    throw new RangeError('Turn up to 60 degrees in either direction')
  const angle = (yaw * Math.PI) / 180,
    c = Math.cos(angle),
    s = Math.sin(angle)
  const h = parallel ? 0 : s / distance
  const r = radius[0] * h,
    k = Math.sqrt(1 - r * r)
  const a = (scale * radius[0] * c) / (k * k),
    b = (scale * radius[1]) / k
  const cue = [0.25, 0.25 - Math.asin(r) / tau]
  // x to the right, y up and z out of the board. Image y points down.
  function project(x, y, z = 0) {
    const f = scale / (parallel ? 1 : 1 + (s * x - c * z) / distance)
    return [f * (x * c + z * s), -f * y]
  }
  function image(q) {
    return q === tau || !r ? q : circles(Math.atan2(k * Math.sin(q), Math.cos(q) + r))
  }
  function board(phi) {
    return phi === tau || !r ? phi : circles(Math.atan2(k * Math.sin(phi), Math.cos(phi) - r))
  }
  function point(phi) {
    return [a * (Math.cos(phi) - r), -b * Math.sin(phi)]
  }
  function tangent(phi) {
    return [-a * Math.sin(phi), -b * Math.cos(phi)]
  }

  // A forward ellipse arc reaches its greatest distance to its chord at
  // the midpoint in image angle. Subdivide at reversals of the projection.
  function split(l, u, tolerance = 0.5) {
    if (!(0 <= l && l <= u && u <= tau && tolerance > 1e-6 && Number.isFinite(tolerance)))
      throw new RangeError('Check the image interval and tolerance')
    const cuts = [l]
    let peak = 0
    function visit(left, right, depth) {
      const mid = (left + right) / 2,
        p = point(left),
        q = point(right)
      const v = [q[0] - p[0], q[1] - p[1]]
      if (right - left < Math.PI && dot(v, tangent(left)) > 0 && dot(v, tangent(right)) > 0) {
        const m = point(mid)
        const gap = Math.abs(v[0] * (m[1] - p[1]) - v[1] * (m[0] - p[0])) / Math.hypot(...v)
        if (gap <= tolerance - 1e-9) {
          peak = Math.max(peak, gap)
          cuts.push(right)
          return
        }
      }
      if (depth >= 20) throw Error('Check the scale of this drawing')
      visit(left, mid, depth + 1)
      visit(mid, right, depth + 1)
    }
    if (u - l > 1e-12) visit(l, u, 0)
    else if (u > l) cuts.push(u)
    return { cuts, peak }
  }

  function phase(time, index) {
    const phi = tau * clamp(time, 0, 1)
    return index ? phi : image(phi)
  }

  function run(index, smooth = true, omitted = false, ticks = rate) {
    if (!Number.isInteger(ticks) || ticks < 4 || ticks > 240)
      throw new RangeError('Use 4 to 240 updates per second')
    const samples = [0],
      ink = [0],
      tips = [0]
    let peak = 0
    for (let i = 1; i <= ticks; i++) {
      if (omitted && i === Math.floor(ticks / 2)) continue
      const t = i / ticks,
        end = phase(t, index),
        start = samples.at(-1)
      const section = split(start, end, smooth ? 0.5 : 1e8)
      ink.push(...(smooth ? section.cuts.slice(1) : [end]))
      samples.push(end)
      tips.push(ink.length - 1)
      peak = Math.max(peak, section.peak)
    }
    return { ink, tips, samples, peak }
  }
  return { s, c, h, r, k, a, b, yaw, parallel, project, point, phase, run, split, cue, image, board }
}
