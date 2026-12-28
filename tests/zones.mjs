/** Independent finite-frustum test. Intersect triples of planes in eye space. */
import { Frustum, PerspectiveCamera, Vector3 } from 'three'
import { fitZones } from '../skills/realism-lab/scripts/framing.mjs'
import assert from 'node:assert/strict'

function limits({ fov, aspect, near, far, groups }) {
  const c = new PerspectiveCamera(fov, aspect, near, far)
  return groups.flatMap(({ margins: [l, t, r, b], subjects }) => {
    c.setViewOffset(
      2048 * aspect,
      2048,
      l * 2048 * aspect,
      t * 2048,
      (1 - l - r) * 2048 * aspect,
      (1 - t - b) * 2048,
    )
    return new Frustum().setFromProjectionMatrix(c.projectionMatrix).planes.map((p) => {
      const limit = Math.min(
        ...subjects.map(([x, y, z, radius = 0]) => p.distanceToPoint(new Vector3(x, y, z)) - radius),
      )
      return { normal: p.normal, limit }
    })
  })
}
const dot = (a, b) => a.normal.dot(b)
const matches = (planes, v) => planes.every((p) => dot(p, v) <= p.limit + 1e-7)
function vertices(planes) {
  const ab = new Vector3(),
    bc = new Vector3(),
    ca = new Vector3(),
    v = new Vector3()
  let min = Infinity,
    max = -Infinity
  for (let i = 0; i < planes.length - 2; i++) {
    const a = planes[i]
    for (let j = i + 1; j < planes.length - 1; j++) {
      const b = planes[j]
      ab.crossVectors(a.normal, b.normal)
      for (let k = j + 1; k < planes.length; k++) {
        const c = planes[k],
          det = dot(c, ab)
        if (Math.abs(det) < 1e-11) continue
        bc.crossVectors(b.normal, c.normal)
        ca.crossVectors(c.normal, a.normal)
        v.copy(ab)
          .multiplyScalar(c.limit)
          .addScaledVector(bc, a.limit)
          .addScaledVector(ca, b.limit)
          .multiplyScalar(1 / det)
        if ((v.z < min || v.z > max) && matches(planes, v)) {
          min = Math.min(min, v.z)
          max = Math.max(max, v.z)
        }
      }
    }
  }
  return min > max ? null : [min, max]
}
const setup = { aspect: 1, fov: 90, near: 0.25 }
function sides(gap) {
  return [
    { margins: [0, 0, 0.5 + gap, 0], subjects: [[-1, 0, 0]] },
    { margins: [0.5 + gap, 0, 0, 0], subjects: [[1, 0, 0]] },
  ]
}
const both = (groups) => fitZones({ ...setup, groups })
const disjoint = both(sides(0.2))
assert(Math.abs(disjoint.nearest - 1) < 1e-10)
assert(Math.abs(disjoint.farthest - 2.5) < 1e-10)
assert.equal(both(sides(0)).farthest, Infinity)
for (const gap of [0.125, 0]) {
  const bad = sides(gap)
  bad[1].subjects = [[-2, 0, 0]]
  assert.equal(both(bad), null)
}
assert.throws(() => both([]))
assert.throws(() => both([{ subjects: [] }]))
assert.throws(() => both(sides(0.5)))
let state = 0x6911625
const rand = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
let present = 0,
  absent = 0,
  upper = 0
for (let i = 0; i < 8192; i++) {
  const groups = Array.from({ length: (i % 2) + 2 }, (_, j) => {
    const horizontal = rand() * (j === 0 ? 0.64 : 0.36),
      vertical = rand() * 0.58
    const margins = [rand() * 0.18, rand() * 0.14, horizontal, vertical]
    if (j % 2) {
      margins.reverse()
    }
    if (i % 9 === 0) margins.splice(0, 4, ...sides((i % 4) * 0.057)[j % 2].margins)
    const subjects = Array.from({ length: Math.ceil(rand() * 4) + 1 }, () => [
      rand() * 3 - 1.5 + (j % 2 ? 1 : -1) * 2,
      rand() * 5 - 2.5,
      (rand() - 0.5) * (i % 23 === 0 ? 48 : 4),
      rand() * 0.6,
    ])
    return { subjects, margins }
  })
  const spec = {
    groups,
    fov: 18 + rand() * 111,
    aspect: 0.38 + rand() * 3.1,
    near: 0.04 + rand() * 0.71,
    far: 2 + rand() * 126,
  }
  const planes = limits(spec),
    extents = vertices(planes),
    solution = fitZones(spec)
  if (!extents) {
    assert.equal(solution, null)
    absent++
    continue
  }
  assert(solution)
  assert(Math.abs(solution.nearest - extents[0]) < 1e-7)
  assert(Math.abs(solution.farthest - extents[1]) < 1e-7)
  const depth = Math.min(...groups.flatMap((q) => q.subjects.map((m) => m[2] + spec.far - m[3])))
  if (solution.farthest < depth - 1e-6) upper++
  for (const eye of [
    solution.place(),
    solution.place([51, -71, 8192]),
    solution.place([0, 0, rand() * 123]),
  ])
    assert(matches(planes, new Vector3(...eye)))
  present++
}
console.log({ present, absent, upper })
assert(present > 3000 && absent > 600 && upper > 50)
