/** Score attribution on an ideal display grid. See input-plan.md. No hardware timings. */
import { strict as assert } from 'node:assert'
import { writeFile, readFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { Meter, Shot, cutoff, emitted, recipes, wait } from '../../web/bar/shot.js'
import { ActionClock } from '../../skills/realism-lab/scripts/input.mjs'

const rates = [24, 30, 60, 90, 120, 144],
  delays = [
    [0, 0],
    [8, 8],
    [0, 48],
    [120, 0],
    [12, 310],
  ]
const offsets = [-0.5, 0.5, -3, 3, -18, 18, -65, 65]
const policies = ['grid', 'handler', 'stamp', 'round1', 'round2', 'round100']
const origin = 1000
const phases = 96
function stopAt(amount) {
  let a = wait,
    b = cutoff
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2
    if (emitted(m - wait) < amount) a = m
    else b = m
  }
  return 500 * (a + b)
}
const windows = recipes.map(({ target, tolerance }) => [
  stopAt(target - tolerance),
  stopAt(target + tolerance),
])
function group() {
  return { dt: [], dv: [], falseWins: 0, falseLosses: 0, pass: 0 }
}
function add(g, dt, dv, pass, expect) {
  g.dt.push(Math.abs(dt))
  g.dv.push(Math.abs(dv))
  g.pass += Number(expect)
  if (pass && !expect) g.falseWins++
  if (!pass && expect) g.falseLosses++
}
function stats(values) {
  values.sort((a, b) => a - b)
  return [0.5, 0.95, 1].map((p) => Number(values[Math.ceil(p * values.length) - 1].toFixed(8)))
}
function summary(g) {
  const flips = g.falseWins + g.falseLosses
  return {
    n: g.dt.length,
    expectedWins: g.pass,
    flips,
    falseWins: g.falseWins,
    falseLosses: g.falseLosses,
    ms: stats(g.dt),
    ml: stats(g.dv),
  }
}
function replay(policy) {
  const all = group(),
    hz = rates.map(group),
    queue = delays.map(group),
    side = recipes.map(group)
  const stamp = policy === 'stamp'
  const handler = policy === 'handler'
  const grid = policy === 'grid'
  const quantum = Number(policy.slice(5))
  const byDelay = () => delays.map(group)
  const cross = rates.map(byDelay)
  const shot = new Shot()
  let worst = null
  for (const [r, edges] of windows.entries())
    for (const [e, edge] of edges.entries())
      for (const dx of offsets) {
        const desired = edge + dx
        const expected = emitted(desired * 0.001 - wait)
        const pass = Math.abs(expected - recipes[r].target) <= recipes[r].tolerance
        assert.equal(pass, e === 0 ? dx > 0 : dx < 0)
        for (const [h, rate] of rates.entries()) {
          const period = 1000 / rate
          const ceil = (t) => origin + period * Math.ceil((t - origin) / period)
          for (let i = 0; i < phases; i++) {
            const a = origin + (period * (i + 0.5)) / phases,
              b = a + desired
            for (const [j, [p, q]] of delays.entries()) {
              const start = a + p,
                end = b + q
              const times = grid
                ? [ceil(start), ceil(end)]
                : handler
                  ? [start, end]
                  : stamp
                    ? [a, b]
                    : [Math.round(a / quantum) * quantum, Math.round(b / quantum) * quantum]
              const now = [Math.max(start, times[0]), Math.max(end, times[1])]
              shot.reset(r)
              const m = new Meter(shot)
              const first = m.press(times[0], now[0])
              assert.ok(first)
              // Sample once just before processing the stop, even if the display ran ahead.
              m.frame(now[1])
              const last = m.press(times[1], now[1])
              assert.ok(last)
              m.frame(now[1] + 1100)
              assert.equal(shot.state.phase, 'done')
              const dt = last.time - first.time - desired
              const dv = (shot.state.amount - expected) * 0.001
              if (!worst || Math.abs(dv) > worst.ml + 1e-10)
                worst = { ml: Math.abs(dv), rate, delay: j, order: r + 1, edge: e, phase: i, offset: dx }
              for (const g of [all, hz[h], queue[j], side[r], cross[h][j]])
                add(g, dt, dv, shot.pass, pass)
            }
          }
        }
      }
  const a = summary(all)
  assert.equal(a.n, 3 * 2 * 8 * 96 * 6 * 5)
  worst.ml = Number(worst.ml.toFixed(8))
  return {
    all: a,
    hz: hz.map(summary),
    queue: queue.map(summary),
    order: side.map(summary),
    cross: cross.map((c) => c.map(summary)),
    worst,
  }
}

function anomalies() {
  const c = new ActionClock(5)
  for (const v of [null, undefined, NaN, 0, -1, Infinity, 6e10]) {
    const now = c.last + 1
    const edge = c.edge(v, now)
    assert.equal(edge.time, now - 5)
    assert(!edge.usedStamp)
  }
  assert.equal(c.edge(8, c.last + 1), null)
  assert.throws(() => c.read(0), RangeError)
  const m = new Meter()
  m.press(20, 40)
  m.pause(true, 4020)
  assert.equal(m.press(7000, 7020), null)
  m.pause(false, 9004020)
  assert.equal(m.press(9004019, 9004021), null)
  m.press(9008060, 9008140)
  m.frame(9009150)
  assert(m.shot.pass)
  const delayed = new Meter()
  delayed.shot.reset(2)
  const target = stopAt(20000)
  delayed.press(10, 10)
  delayed.frame(16000)
  assert.equal(delayed.shot.state.auto, true)
  delayed.press(10 + target, 16000)
  assert(delayed.shot.pass)
  assert.equal(delayed.shot.state.auto, false)
  assert(Math.abs(delayed.shot.error) < 1e-5)
  const over = new Meter()
  over.press(10, 10)
  over.press(10 + 1000 * cutoff + 50, 15000)
  assert(over.shot.state.auto)
  assert(!over.shot.pass)
}
export function build() {
  anomalies()
  const result = Object.fromEntries(policies.map((k) => [k, replay(k)]))
  assert.equal(result.handler.queue[0].flips, 0)
  const bad = (r) => r.queue.slice(2).reduce((n, g) => n + g.flips, 0)
  const pass =
    result.stamp.all.flips === 0 &&
    result.stamp.all.ml[2] < 0.001 &&
    ['handler', 'grid'].every((k) => bad(result.stamp) < bad(result[k]))
  return {
    rates,
    delays,
    offsets,
    phases,
    policies,
    windows: windows.map((r) => r.map((t) => Number(t.toFixed(6)))),
    measures: ['median', 'p95', 'max'],
    pass,
    result,
  }
}
async function main() {
  const data = build()
  const dest = new URL('./snapshot/', import.meta.url)
  const json = JSON.stringify(data, null, 2) + '\n'
  if (process.argv.includes('--write')) {
    await mkdir(dest, { recursive: true })
    await writeFile(new URL('input.json', dest), json)
  } else if (!process.argv.includes('--dry')) {
    assert.deepEqual(JSON.parse(await readFile(new URL('input.json', dest))), data)
  }
  console.log('Intervals in ms', data.windows)
  for (const [k, v] of Object.entries(data.result)) console.log(k, JSON.stringify(v.all))
  console.log('Passed', data.pass, createHash('sha256').update(json).digest('hex'))
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
