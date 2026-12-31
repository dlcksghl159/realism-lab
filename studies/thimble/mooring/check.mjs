/** No packages or renderer required. Replay the timing and the room's saved samples. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { at, seconds } from './fixtures.mjs'
import { anchorGap, loopSummary } from './local.mjs'

const near = (a, b, eps = 1e-10) => assert(Math.abs(a - b) <= eps, [a, b].join(' vs '))
const origin = { x: 0, y: 0, z: 0 }
const zero = { along: 0, lift: 0, across: 0, distance: 0 }
assert.deepEqual(anchorGap(origin, origin), zero)
const held = loopSummary(Array(6).fill({ ...zero, along: 7 }), 1)
assert.deepEqual(held.net, zero)
assert.equal(held.peak.distance, 7)
assert.equal(held.peak.index, 0)
assert.equal(held.repeat.distance, 0)
assert.equal(held.returns.length, 6)

// An independently moving body on a turning slope. The visual marker follows it
// exactly except for four mm into the board and a drift across the width.
for (const sign of [-1, 1]) {
  const samples = []
  for (let i = 0; i <= 200; i++) {
    const a = i / 4
    const body = { x: 7 * i, y: -i / 5, z: 30 * Math.sin(7 * a) }
    const visual = { x: body.x + 4 * Math.sin(a), y: body.y - 4 * Math.cos(a),
      z: body.z + sign * i / 8 }
    const g = anchorGap(visual, body, a * 180 / Math.PI)
    near(g.along, 0)
    near(g.lift, -4)
    near(g.across, i / 8 * sign)
    samples.push(g)
  }
  const s = loopSummary(samples, 40)
  near(s.repeat.distance, 5)
  near(s.jump.distance, 0.125)
  near(s.net.across, 25 * sign)
  near(s.peak.distance, Math.hypot(4, 25))
  assert.equal(s.peak.index, 200)
}

for (const input of [null, {}, { x: 1, y: 2 }, { ...origin, z: NaN }, { ...origin, x: '1' }]) {
  assert.throws(() => anchorGap(input, origin))
  assert.throws(() => anchorGap(origin, input))
}
assert.throws(() => anchorGap(origin, origin, Infinity))
for (const [g, period] of [[[], 1], [[zero], 1], [[zero, zero], 0], [[zero, zero], 1.5],
  [[zero, zero, zero, zero], 2], [[zero, {}], 1], [[zero, { ...zero, lift: Infinity }], 1]]) {
  assert.throws(() => loopSummary(g, period))
}
for (const config of [{ action: 'Turn' }, { fault: 'other' }, { table: NaN }, { tilt: null },
  { travel: '12' }, { start: Infinity }]) assert.throws(() => at(0, config))
assert.throws(() => at(NaN))
assert.deepEqual(seconds, { Run: 0.4, Rest: 1.6 })
near(at(0, { start: -1 }).draw.phase, 23 / 24)
for (const action of ['Rest', 'Run']) {
  const dt = 2 ** -32
  for (let start = 0; start < 24; start++) {
    const p = t => at(t, { action, start, fault: 'reset' })
    const end = 24 - start
    near(p(end - dt).draw.phase, 1 - dt / 24)
    near(p(end - dt).gap.along, 3 - dt / 8)
    near(p(end).draw.phase, 0)
    near(p(end).gap.along, 0)
    near(p(end + dt).draw.phase, dt / 24)
    near(p(end + dt).gap.along, dt / 8)
  }
}

function rows(name) {
  const bytes = readFileSync(new URL(name, import.meta.url))
  const raw = name.endsWith('.gz') ? gunzipSync(bytes) : bytes
  const [names, ...lines] = raw.toString().trim().split(/\r?\n/)
  const fields = names.split('\t')
  return lines.map(line => {
    const values = line.split('\t')
    assert.equal(values.length, fields.length)
    return Object.fromEntries(fields.map((k, i) => [k, k === 'path' ? values[i] : +values[i]]))
  })
}

const observed = new Map()
for (const r of rows('trace.tsv.gz')) {
  let list = observed.get(r.path)
  if (!list) observed.set(r.path, list = [])
  const point = k => ({ x: r[k + 'X'], y: r[k + 'Y'], z: r[k + 'Z'] ?? 0 })
  assert.equal(list.length, r.sample)
  list.push(anchorGap(point('origin'), point('body'), r.tilt))
}
assert.equal(observed.size, 12)
for (const [key, expected] of [
  ['clean', 0], ['leak', Math.hypot(15, 3)], ['reset', 95 / 96 * Math.hypot(3, 0.6)],
  ['pulse', Math.hypot(6, 1.2)], ['needle', Math.hypot(6, 1.2)], ['pin', 0.7848213],
  ['carrier', 0], ['hidden', Math.hypot(15, 3)], ['copy', 0], ['depth', 15],
  ['ramp', 0], ['flat', 240 * Math.sin(12 * Math.PI / 180)],
]) {
  const samples = observed.get(key)
  assert.equal(samples.length, 481)
  const out = loopSummary(samples, 96)
  near(out.peak.distance, expected, 2e-7)
  if (key === 'reset') assert.equal(out.jump.index, 96)
  if (key === 'needle') assert.equal(out.peak.index, 26)
  if (key === 'leak') {
    out.returns.forEach((p, i) => {
      near(p.along, 3 * i)
      near(p.lift, -0.6 * i)
    })
  }
}

const records = rows('starts.tsv')
assert.equal(records.length, 144)
for (const r of records) {
  if (r.path === 'pin') continue
  const g = Array.from({ length: 481 }, (_, i) => {
    const config = { fault: r.path, start: r.start, table: -i / 16, tilt: -23, travel: i / 8 }
    const { gap, draw } = at(i / 4, config)
    near(draw.phase, ((4 * r.start + i) % 96) / 96)
    if (!r.start) {
      const saved = observed.get(r.path)[i]
      near(gap.along, saved.along, 1e-7)
      near(gap.lift, saved.lift, 1e-7)
    }
    return gap
  })
  const summary = loopSummary(g, 96)
  near(g[0].distance, r.initial, 1e-7)
  for (const k of ['net', 'peak', 'jump', 'repeat']) near(summary[k].distance, r[k], 1e-7)
  near(loopSummary(g.filter((_, i) => !(i % 4)), 24).peak.distance,
    r.path === 'needle' ? 0 : r.path === 'reset' ? 23 / 24 * Math.hypot(3, 0.6) : r.peak, 1e-7)
}
console.log('12 room traces, five wrapper choices at 24 starts, wrap boundaries and rotating supports verified.')
