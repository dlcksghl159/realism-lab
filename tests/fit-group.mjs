/** Independent six-plane checks, using the actual renderer's cropped frustum. */
import assert from 'node:assert/strict'
import { Frustum, PerspectiveCamera, Vector3 } from 'three'
import { fitGroup } from '../skills/realism-lab/scripts/framing.mjs'

function planes({ fov, aspect, near, far, margins }) {
  const camera = new PerspectiveCamera(fov, aspect, near, far)
  const width = 2160 * aspect,
    height = 2160,
    [l, t, r, b] = margins
  camera.setViewOffset(width, height, l * width, t * height, (1 - r - l) * width, (1 - t - b) * height)
  return new Frustum().setFromProjectionMatrix(camera.projectionMatrix).planes
}
function inspect(planes, subjects, eye) {
  let d = Infinity
  const pos = new Vector3(...eye)
  for (const [x, y, z, a = 0] of subjects) {
    const p = new Vector3(x, y, z).sub(pos)
    for (const side of planes) d = Math.min(d, side.distanceToPoint(p) - a)
  }
  return d
}
// Independently solve by intersecting half-spaces in a plane at the tested depth.
// With this projection every side plane constrains just x or just y at fixed z.
function exists(planes, subjects, d) {
  const lo = [-Infinity, -Infinity],
    hi = [Infinity, Infinity]
  for (const [x, y, z, a = 0] of subjects) {
    const p = new Vector3(x, y, z - d)
    for (const side of planes) {
      const available = side.distanceToPoint(p) - a
      const { x: nx, y: ny } = side.normal
      if (nx === 0 && ny === 0) {
        if (available < -1e-7) return false
        continue
      }
      assert(nx === 0 || ny === 0)
      const k = nx === 0 ? 1 : 0,
        n = nx || ny
      if (n < 0) lo[k] = Math.max(lo[k], available / n)
      else hi[k] = Math.min(hi[k], available / n)
      if (lo[k] > hi[k] + 1e-7) return false
    }
  }
  return true
}

let state = 653130
const next = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
const uniform = (a, b) => a + (b - a) * next()
let pass = 0,
  refused = 0,
  worst = 0
for (let i = 0; i < 8192; i++) {
  const count = 1 + Math.floor(next() * 16)
  const depth = [0, 0.00001, 2, 210][i % 4]
  const subjects = Array.from({ length: count }, () => [
    uniform(-5, 5),
    uniform(-3, 3),
    uniform(-depth, depth),
    i % 9 === 0 ? 0 : uniform(0.005, 1.2),
  ])
  const spec = {
    subjects,
    aspect: uniform(0.36, 3.65),
    fov: uniform(18, 127),
    near: uniform(0.04, 1.1),
    far: i % 4 === 3 || i % 19 === 0 ? uniform(4, 282) : 1482,
    margins: [
      uniform(0, i % 3 === 0 ? 0.75 : 0.2),
      uniform(0, 0.31),
      uniform(0, 0.2),
      uniform(0, i % 3 === 2 ? 0.63 : 0.3),
    ],
  }
  const sides = planes(spec),
    fit = fitGroup(spec)
  if (!fit) {
    const maxDepth = Math.min(...subjects.map((q) => q[2] + spec.far - q[3]))
    assert(!exists(sides, subjects, maxDepth))
    refused++
    continue
  }
  const eye = fit.place()
  const wanted = fit.place([777, -982, 3333])
  assert.equal(eye[2], fit.nearest)
  assert.equal(wanted[2], fit.farthest)
  assert(exists(sides, subjects, fit.nearest))
  assert(!exists(sides, subjects, fit.nearest - 0.0001))
  assert(!exists(sides, subjects, fit.farthest + 0.0001))
  for (const camera of [eye, wanted, fit.place([-7, 11, uniform(-2, 60)])])
    worst = Math.min(worst, inspect(sides, subjects, camera))
  pass++
}
assert(worst >= -1e-7)
assert(pass > 5000 && refused > 512)
const base = { subjects: [[1, 1, 1]], aspect: 1, fov: 90, near: 1 }
assert(new Vector3(...fitGroup(base).place()).distanceTo(new Vector3(0, 0, 2)) < 1e-12)
assert.equal(fitGroup(base).farthest, Infinity)
assert.equal(fitGroup({ ...base, subjects: [[0, 0, 0, 3]], far: 3 }), null)
assert(Math.abs(fitGroup({ ...base, subjects: [[0, 0, 0, 6]] }).nearest - 6 * Math.SQRT2) < 1e-12)
for (const bad of [
  { fov: 0 },
  { fov: 180 },
  { fov: NaN },
  { aspect: 0 },
  { near: -1 },
  { far: 1 },
  { far: '5' },
  { subjects: [] },
  { subjects: [[0, 1]] },
  { subjects: [[2, 0, 0, -0.1]] },
  { subjects: [[0, 0, '1']] },
  { margins: [0, 0, 0] },
  { margins: [-0.3, 0, 0, 0] },
  { margins: [0.1, 0.55, 0.1, 0.5] },
])
  assert.throws(() => fitGroup({ ...base, ...bad }), RangeError)
assert.throws(() => fitGroup(base).place([0, 0, Infinity]), RangeError)
console.log({ pass, refused, worst })
