import assert from 'node:assert/strict'
import { conform } from '../skills/realism-lab/scripts/conform.mjs'

const cue = (at, id = 'a') => ({ at, id })
const clip = (start = 0, end = 1, source = (t) => t) => ({ start, end, source })
const id = (row) => [row.edit, row.id, row.sample, row.direction]
const sample = [cue(1), cue(0.5, 'b'), cue(0.5, 'c'), cue(0, 'd')]
const edges = conform(sample, [clip(), clip(1, 2, (t) => 2 - t), clip(2, 3, (t) => t - 2)], 10)
assert.deepEqual(edges.map(id), [
  [0, 'd', 0, 1],
  [0, 'b', 5, 1],
  [0, 'c', 5, 1],
  [1, 'a', 10, -1],
  [1, 'b', 15, -1],
  [1, 'c', 15, -1],
  [2, 'd', 20, 1],
  [2, 'b', 25, 1],
  [2, 'c', 25, 1],
])
// The jump skips the event at 1. The following clip resumes after a hold.
assert.deepEqual(conform([cue(1)], [clip(), clip(1.7, 3, (t) => t + 1)]), [])
assert.deepEqual(
  conform([cue(0.99999)], [clip()], 100).map((r) => [r.limited, r.sample]),
  [[true, 99]],
)
assert.equal(conform([cue(0.02)], [clip(0.02, 0.68)], 10)[0].sample, 1)
assert.equal(conform([cue(0.501)], [clip(0.501, 0.79)], 100)[0].sample, 51)
let checks = 0
// Compare to known analytic inverses across linear and nonlinear time.
for (const rate of [25, 44100, 48000, 96000]) {
  for (const direction of [-1, 1]) {
    for (const power of [1, 2, 3, 5]) {
      const u = direction === 1 ? 0 : 1
      const source = (t) => u + direction * ((t - 0.75) / 2.75) ** power
      const cues = Array.from({ length: 305 }, (_, j) => cue((j + 0.37) / 305, 'v' + j))
      const rows = conform(cues, [clip(0.75, 3.5, source)], rate)
      assert.equal(rows.length, cues.length)
      let last = -1
      for (const { edit, id, at, time, sample, direction: sign } of rows) {
        const t = 0.75 + 2.75 * ((at - u) * direction) ** (1 / power)
        assert(Math.abs(time - t) < 1e-12)
        assert(time > last)
        assert(sample / rate >= 0.75 && sample / rate < 3.5)
        assert(Math.abs(sample / rate - t) < 1 / rate + 1e-10)
        assert.equal(at, cues[Number(id.slice(1))].at)
        assert.equal(edit, 0)
        assert.equal(sign, direction)
        last = time
        checks++
      }
    }
  }
  for (let i = 1; i <= 512; i++) {
    const start = i / rate
    const rows = conform([cue(start)], [clip(start, (i + 1) / rate)], rate)
    assert.equal(rows[0].sample, i)
    checks++
  }
}
for (const args of [
  [[], [], 0],
  [null, []],
  [[], null],
  [[cue(2), cue(2)], []],
  [[cue(0, '')], []],
  [[cue(NaN)], []],
  [[], [clip(-1)]],
  [[], [clip(1)]],
  [[], [clip(), clip(0.9, 2)]],
  [[], [clip(0, 0.00002)], 0.25],
  [[], [clip(0.01, 0.02)], 10],
  [[], [clip(0, 1, () => NaN)]],
  [[], [clip(0, 1, () => 4)]],
  [[], [clip(0, 1, (t) => Math.cos(t * 4))]],
  [[], [clip(0, 1, (t) => (t === 0.5 ? Infinity : t))]],
  [[], [clip(0, 1, null)]],
  [[], [clip(0, 1e15)]],
])
  assert.throws(() => conform(...args), RangeError)
console.log(
  checks,
  'linear, ramp, reverse and exact boundary cues, repeated passages, cuts and bad inputs',
)
