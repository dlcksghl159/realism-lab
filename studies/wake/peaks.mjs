// Comparing replay with an interior peak on the wrong side of a reversal.
import { readFile, writeFile } from 'node:fs/promises'
import { previous } from './sampled.mjs'
import assert from 'node:assert/strict'
import { buildDeck } from '../../web/wake/deck.mjs'
import { defaultSettings, length, sites, visits } from '../../web/wake/motion.mjs'
import { random } from '../../web/wake/space.mjs'

const firstPass = process.argv.includes('--first-pass')
const ways = {
  finish: [
    [0, 0],
    [7.941, 1],
    [7.984, 0],
  ],
  stop: [
    [0, 0],
    [7.941, 1],
    [7.984, 0],
    [8, 2],
  ],
  same: [
    [0, 0],
    [0.196, 1],
    [0.227, 1],
    [0.293, 1],
    [0.36, 1],
  ],
  reverse: [
    [0, 0],
    [0.14122, 1],
    [0.17323, 0],
    [0.519432, 1],
    [0.60311, 0],
  ],
  corner: [
    [0, 0],
    [0.1033, 1],
    [0.161878, 2],
    [0.302, 0],
    [0.3933, 1],
  ],
  scripted: [],
}
// No generated event falls outside the final eight-second window. Keep
// exactly the microseconds that a share link would preserve.
const gen = random(501172)
for (let k = 0; k < 8; k++) {
  let us = k % 2 ? 7778000 : 124000
  const steps = [[0, 0]]
  for (let j = 0; j < 11; j++) {
    steps.push([us / 1e6, Math.floor(gen() * 3)])
    us += 1000 + Math.floor(gen() * 19000)
  }
  ways['new' + k] = steps
}
// Independent distance check from one interval's starting pose. Use projection
// relative to the new goal and a closed expression in normalized time.
function sweep(deck, omega, events) {
  const first = events.length ? events[0][0] : length
  const schedule = [0, 4]
    .flatMap((base) => visits.map(([t, id]) => [t + base, id]))
    .filter(([s]) => s < first)
    .concat(events)
  const maxima = [0, 0]
  const counts = [0, 0]
  for (let j = 0; j < schedule.length; j++) {
    const [start, id] = schedule[j]
    const end = schedule[j + 1]?.[0] ?? length
    const span = Math.max(
      0,
      end -
        start -
        (j === schedule.length - 1 && events.length > 0
          ? 0
          : firstPass
            ? 1e-6
            : Number.EPSILON * Math.max(1, end)),
    )
    const scene = deck.frame(start, false)
    assert.equal(scene.m1.id, id)
    assert.equal(scene.m2.id, id)
    for (let fixed = 0; fixed <= 1; fixed++) {
      const { p, v } = fixed ? scene.m2 : scene.m1
      const d = p.map((x, k) => x - sites[id][k])
      const w = v.map((x, k) => x / omega + d[k])
      const denom = d.reduce((s, x) => s + x * x, 0)
      for (let k = 0; k <= 2048; k++) {
        const u = (span * omega * k) / 2048
        const e = Math.exp(-u)
        const x = (d[0] + w[0] * u) * e,
          y = (d[1] + w[1] * u) * e,
          z = (d[2] + w[2] * u) * e
        const a = denom ? Math.max(0, Math.min(1, (d[0] * x + d[1] * y + d[2] * z) / denom)) : 0
        const r = Math.hypot(x - a * d[0], y - a * d[1], z - a * d[2])
        if (k % 512 === 0) {
          const sample = deck.frame(start + (span * k) / 2048, false)
          assert.ok(Math.abs(r - sample.errors[fixed]) < 1e-10)
        }
        maxima[fixed] = Math.max(maxima[fixed], r)
        counts[fixed]++
      }
    }
  }
  return [...maxima, ...counts]
}
const table = [
  [
    'schedule',
    'omega',
    'events',
    'samples',
    'rms_mm',
    'grid_mm',
    'previous_mm',
    'end_mm',
    'peak_mm',
    'dense_mm',
    'dense_B_mm',
    'time_s',
    'probes_each',
    'dx_mm',
    'dy_mm',
    'dz_mm',
  ],
]
for (const [name, events] of Object.entries(ways))
  for (let omega = 6; omega <= 30; omega++) {
    const deck = buildDeck(
      { ...defaultSettings, trial: 'marker', omega },
      events,
      null,
      firstPass ? 1e-6 : 0,
    )
    const grid = Math.max(...deck.curve.map((e) => e[0]))
    const old = previous(deck, events, false)
    const ends = previous(deck, events, true)
    const [dense, limited, count, countB] = sweep(deck, omega, events)
    assert.equal(count, countB)
    assert.ok(deck.maxima[0] + 1e-10 >= dense, name)
    assert.ok(limited < 1e-10)
    const scene = deck.frame(deck.at)
    const delta = scene.m1.p.map((x, j) => x - scene.m1.foot[j])
    assert.ok(Math.abs(scene.errors[0] - deck.maxima[0]) < 1e-10)
    const mm = (x) => (1000 * x).toFixed(7)
    table.push([
      name,
      omega,
      events.length,
      deck.curve.length,
      ...[deck.rms[0], grid, old, ends, scene.errors[0], dense, limited].map(mm),
      firstPass ? deck.at.toFixed(10) : String(deck.at),
      count,
      ...delta.map(mm),
    ])
  }
const data = table.map((row) => row.join('\t')).join('\n') + '\n'
const path = new URL(firstPass ? './microsecond.tsv' : './peaks.tsv', import.meta.url)
if (process.argv.includes('--write')) await writeFile(path, data)
else assert.equal(await readFile(path, 'utf8'), data)
console.log('Replayed', table.length - 1, 'schedules with two velocity policies')
