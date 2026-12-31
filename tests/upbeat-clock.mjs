// Check the exact rule used when choosing a line as well as the gesture clock.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { jumpClock } from '../skills/realism-lab/scripts/retime.mjs'
import {
  after,
  before,
  instant,
  playhead,
  probe,
  rates,
  routeOf,
  routeFrom,
  shuffled,
  spans,
  tickAt,
} from '../web/upbeat/flight.mjs'

const rows = readFileSync(new URL('../studies/upbeat/line/aligned.tsv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
let trials = 0
for (let row of rows) {
  const [curve, take, count, apex, bind, total, bad, miss] = row.split('\t')
  const n = Number(count)
  const c = jumpClock(n, take, curve),
    body = bind === 'body'
  let x = 0,
    y = 0
  assert.equal(c.apex, +apex)
  for (let tick = -before; tick <= n + after; tick++) {
    const state = instant(c, tick, body)
    assert.equal(state.u, Math.min(1, Math.max(0, tick / n)))
    if (tick <= 0) {
      assert.equal(state.phase, 0)
      assert.equal(state.prepare, tick === 0 ? 0 : -tick / before)
    }
    if (tick >= n) {
      assert.equal(state.phase, 1)
      assert.equal(state.settle, (tick - n) / after)
    }
    if (tick <= 0 || tick >= n) continue
    assert.equal(tickAt(260 + 440 * state.u, n), tick)
    assert.equal(state.heightPhase, body ? state.phase : state.u)
    for (let j = 1; j <= 146; j++) {
      const p = probe(c, tick, j, body)
      x += Number(p.shown && !p.clears)
      y += Number(!p.shown && p.clears)
      trials++
    }
  }
  assert.equal(x, +bad)
  assert.equal(y, +miss)
  assert.equal(146 * (n - 1), +total)
}
assert.equal(rows.length, 990)
for (let n of spans)
  for (let ratio of rates)
    for (let start of [-before, 0, 15, n]) {
      for (let t = start; t < n + after; t++) {
        const ms = ((t + 1 - start) * 1000) / 60 / ratio
        assert.equal(playhead(start, ms - 0.002, ratio, n), t)
        assert.equal(playhead(start, ms, ratio, n), t + 1)
      }
    }
let routes = 0
for (let mode of ['jump', 'line'])
  for (let n of spans)
    for (let rate of rates)
      for (let rig of [true, false])
        for (let body of [true, false]) {
          const sample = {
            locale: 'ko',
            mode,
            n,
            tick: n + 7,
            rig,
            body,
            rate,
            curve: 'rational',
            take: 'D',
            gate: n - 3,
            height: 144,
          }
          assert.deepEqual(routeFrom(routeOf(sample), ['en', 'ko']), sample)
          routes++
        }
const possible = new Set()
for (let x of [0, 0.4, 0.75])
  for (let y of [0, 0.75]) {
    const draws = [x, y]
    const permutation = shuffled(() => draws.shift())
    assert.deepEqual([...permutation].sort(), ['D', 'N', 'U'])
    possible.add(permutation.join(''))
  }
assert.equal(possible.size, 6)
assert.equal(routeOf({ locale: 'ko', mode: 'blind', take: 'N', order: 'NUD' }), '#ko/blind')
console.log(trials, 'checks,', routes, 'routes and six complete orders')
