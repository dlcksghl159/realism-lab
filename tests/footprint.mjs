/** An independent point test. No WebGL or package imports required. */
import assert from 'node:assert/strict'
import { warningTriangles } from '../skills/realism-lab/scripts/footprint.mjs'

const sample = {
  origin: [0, 0],
  forward: [0, -1],
  range: 10,
  halfAngle: Math.PI / 4,
  intervals: 12,
  boxes: [
    [-5, -6, -3, -3],
    [1, -8, 3, -5],
    [3, -5, 6, -2],
    [2, 3, 6, 6],
    [-6, 0, -2, 1],
  ],
}

for (const bad of [
  { range: 0 },
  { range: Infinity },
  { origin: [0, Number.NaN] },
  { origin: [-3, -4] },
  { forward: [0, 0] },
  { halfAngle: 0 },
  { halfAngle: 4 },
  { intervals: 1.2 },
  { intervals: 9999 },
  { intervals: 2, halfAngle: Math.PI },
  { boxes: [[0, 1, 2, 1]] },
  {
    boxes: [
      [0, 1, 2, 4],
      [1, 2, 3, 5],
    ],
  },
])
  assert.throws(() => warningTriangles({ ...sample, ...bad }))

const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])

function cast({ origin, range, boxes, forward, halfAngle }, p) {
  const x = p[0] - origin[0]
  const z = p[1] - origin[1]
  const d = Math.hypot(x, z)
  if (d > range) return false
  if (Math.abs(Math.atan2(x * forward[1] - z * forward[0], x * forward[0] + z * forward[1])) > halfAngle)
    return false
  for (const [l, b, r, t] of boxes) {
    const cuts = [
      0,
      1,
      (l - origin[0]) / x,
      (r - origin[0]) / x,
      (b - origin[1]) / z,
      (t - origin[1]) / z,
    ]
      .filter((u) => u >= 0 && u <= 1)
      .sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i++) {
      const u = (cuts[i - 1] + cuts[i]) * 0.5
      const X = origin[0] + u * x,
        Z = origin[1] + u * z
      if (X > l && X < r && Z > b && Z < t) return false
    }
  }
  return true
}

let cases = 0
for (const [x, z] of [
  [0, 0],
  [0.024, 0.5],
  [-0.1, 1.01],
]) {
  for (const halfAngle of [0.219, 1.4, Math.PI / 2, Math.PI]) {
    for (const n of [4, 13, 32]) {
      const options = {
        ...sample,
        origin: [x, z],
        forward: n === 4 ? [0, 1] : [-1.29, n === 13 ? 1 : -0.6],
        halfAngle,
        intervals: n,
      }
      const v = warningTriangles(options)
      assert(v.length > 0 && v.length % 3 === 0)
      for (let i = 0; i < v.length; i += 3) assert(cross(v[i], v[i + 1], v[i + 2]) <= 1e-11)
      for (let j = 0; j < 3600; j++) {
        const a = j * 2.399963229728653
        const r = 0.1 + (10.7 * ((j * 29 + 5) % 3601)) / 3601
        const p = [x + r * Math.cos(a), z + r * Math.sin(a)]
        if (cast(options, p) !== contains(p, r, v, options.range)) {
          assert.fail(JSON.stringify({ options, p, expected: cast(options, p) }))
        }
        cases++
      }
    }
  }
}
function contains(p, d, v, r) {
  if (d > r) return false
  for (let i = 0; i < v.length; i += 3) {
    const a = v[i],
      b = v[i + 1],
      c = v[i + 2]
    if (cross(a, b, c) < -1e-13 && cross(a, b, p) <= 0 && cross(b, c, p) <= 0 && cross(c, a, p) <= 0)
      return true
  }
  return false
}

const full = warningTriangles({ ...sample, halfAngle: Math.PI, intervals: 4, boxes: [] })
assert.equal(full.length, 12)
assert.deepEqual(full[2], full.at(-2))
console.log(cases, 'XZ checks across a partial cone, a half plane and a full turn')
