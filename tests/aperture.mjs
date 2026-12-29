import assert from 'node:assert/strict'
import { schedule } from '../skills/realism-lab/scripts/aperture.mjs'

const close = (v, x) => assert(Math.abs(v - x) < 1e-9, v + ' expected ' + x)
const sum = (a) => a.reduce((s, x) => s + x, 0)
function check(n, t, order = 'separate', turn = 0, jitter = 1) {
  const times = schedule(n, t, { order, turn, jitter })
  const r = [],
    u = [],
    v = [],
    w = [],
    points = []
  assert.equal(times.length, t)
  for (const [i, { fraction, points: group }] of times.entries()) {
    close(fraction, (i + 0.5) / t - 0.5)
    assert.equal(group.length, n / t)
    for (const { x, y, jx, jy } of group) {
      assert(x * x + y * y < 1)
      assert(Math.max(Math.abs(jx), Math.abs(jy)) <= jitter / 2)
      points.push([x, y, jx, jy].join(','))
      r.push(x * x + y * y - 0.5)
      u.push(jx)
      v.push(jy)
      w.push(fraction)
    }
  }
  for (const axis of [r, u, v, w]) close(sum(axis), 0)
  const dot = (a, b) => sum(a.map((x, i) => x * b[i]))
  const correlation = dot(r, w) / Math.sqrt(dot(r, r) * dot(w, w))
  for (const [axis, width] of [
    [r, 1],
    [u, jitter],
    [v, jitter],
  ]) {
    axis.sort((a, b) => a - b)
    for (const [i, x] of axis.entries()) close(x, width * ((i + 0.5) / n - 0.5))
  }
  return { points: points.sort(), correlation }
}
let count = 0
for (const n of [2, 4, 9, 12, 25, 32, 48, 64, 72, 96, 128, 192, 256, 384, 512, 1024, 1536]) {
  for (let t = 1; t <= n; t++) {
    if (n % t) continue
    for (const [turn, j] of [
      [0, 1],
      [0.247, 1],
      [-0.25, 0],
      [0.098, 0.5],
    ]) {
      const a = check(n, t, 'ordered', turn, j),
        b = check(n, t, 'separate', turn, j)
      assert.deepEqual(a.points, b.points)
      if (n >= 192 && t >= 6 && j === 1) {
        assert(a.correlation > 0.98)
        assert(Math.abs(b.correlation) < 0.04)
      }
      if (((n === 192 && t === 24) || (n === 384 && t === 48)) && !turn)
        console.log(n, t, a.correlation.toFixed(5), b.correlation.toFixed(5))
      count += 2 * n
    }
  }
}
assert.deepEqual(schedule(1, 1), [{ fraction: 0, points: [{ x: 0, y: 0, jx: 0, jy: 0 }] }])
assert.deepEqual(schedule(9, 3, { turn: -0.25 }), schedule(9, 3, { turn: 0.75 }))
for (const args of [
  [0, 1],
  [2 ** 33, 1],
  [1, 2],
  [3, 2],
  [2.2, 2],
  [4, -2],
  [3, NaN],
  [5, 1, { turn: NaN }],
  [5, 1, { jitter: -1 }],
  [8, 2, { order: 'x' }],
])
  assert.throws(() => schedule(...args))
console.log(count, 'lens, subpixel and time assignments')
