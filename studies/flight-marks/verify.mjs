// Cross-checks independent of the production projection and interval operations.
import assert from "node:assert/strict"
import {ink, palette, project, gap} from "./stage.mjs"
import {inverse} from "./clocks.mjs"

function close(a, b, message) {
  if (a !== b && !(Math.abs(a - b) <= 1e-7)) throw Error(message + " " + a + " vs " + b)
}

function angles(view, g) {
  if (view === "Flat") return [-24 * (g + 2), -24 * g, 24]
  const x = -1 - g, z = 20 + 1.5 * g
  const theta = Math.atan2(x, z), alpha = Math.asin(1 / Math.hypot(x, z))
  return [480 * Math.tan(theta - alpha), 480 * Math.tan(theta + alpha), 480 * Math.tan(Math.asin(1 / z))]
}

// Directly intersect rays through sample centres with the sphere. Separately
// reconstruct the paint mask from angular silhouettes at candidate extrema.
function checkFrame(frame, shot, age, style, obs, camera) {
  const {width, view, direction, shift} = camera
  const factor = 640 / width
  const G = t => shot.s + shot.v * (t <= shot.b ? t : 1.75 * shot.b - 0.75 * t)
  const g = G(age)
  close(gap(shot, age), g, "motion")
  const [l, r, h] = angles(view, g)
  const actual = project(view, g)
  close(actual.L, l, "left tangent")
  close(actual.R, r, "right tangent")
  close(actual.h, h, "height")
  close(inverse(view, l, true), g, "rear inverse")
  close(inverse(view, r), g, "front inverse")
  const end = style === "Reset" && shot.b >= age ? Math.min(shot.b, age + 0.1) : age + 0.1
  const far = G(Math.max(age, Math.min(shot.b, end)))
  const left = angles(view, far)[0], right = angles(view, Math.min(g, G(end)))[1]
  assert.ok(G(end) > 0 && g > 0)
  const x0 = -1 - g, z = 20 + 1.5 * g, q = x0 * x0 + z * z - 1
  const gate = width * 0.75 + shift
  const first = Math.floor(gate + left / factor) - 2, last = Math.ceil(gate + right / factor) + 2
  const limit = Math.ceil(h / factor) + 1
  let lo = Infinity, hi = -Infinity, tail = Infinity, ahead = -Infinity
  for (let row = -limit; row <= limit; ++row) {
    const y = row * factor
    const k = Math.abs(y / h)
    const line = (style === "Solid" && k <= 0.56 + 1e-10) ||
      (style !== "Bare" && (Math.abs(k - 0.5) <= 0.06 + 1e-10 ||
        (style !== "Two" && (k <= 0.06 + 1e-10 || Math.abs(k - 0.25) <= 0.06 + 1e-10))))
    for (let column = first; column <= last; ++column) {
      const x = (column + 0.5 - gate) * factor
      const disc = view === "Flat" ? 576 - (x - x0 * 24) ** 2 - y * y :
        (x * x0 / 480 + z) ** 2 - q * (1 + (x * x + y * y) / 230400)
      const cut = style === "Cut" && (age > shot.b ? x > r - 0.3 * (r - l) + 1e-10 : x < l + 0.3 * (r - l) - 1e-10)
      const body = disc >= -1e-10 && !cut
      const mark = !body && line && x >= left - 1e-10 && x <= right + 1e-10
      const index = (frame.mid + row) * width + (direction === 1 ? column : width - 1 - column)
      const id = frame.pixels[index]
      if ((id < ink) !== body || (id === ink) !== mark)
        throw Error(JSON.stringify({camera, shot, age, style, row, column, x, y, disc, id, body, mark}))
      if (body && row === 0) {
        lo = Math.min(lo, x)
        hi = Math.max(hi, x)
      }
      if (mark) {
        tail = Math.min(tail, x)
        ahead = Math.max(ahead, x)
      }
    }
  }
  close(inverse(view, hi), obs.rim.hi, "observed rim")
  close(inverse(view, hi + factor), obs.rim.lo, "adjacent centre")
  if (age !== 0) return
  close(Math.max(0, (ahead - hi) / factor), obs.advance, "ink advance")
  assert.equal(!!obs.stripe, tail < lo)
  if (obs.stripe) {
    close(inverse(view, tail, true), obs.stripe.lo, "ink start")
    close(inverse(view, tail - factor, true), obs.stripe.hi, "ink neighbour")
  }
}

// Geometric alternative to pairwise speed constraints. Clip a convex polygon in
// (present gap, speed) space by each observed band and inspect every vertex.
function polygon(rows) {
  if (rows.length === 1) return [0, Infinity]
  const maxG = rows[0].hi, maxV = Math.min(...rows.filter(o => o.age > 0).map(o => o.hi / o.age))
  let corners = [[0, 0], [maxG, 0], [maxG, maxV], [0, maxV]]
  for (const row of rows) {
    for (const sign of [1, -1]) {
      const level = ([g, v]) => sign * (g + row.age * v - (sign === 1 ? row.hi : row.lo))
      const next = []
      let last = corners.at(-1), before = level(last)
      for (const point of corners) {
        const now = level(point)
        if (before * now < 0) {
          const k = before / (before - now)
          next.push([last[0] + k * (point[0] - last[0]), last[1] + k * (point[1] - last[1])])
        }
        if (now <= 1e-11) next.push(point)
        last = point
        before = now
      }
      if (!next.length) return null
      corners = next
    }
  }
  if (corners.every(([, v]) => v <= 1e-10)) return null
  const times = corners.map(([g, v]) => v < 1e-10 ? Infinity : 1000 * g / v)
  return [Math.min(...times), Math.max(...times)]
}

// Alternative least squares via the sum over all pairs.
function differenceFit(rows) {
  let num = 0, den = 0
  const data = rows.map(r => [r.age, (r.hi + r.lo) / 2])
  for (const [x, y] of data) for (const [t, z] of data) {
    num += (t - x) * (z - y)
    den += (t - x) ** 2
  }
  if (!den || num <= 0) return null
  const approx = data.reduce((sum, [x, y]) => sum + y * den / num - x, 0) / data.length
  return approx < 0 ? null : 1000 * approx
}

function checkReading(obs, result) {
  const rows = obs.map(o => o.rim)
  close(differenceFit(rows) ?? Infinity, result.Fit.ms ?? Infinity, "fit")
  let band = null
  while (!(band = polygon(rows))) rows.pop()
  assert.equal(rows.length, result.kept)
  const {stripe, advance} = obs[0]
  const other = stripe && advance === 0 ? polygon([...rows, stripe]) : null
  assert.equal(!!other, result.reason === "used")
  for (const [actual, [low, high]] of [[result.Rim, band], [result.Ink, other ?? band]]) {
    close(actual.early, low, "early")
    close(actual.late, high, "late")
    close(actual.ms ?? Infinity, (low + high) / 2, "interval midpoint")
  }
}

export function verifier() {
  assert.equal(new Set(palette).size, palette.length)
  for (const view of ["Flat", "Depth"]) {
    close(angles(view, 0)[1], 0, "first touch")
    close(project(view, 0).R, 0, "contact")
  }
  let frames = 0, triples = 0
  const visitor = {
    frame(...args) { checkFrame(...args); ++frames },
    prediction(obs, result) { checkReading(obs, result); ++triples },
  }
  return {visitor, summary: () => ({frames, triples})}
}
