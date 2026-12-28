/** Use the installed meter against a frozen time series of obstruction masks. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { Exposure } from '../../skills/realism-lab/scripts/exposure.mjs'

const here = (name) => new URL(name, import.meta.url)
const inputs = JSON.parse(gunzipSync(readFileSync(here('shutter.json.gz'))))
const results = []
const duration = 288
const source = new Int32Array(duration)
const events = new Uint8Array(duration)
const refresh = process.argv.includes('--edges')
function run(period, phase, stagger, confirm, delay = -1) {
  const guard = new Exposure({ fullTicks: 36, period, phase, stagger, confirm })
  let first = -1,
    cost = 0,
    extra = 0,
    peak = 0,
    rechecks = 0,
    seen = 0,
    used = 0
  function point(i) {
    const b = 1 << i
    if (used & b) throw Error('Duplicate query')
    used |= b
    cost++
    return !!(seen & b)
  }
  for (let tick = 0; tick < duration; ++tick) {
    seen = source[tick]
    used = 0
    const start = cost
    const data = guard.step(tick, point, delay >= 0 && events[tick - delay] === 1)
    if (data.detected) {
      assert.equal(first, -1)
      first = tick
      if (confirm) assert.equal(used, 511)
    }
    if (cost - start !== data.queries) throw Error('Query count changed')
    if (data.extra) rechecks++
    extra += data.extra
    peak = Math.max(peak, data.queries)
  }
  return [first, cost, extra, peak, rechecks]
}
for (const [name, yaw, tilt, n, clip, size, frames] of inputs) {
  source.fill(0)
  for (let i = 0; i < frames.length; i++) source[i + 37] = frames[i][1]
  events.fill(0)
  events[37] = 1
  events[37 + frames.length] = 1
  if (clip === 'Split') {
    events[37 + Math.floor(n / 2)] = 1
    events[55 + Math.floor(n / 2)] = 1
  }
  const row = []
  for (const period of [1, 3, 6, 12, 24]) {
    for (let phase = 0; phase < period; ++phase) {
      if (refresh) row.push([0, 1, 3, 12].map((delay) => run(period, phase, false, true, delay)))
      else
        row.push([
          run(period, phase, false, false),
          run(period, phase, false, true),
          run(period, phase, true, false),
          run(period, phase, true, true),
        ])
    }
  }
  results.push(row)
}
const dest = here(refresh ? 'refresh-runs.json.gz' : 'notice-runs.json.gz')
const raw = Buffer.from(JSON.stringify(results) + '\n')
if (process.argv.includes('--write')) writeFileSync(dest, gzipSync(raw, { level: 9 }))
assert.ok(gunzipSync(readFileSync(dest)).equals(raw))
console.log(inputs.length, 'clips', results.length * results[0].length * 4, 'meter trials')
