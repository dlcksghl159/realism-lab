/** Step through a single exchange and compare complete rows to the direct reader. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { FightClock, Reply } from '../../skills/realism-lab/scripts/hitstop.mjs'

const T = 768
const second = 92160
const holds = [0, 2, 4, 6, 9, 12]
const recovery = [4, 10, 16]
const policies = ['wall', 'action', 'discard', 'bounded']
const spans = [4, 10, 16]
const offsets = [0, 50, 100, 150, 200]
const rates = [24, 30, 60, 90, 120, 144]
const config = { T, second, holds, recovery, policies, spans, offsets, rates }
const cache = new Map()
const result = { config, delivery: [], presentation: [], attempt: [] }

function respond(h, r, b, q) {
  if (q === null) return [-4, -4, -4, -4]
  const k = [h, r, b, q].join(',')
  if (cache.has(k)) return cache.get(k)
  const row = []
  for (const mode of policies) {
    const clock = new FightClock(-14)
    const slot = new Reply(b, mode, 4)
    let outcome = -2
    let count = 0
    while (clock.action < r + 11) {
      const changes = clock.advance()
      if (clock.wall === 0) clock.hold(h)
      if (clock.wall === q) outcome = slot.put(clock, 0) ? -1 : -3
      const accepted = slot.take(clock, changes && clock.action >= r)
      if (accepted) {
        assert.equal(accepted.value, 0)
        assert.equal(accepted.wall, q)
        assert.equal(count++, 0)
        outcome = clock.wall
      }
    }
    assert.equal(slot.pending, null)
    row.push(outcome)
  }
  cache.set(k, row)
  return row
}

// Contact pose and a possible forced frame, in integer units since the event.
function present(h, rate, phase, gap) {
  const period = second / rate
  const clock = new FightClock()
  clock.hold(h)
  let removed = 0
  const kept = []
  let frames = 0
  let skipped = 0
  for (let at = (phase * period) / 128; at < second / 2; at += period) {
    if (gap && removed < 3 && (gap === 1 || at >= second / 4)) {
      removed++
      continue
    }
    while ((clock.wall + 1) * T <= at) clock.advance()
    if (kept.length < 2) kept.push(at)
    if (!clock.action) frames++
    else if (kept.length === 1) skipped = clock.action
  }
  assert.equal(removed, gap ? 3 : 0)
  const [first, next] = kept
  const masked = []
  for (const r of recovery) {
    let n = 0
    if (!frames) {
      for (let at = first; at < next; at++) {
        const state = Math.floor(at / T) - h
        if (state >= r && state < r + 12) n++
      }
    }
    masked.push(n)
  }
  return [first, next, frames, skipped, ...masked]
}

// Round up by finding the first eligible slot. Inputs stay on the integer grid.
function quantize(at) {
  let q = -14
  while (q * T < at) q++
  return q
}
for (const h of holds) {
  for (const r of recovery)
    for (const b of spans)
      for (let i = -12; i < 36; i++)
        for (let d = -1; d <= 1; d++) {
          const at = i * T + d
          const q = quantize(at)
          result.delivery.push([h, r, b, at, q, ...respond(h, r, b, q)])
        }
  for (const rate of rates)
    for (let phase = 0; phase < 128; phase++)
      for (let gap = 0; gap < 3; gap++) {
        const exposure = present(h, rate, phase, gap)
        const source = result.presentation.push([h, rate, phase, gap, ...exposure]) - 1
        for (const r of recovery)
          for (const ms of offsets)
            for (const pose of [0, 1]) {
              const q = pose && !exposure[2] ? null : quantize(exposure[0] + (ms * second) / 1000)
              result.attempt.push([source, r, ms, pose, q, ...respond(h, r, 10, q)])
            }
      }
}

const file = new URL('tempo-rows.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(JSON.stringify(result), { level: 9 }))
const prior = JSON.parse(gunzipSync(readFileSync(file)))
assert.deepEqual(result.config, prior.config)
for (const name of ['delivery', 'presentation', 'attempt']) {
  const a = result[name],
    b = prior[name]
  assert.equal(a.length, b.length)
  for (const [i, row] of a.entries()) assert.deepEqual(row, b[i])
  console.log(name, a.length)
}
