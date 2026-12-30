// Run with Node. Use --write when intentionally changing the stored fixtures.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { critical, approach, firstTurn } from '../../skills/realism-lab/scripts/response.mjs'

const stationary = { x: 0, v: 0 }
const fixed = (n) => Number(n.toFixed(6))
const mistake = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.v - b.v))
const outside = (value, a, b) => Math.max(0, value - Math.max(a, b), Math.min(a, b) - value)
function beyond(s, goal, omega) {
  const flip = firstTurn(s, goal, omega)
  return flip ? outside(flip.x, s.x, goal) : 0
}
const apply = {
  carry: (s) => s,
  reset: (s) => ({ x: s.x, v: 0 }),
  limit: approach,
}

// Scalar highlight walks 240 design pixels, then changes its destination.
// Every case shares the same incoming pose and velocity across policies.
const totals = {}
let comparisons = 0,
  splits = 0,
  worst = 0
for (const key of Object.keys(apply)) {
  let count = 0,
    outsideBand = 0,
    cut = 0,
    maxDistance = 0,
    totalDistance = 0,
    totalCut = 0,
    worstCut = 0
  for (const omega of [8, 12, 16, 20, 26, 32])
    for (const ms of [8, 16, 24, 32, 40, 56, 80, 112, 144, 192, 256, 352])
      for (const x of [-240, -96, 0, 48, 96, 144, 192, 288, 336, 480])
        for (const side of [-1, 1]) {
          const s = critical(stationary, side * 240, omega, ms / 1000)
          const goal = x * side
          const next = apply[key](s, goal, omega)
          const dv = Math.abs(next.v - s.v)
          const distance = beyond(next, goal, omega)
          assert.equal(next.x, s.x)
          if (dv > 1e-8) cut++
          if (distance > 1e-8) outsideBand++
          totalCut += dv
          totalDistance += distance
          maxDistance = Math.max(maxDistance, distance)
          worstCut = Math.max(worstCut, dv)
          // Check the analytic turn against samples that do not include it.
          let previous = next
          for (let k = 1; k <= 256; k++) {
            const sample = critical(next, goal, omega, k / (16 * omega))
            assert(outside(sample.x, s.x, goal) <= distance + 1e-8)
            if (key !== 'carry') assert(Math.abs(sample.x - goal) <= Math.abs(previous.x - goal) + 1e-8)
            previous = sample
            comparisons++
          }
          // These are integration subdivisions. Event time remains exact.
          const end = critical(next, goal, omega, 0.28)
          for (const hz of [24, 30, 50, 60, 90, 120, 144]) {
            let mixed = next,
              t = 0
            for (let i = 1; t < 0.28; i++) {
              const stop = Math.min(0.28, i / hz)
              mixed = critical(mixed, goal, omega, stop - t)
              t = stop
            }
            worst = Math.max(worst, mistake(mixed, end))
            splits++
          }
          count++
        }
  totals[key] = {
    count,
    outsideBand,
    cut,
    meanOutsidePx: fixed(totalDistance / count),
    maxOutsidePx: fixed(maxDistance),
    meanCutPxPerSecond: fixed(totalCut / count),
    maxCutPxPerSecond: fixed(worstCut),
  }
}
assert.equal(totals.limit.outsideBand, 0)
assert.equal(totals.reset.outsideBand, 0)
assert.equal(totals.carry.cut, 0)
assert(totals.limit.cut < totals.reset.cut)
assert(worst < 1e-8)
const incoming = critical(stationary, 240, 16, 0.08)
const examples = [0, 96, 144, 320].map((goal) => {
  const flip = firstTurn(incoming, goal, 16)
  return {
    goal,
    x: fixed(incoming.x),
    speed: fixed(incoming.v),
    turnMs: flip ? fixed(flip.seconds * 1000) : null,
    turnX: flip ? fixed(flip.x) : null,
    boundedSpeed: fixed(approach(incoming, goal, 16).v),
  }
})

// Adversarial control. Round the actual retarget to the next render sample.
function reschedule(hz) {
  const q = (t) => Math.ceil(t * hz - 1e-9) / hz
  const tail = (t, ms, goal) => {
    const s = critical(stationary, 240, 16, t)
    return critical(s, goal, 16, 0.001 * ms + 0.05 - t)
  }
  let count = 0,
    peak = 0,
    sum = 0
  for (const goal of [0, 96, 144, 320])
    for (let ms = 1; ms <= 300; ms++) {
      const x = tail(ms / 1000, ms, goal).x
      const y = tail(q(ms / 1000), ms, goal).x
      const delta = Math.abs(x - y)
      sum += delta
      count++
      peak = Math.max(peak, delta)
    }
  return { hz, count, meanPx: fixed(sum / count), peakPx: fixed(peak) }
}
const delays = [24, 30, 50, 60, 90, 120, 144].map(reschedule)
const output = JSON.stringify({ totals, comparisons, splits, examples, delays }, null, 2) + '\n'
const file = new URL('./results.json', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, output)
else assert.equal(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), output)
console.log(comparisons, 'positions,', splits, 'splits, max split discrepancy', worst)
console.log(totals)
