/** Compare the dependency-free pose helper with independent Three matrix products. */
import assert from 'node:assert/strict'
import { Quaternion, Vector3, Matrix4 } from 'three'
import { skinErrors, retainKeys } from '../skills/realism-lab/scripts/keys.mjs'
const close = (a, b) => assert(Math.abs(a - b) < 2e-10, 'Expected ' + a + ' near ' + b)
const unit = { p: [0, 0, 0], q: [0, 0, 0, 1] },
  point = [1, 0, 0]
const poses = [[unit], [{ ...unit, p: [1, 0, 0] }], [unit]]
const mark = { point, weight: 1, joint: 0 }
const trial = (p = [-1], z = [[mark]], t = [0, 1, 2], f = poses) => skinErrors(p, z, t, f)
for (const p of [[0], [-3], [], [0.5], [1, -1], Array(1)]) assert.throws(() => trial(p), RangeError)
for (const t of [[0, 1, 1], [1, 0, 2], [NaN, 0, 1], [-1e308, 0, 1e308], Array(3)])
  assert.throws(() => trial(undefined, undefined, t), RangeError)
for (const m of [
  { weight: 0.3 },
  { weight: -1 },
  { joint: 1 },
  { point: [1, 2] },
  { joint: 0.1 },
  { point: [1, 0, Infinity] },
])
  assert.throws(() => trial([-1], [[{ ...mark, ...m }]]), RangeError)
for (const q of [[0, 0, 0, 0], [1, 0], null, Array(4)])
  assert.throws(() => trial([-1], [[mark]], [0, 1], [[unit], [{ ...unit, q }]]), RangeError)
const basic = trial()
assert.deepEqual(retainKeys(3, 3, basic.markers, [], 0.1), [0, 1, 2])
basic.at(1)[0][0] = 1000
close(basic.markers(1, 0, 2), 1)
assert.throws(() => basic.at(3), RangeError)
assert.throws(() => basic.between(0, 1, 1.5), RangeError)
assert.throws(() => basic.errors(1, 2, 0), RangeError)

let seed = 72411
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
function randomVector() {
  return new Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1)
}
const randTransform = () => ({
  p: randomVector().toArray(),
  q: new Quaternion().setFromAxisAngle(randomVector().normalize(), rand() * Math.PI * 2).toArray(),
})
const v = (a) => new Vector3(...a),
  q = (a) => new Quaternion(...a)
const id = new Vector3(1, 1, 1)
for (let repeat = 0; repeat < 180; repeat++) {
  const parents = [-1, 0, 1, 1, 0, 4, 5, -1, 7]
  const rows = Array.from({ length: 3 }, () => parents.map(randTransform))
  const marks = Array.from({ length: 13 }, () => {
    const row = Array.from({ length: 1 + Math.floor(rand() * 4) }, () => ({
      joint: Math.floor(rand() * parents.length),
      point: randomVector().toArray(),
      weight: rand(),
    }))
    const sum = row.reduce((s, h) => s + h.weight, 0)
    return row.map((h) => ({ ...h, weight: h.weight / sum }))
  })
  const u = 0.1 + rand() * 0.8
  const test = skinErrors(parents, marks, [0, u, 1], rows)
  function at(row, end = row, t = 0) {
    const solved = []
    for (const [i, p] of parents.entries()) {
      const a = row[i],
        b = end[i]
      const matrix = new Matrix4().compose(v(a.p).lerp(v(b.p), t), q(a.q).slerp(q(b.q), t), id)
      if (p >= 0) matrix.premultiply(solved[p])
      solved.push(matrix)
    }
    return marks.map((group) =>
      group.reduce(
        (s, m) => s.addScaledVector(v(m.point).applyMatrix4(solved[m.joint]), m.weight),
        new Vector3(),
      ),
    )
  }
  const a = at(rows[0], rows[2], u),
    b = at(rows[1])
  const expected = a.map((x, i) => x.distanceTo(b[i]))
  close(test.markers(1, 0, 2), Math.max(...expected))
  test.errors(1, 0, 2).forEach((err, i) => close(err, expected[i]))
  test.between(0, 2, u).forEach((p, i) => close(v(p).distanceTo(a[i]), 0))
}
console.log(
  'Skinned probes match 2,340 independent matrix checks, including blended points and split roots.',
)
