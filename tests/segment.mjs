// Independent closed-form sweep for squared distance to a finite segment.
// No scene, sampling clock or learned constants.
import assert from 'node:assert/strict'
import { alongSegment, segmentTimes } from '../skills/realism-lab/scripts/response.mjs'
let seed = 182001
const unit = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function checkCase(start, velocity, goal, omega, duration, constrained = false) {
  const samples = segmentTimes(start, velocity, goal, omega, duration)
  assert.equal(samples[0], 0)
  assert.equal(samples.at(-1), duration)
  assert.ok(samples.every((t, j) => Number.isFinite(t) && (!j || t > samples[j - 1])))
  const n = start.length,
    d = goal.map((x, j) => x - start[j])
  const size = d.reduce((s, x) => s + x * x, 0)
  const w = velocity.map((v, j) => v - omega * d[j])
  const q = new Float64Array(n)
  function squared(t) {
    const k = Math.exp(-omega * t)
    let dot = 0,
      out = 0
    for (let j = 0; j < n; j++) {
      q[j] = d[j] + (w[j] * t - d[j]) * k
      dot += q[j] * d[j]
    }
    const f = size === 0 ? 0 : Math.min(1, Math.max(0, dot / size))
    for (let j = 0; j < n; j++) out += (q[j] - f * d[j]) ** 2
    return out
  }
  const candidate = Math.sqrt(Math.max(...samples.map(squared)))
  const scale = Math.max(Math.sqrt(size), Math.hypot(...velocity) / omega, 1)
  let largest = 0
  for (let j = 0; j <= 1024; j++) {
    const t = j / 1024
    largest = Math.max(largest, squared(duration * t), squared(duration * t ** 3))
  }
  if (constrained) assert.ok(candidate < 1e-10 * scale)
  assert.ok(
    Math.sqrt(largest) <= candidate + 1e-10 * scale,
    JSON.stringify({
      start,
      velocity,
      goal,
      omega,
      duration,
      samples,
      candidate,
      largest: Math.sqrt(largest),
    }),
  )
  return candidate
}
assert.equal(checkCase([0, 0], [0, 0], [1, 0], 2, 1), 0)
assert.equal(checkCase([0, 0], [0, 0], [0, 0], 2, 0), 0)
for (const [v, x, t] of [
  [-5, 1, 5 / 14],
  [5, 1, 5 / 6],
  [2, 0, 0.5],
]) {
  const times = segmentTimes([0, 0], [v, 0], [x, 0], 2, 1)
  assert.ok(times.some((z) => Math.abs(z - t) < 1e-10))
}
for (const test of [
  [[], [], [], 1, 1],
  [[0, 0], [1, 2], [1], 1, 1],
  [[0, 0], [1, 2], [1, 1], -1, 1],
  [[0, 0], [1, 2], [1, 1], 1, -1],
  [[0, 0], [1, 2], [1, 1], Infinity, 1],
  [[0, 0], [1, 2], [NaN, 1], 1, 1],
  [[1e200, 0], [1, 2], [0, 1], 1, 1],
])
  assert.throws(() => segmentTimes(...test), RangeError)

for (let i = 0; i < 8192; i++) {
  const n = 2 + (i % 2)
  const vector = () => Array.from({ length: n }, () => unit() * 2 - 1)
  const omega = 10 ** (3 * unit() - 1)
  const ht = 10 ** (6 * unit() - 4)
  const length = 10 ** (5 * unit() - 4)
  const speed = 10 ** (6 * unit() - 3)
  const start = vector(),
    target = vector().map((x, j) => start[j] + (i % 17 ? x * length : 0))
  const velocity = vector().map((x) => x * speed)
  if (i % 9 === 0)
    for (let j = 0; j < n; j++)
      velocity[j] = (target[j] - start[j]) * omega * (i % 18 === 0 ? -6 : 1.01)
  checkCase(start, velocity, target, omega, ht / omega)
  checkCase(start, alongSegment(start, velocity, target, omega), target, omega, ht / omega, true)
}
console.log('Segment peaks held over dense probes on 8,192 free and 8,192 constrained moves')
