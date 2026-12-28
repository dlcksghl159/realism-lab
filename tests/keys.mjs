import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { retainKeys, rigidErrors } from '../skills/realism-lab/scripts/keys.mjs'
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, String(x) + ' vs ' + y)

assert.deepEqual(
  retainKeys(8, 5, () => 0, [6, 2, 2]),
  [0, 1, 2, 6, 7],
)
assert.deepEqual(
  retainKeys(8, 8, () => 0.01, [3], 0.01),
  [0, 3, 7],
)
assert.deepEqual(
  retainKeys(8, 3, (i) => (i === 6 ? 5 : 2)),
  [0, 6, 7],
)
assert.deepEqual(
  retainKeys(8, 4, (i) => (i === 6 ? 5 : 2), [2]),
  [0, 2, 6, 7],
)
for (const args of [
  [0, 0],
  [2, 3],
  [4, 1],
  [6, 3, () => Infinity],
  [6, 3, () => -1],
  [4, 2, () => 1, [1]],
  [4, 3, () => 1, [-1]],
  [4, 3, () => 1, [], NaN],
]) {
  assert.throws(() => retainKeys(...args), RangeError)
}
function slow(n, budget, score, stop) {
  const keys = [0, n - 1]
  while (keys.length < budget) {
    let max = -1,
      t = -1,
      k
    for (let j = 1; j < keys.length; j++)
      for (let i = keys[j - 1] + 1; i < keys[j]; i++) {
        const x = score(i, keys[j - 1], keys[j])
        if (x > max) {
          max = x
          t = i
          k = j
        }
      }
    if (stop !== null && max <= stop) break
    keys.splice(k, 0, t)
  }
  return keys
}
for (const n of [2, 3, 7, 21, 126])
  for (let budget = 2; budget <= n; budget += 2)
    for (const tol of [null, 0, 3, 8]) {
      const score = (i, a, b) => (i * i + 17 * b + 5 * a) % 11
      assert.deepEqual(retainKeys(n, budget, score, [], tol), slow(n, budget, score, tol))
    }
const I = [0, 0, 0, 1],
  rot = (x) => [0, 0, Math.sin(x * 0.5), Math.cos(x * 0.5)]
const links = [
  { offset: [0, 0, 0], points: [] },
  { offset: [2, 0, 0], points: [[1, 0, 0]] },
]
const q = rigidErrors(
  links,
  [0, 1, 2],
  [
    [I, I],
    [rot(Math.PI / 2), I],
    [I, I],
  ],
)
near(q.angle(1, 0, 2), Math.PI / 2)
near(q.markers(1, 0, 2), Math.sqrt(18))
const same = rigidErrors(
  links,
  [0, 1, 4],
  [
    [I, I],
    [rot(0.2), I],
    [rot(0.8).map((x) => -x), I],
  ],
)
near(same.angle(1, 0, 2), 0)
near(same.markers(1, 0, 2), 0)
for (const args of [
  [[], [0, 1], [[I], [I]]],
  [
    links,
    [1, 1],
    [
      [I, I],
      [I, I],
    ],
  ],
  [links, [0, 1], [[I], [I]]],
  [
    links,
    [0, 1],
    [
      [I, I],
      [I, [0, 0, 0, 0]],
    ],
  ],
])
  assert.throws(() => rigidErrors(...args), RangeError)

// Independent reference with varied axes.
const left = [1, 0, 0],
  right = [0, 1, 0]
function rotations(t) {
  return [left, right, [0, 0, 1]].map((axis, j) =>
    new Quaternion().setFromAxisAngle(new Vector3(...axis), Math.sin(t * t + 0.5 * j) * 2),
  )
}
function probe([a, b, c]) {
  return new Vector3(0.6, 1, 2)
    .applyQuaternion(c)
    .add(new Vector3(0.2, 2.1, 3))
    .applyQuaternion(b)
    .add(new Vector3(2, 0, 0))
    .applyQuaternion(a)
}
const stack = [
  { offset: [0, 0, 0], points: [] },
  { offset: [2, 0, 0], points: [] },
  { offset: [0.2, 2.1, 3], points: [[0.6, 1, 2]] },
]
for (let i = 0; i < 180; i++) {
  const t = i / 60,
    alpha = 0.33
  const values = [t, t + alpha, t + 1].map(rotations)
  const delta = rigidErrors(
    stack,
    [0, alpha, 1],
    values.map((v) => v.map((x) => x.toArray())),
  )
  const trial = values[0].map((v, j) => v.clone().slerp(values[2][j], alpha))
  near(delta.markers(1, 0, 2), probe(trial).distanceTo(probe(values[1])))
  near(delta.angle(1, 0, 2), Math.max(...trial.map((v, j) => v.angleTo(values[1][j]))))
}
console.log('Pinned keys, budget order, early stopping, quaternion arcs and rigid probes passed.')
