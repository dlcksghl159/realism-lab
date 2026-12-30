import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import {
  critical,
  approach,
  alongSegment,
  firstTurn,
} from '../../skills/realism-lab/scripts/response.mjs'

const omega = 16
const hz = 240
const focal = 540
const paths = []
for (const p of [
  [1, 2],
  [-1, 2],
  [1, 4],
  [-1, 4],
])
  for (const q of [
    [2, 3],
    [-2, 3],
    [2, 5],
    [-2, 5],
    [1, 6],
    [-1, 6],
  ])
    for (const vx of [-32, -16, 0, 16, 32])
      for (const vz of [-32, -16, 0, 16, 32]) paths.push({ p, q, v: [vx, vz] })

function track({ p, q, v }, segment) {
  const vel = segment
    ? alongSegment(p, v, q, omega)
    : p.map((x, i) => approach({ x, v: v[i] }, q[i], omega).v)
  const start = p[0] / p[1]
  const end = q[0] / q[1]
  let worst = 0,
    ms = 0,
    reversal = 0,
    prev = start
  for (let i = 1; i <= hz; i++) {
    const [x, z] = p.map((x, j) => critical({ x, v: vel[j] }, q[j], omega, i / hz).x)
    assert(z > 0)
    const delta = focal * Math.max(x / z - Math.max(start, end), Math.min(start, end) - x / z, 0)
    if (delta > worst) {
      worst = delta
      ms = (i * 1000) / hz
    }
    reversal += focal * Math.max(0, Math.sign(end - start) * (prev - x / z))
    prev = x / z
  }
  const fixed = (x) => Number(x.toFixed(5))
  return { worst: fixed(worst), ms: fixed(ms), reversal: fixed(reversal) }
}

const result = { cases: paths.length, focal, hz, omega }
for (const style of ['axis', 'segment']) {
  const summary = { escaped: 0, backwards: 0, peak: 0, example: null }
  for (const row of paths) {
    const { worst, reversal } = track(row, style === 'segment')
    if (worst > 0) summary.escaped++
    if (reversal > 0) summary.backwards++
    summary.peak = Math.max(summary.peak, worst)
  }
  summary.example = track({ p: [1, 2], q: [2, 3], v: [0, 16] }, style === 'segment')
  result[style] = summary
}
assert.equal(result.segment.escaped, 0)
assert.equal(result.segment.backwards, 0)
assert(result.axis.example.worst > 10)
assert.deepEqual(
  alongSegment([1, 2, 4], [8, 8, 8], [4, 3, 2], 4),
  [3, 1, -2].map((d) => d * (16 / 14)),
)
assert.deepEqual(alongSegment([3, 3], [1, -1], [3, 3], 4), [0, 0])
assert.deepEqual(alongSegment([3, 3], [2, 2], [3, 2], 4), [0, 0])
assert.deepEqual(alongSegment([3, 3], [2, -20], [3, 2], 4), [0, -4])
assert.throws(() => alongSegment([], [], [], 4))
assert.throws(() => alongSegment([2, 2], [NaN, 4], [2, 2], 4))
assert.throws(() => critical({ x: 0, v: 0 }, 0, -1, 3))
assert.throws(() => critical({ x: 0, v: 0 }, 0, 1, -1))
assert.throws(() => approach({ x: 2, v: 1 }, Infinity, 1))
assert.equal(firstTurn({ x: 3, v: -6 }, 1, 3), null)
assert.equal(firstTurn({ x: 1, v: 0 }, 1, 3), null)
assert.deepEqual(critical({ x: 2, v: 10 }, 5, 1, 0), { x: 2, v: 10 })
assert.deepEqual(critical({ x: 2, v: 10 }, 5, 1, 999), { x: 5, v: 0 })
const f = new URL('./screen.json', import.meta.url)
const bytes = JSON.stringify(result, null, 2) + '\n'
if (process.argv.includes('--write')) writeFileSync(f, bytes)
else assert.equal(readFileSync(f, 'utf8').replaceAll('\r\n', '\n'), bytes)
console.log(result)
