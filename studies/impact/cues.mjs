/** Independently replay every row of the Python timing model. */
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { schedule, sweep, PHASES, RATES, DELAYS, GAPS, LIFETIMES } from '../../docs/timing/model.js'

const file = (name) => readFileSync(new URL(name, import.meta.url))
const { fields, rows } = JSON.parse(gunzipSync(file('cue-runs.json.gz')))
const report = JSON.parse(file('cues.json'))
const combinations = new Set()
const changed = { missed: 0, sent: 0, received: 0, either: 0 }
let largest = 0,
  example
assert.deepEqual(fields, [
  'rate',
  'phase',
  'gap_from_us',
  'lifetime_us',
  'delay_us',
  'visual_lead_us',
  'visible_us',
  'pictures',
  'either_lead_us',
  'press_us',
  'handled_us',
  'press',
  'handled',
])
for (const record of rows) {
  const [rate, phase, gap, life, delay, ...expected] = record
  const params = { rate, phase, gap, life, delay }
  combinations.add(JSON.stringify(params))
  const b = schedule(params)
  assert.deepEqual(
    [b.lead, b.duration, b.pictures, b.either, b.press, b.poll, b.sent, b.received],
    expected,
    JSON.stringify(params),
  )
  assert.ok(b.lead >= b.duration && b.duration >= 0)
  assert.equal(Boolean(b.pictures), b.start !== null)
  assert.equal(b.start === null, b.release === null)
  if (b.start !== null) {
    assert.ok(b.release > b.start && b.duration === Math.min(150000, b.release) - b.start)
    assert.equal(b.press, b.start + delay)
    assert.ok(b.poll >= b.press)
  }
  const exact = schedule(params, true)
  changed.missed += Number(Boolean(b.pictures) !== Boolean(exact.pictures))
  changed.sent += Number(b.sent !== exact.sent)
  changed.received += Number(b.received !== exact.received)
  changed.either += Number(b.either > b.lead !== exact.either > exact.lead)
}
assert.equal(rows.length, RATES.length * PHASES * GAPS.length * LIFETIMES.length * DELAYS.length)
assert.equal(combinations.size, rows.length)
assert.equal(report.traces, rows.length)
assert.equal(report.groups.length * PHASES, rows.length)
for (const row of report.groups) {
  const params = { rate: row.rate, gap: row.gap_from_us, life: row.lifetime_us, delay: row.delay_us }
  const rounded = sweep(params)
  assert.deepEqual(rounded, {
    seen: row.n - row.missing,
    sent: row.timestamp_inside,
    received: row.poll_inside,
    soundEarlier: row.sound_earlier,
  })
  const rational = sweep(params, true)
  const diff = Math.abs(rounded.received - rational.received)
  if (diff > largest) {
    largest = diff
    example = { ...params, rounded, rational }
  }
}
console.log(rows.length, 'traces and', report.groups.length, 'sweeps match the Python picture walk')
console.log('Sensitivity to fractional slots', JSON.stringify({ changed, largest, example }))
const fractions = JSON.parse(
  execFileSync(
    process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    ['-B', '-S', fileURLToPath(new URL('precision.py', import.meta.url)), '--traces'],
    { maxBuffer: 8 << 20 },
  ),
)
assert.equal(fractions.length, rows.length)
for (const [i, row] of fractions.entries()) {
  const [rate, phase, gap, life, delay, ...expected] = row
  assert.deepEqual(rows[i].slice(0, 5), row.slice(0, 5))
  const t = schedule({ rate, phase, gap, life, delay }, true)
  assert.deepEqual(
    [t.start, t.release, t.pictures, t.poll, t.sent === 'inside', t.received === 'inside'],
    expected,
  )
}
console.log(fractions.length, 'rational traces match an independent fraction clock')
