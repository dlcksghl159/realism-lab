/** Structural timing checks on every siding count, link change and wheel phase. */
import assert from 'node:assert/strict'
import { journey, parked, gear, rodLength, crankThrow } from '../web/line/drive.mjs'
import { routes, home, rail, pinLength, engine, wagon } from '../web/line/rail.mjs'
import { code, decode, transfer } from '../web/line/yard.mjs'
import { offset, convoy, axlePose } from '../skills/realism-lab/scripts/carriage.mjs'
import { lateral, separation } from '../studies/line/rail.mjs'
const eq = (a, b, t = 1e-7) => assert(Math.abs(a - b) < t, [a, b, t].join(' '))
const same = (a, b) => {
  for (const k of ['x', 'z', 'angle', 'station', 'half']) eq(a[k], b[k], 2e-6)
}
function testHandoff(a, b) {
  same(a.motor, b.motor)
  for (const [id, car] of Object.entries(a.cars)) same(car, b.cars[id])
  for (let i = 0; i < 2; i++) eq(a.points[i], b.points[i])
}
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
assert.throws(() => axlePose((x) => [Math.cos(x), Math.sin(x)], 0, 41))
assert.throws(() => convoy((y) => [y, 0], 0, [], 4))
assert.throws(() => axlePose((y) => null, 0, 41))
assert.throws(() => axlePose((y) => [y, 0], 0, 0))
assert.throws(() => axlePose((y) => [y, 0], 0, 1, 1))
const shared = new Float64Array(2)
eq(
  axlePose(
    (y) => {
      shared[0] = y
      return shared
    },
    912,
    4,
  ).x,
  912,
)
for (const R of [25, 220, 2000])
  for (const heading of [1, -1])
    for (let j = 0; j < 800; j++) {
      const s = R * (j - 400) * 0.02
      const tr = (q) => [R * Math.cos(q / R), heading * R * Math.sin(q / R)]
      const ax = axlePose(tr, s, 20)
      eq(ax.half, R * Math.asin(10 / R), 1e-6)
      eq(Math.hypot(ax.x, ax.z), Math.sqrt(R * R - 100), 1e-6)
      eq(ax.c, -Math.sin(s / R))
      eq(ax.s, heading * Math.cos(s / R))
    }
for (const r of routes) {
  for (let i = -555; i < 555; i += 0.25) {
    const s = r.station(i)
    eq(r.point(s)[0], i)
    for (const side of [-rail, 0, rail]) eq(lateral(r.side(s, side), side, r), 0)
  }
}
let transfers = 0,
  frames = 0,
  ticks = 0,
  handovers = 0,
  peak = 0,
  closest = Infinity
for (let from = 0; from < 3; from++)
  for (let to = 0; to < 3; to++)
    if (from !== to) {
      for (let n = 1; n <= 2; n++)
        for (let left = n; left <= 4; left++)
          for (let right = 0; right + n <= 4; right++) {
            const a = ['', '', '']
            a[from] = 'ampl'.slice(0, left)
            a[to] = 'bchf'.slice(0, right)
            const m = code(from, to, n)
            const b = transfer(a, m)
            const j = journey({ before: { rows: a }, after: { rows: b }, travel: decode(m) })
            const { frame, duration, phases } = j
            eq(frame(0).motor.x, home)
            testHandoff(frame(0), parked(a))
            testHandoff(frame(duration), parked(b))
            for (const phase of phases.slice(1)) {
              testHandoff(frame(phase.at - 1e-8), frame(phase.at + 1e-8))
              handovers++
            }
            for (let i = 0; i <= duration * 12; i++) {
              const base = frame(i / 12)
              for (const hz of [24, 60, 144]) {
                const k = (i * hz) / 12
                testHandoff(frame(k / hz), base)
                ticks++
              }
            }
            for (let q = 0; q <= duration * 144; q++) {
              const v = frame(q / 144),
                tr = routes[v.lane],
                e = v.motor
              const bodies = [e, ...[...v.load].map((k) => v.cars[k])]
              for (let k = 0; k < bodies.length; k++) {
                const p = bodies[k],
                  car = k === 0 ? engine : wagon
                for (const end of [1, -1]) {
                  const c = offset(p, end * car.span * 0.5)
                  eq(lateral(c, 0, tr), 0, 0.00001)
                  for (const d of [-rail, rail])
                    peak = Math.max(peak, lateral(offset(p, end * car.span * 0.5, d), d, tr))
                }
                if (k) {
                  eq(distance(...v.links[k - 1]), pinLength, 0.000002)
                  closest = Math.min(
                    closest,
                    separation(bodies[k - 1], k === 1 ? engine : wagon, p, wagon),
                  )
                }
              }
              const right = v.cars[j.cut.at(-1)]
              if (v.load) {
                assert(right.station <= routes[v.lane].station(468) + 1e-6)
              }
              for (const side of [1, -1]) {
                const g = gear(e, side)
                eq(g.pins[1] - g.pins[0], engine.span)
                eq(Math.hypot(g.pins[1] - g.slide, g.y), rodLength)
                eq(Math.hypot(g.x, g.y), crankThrow)
              }
              eq(gear(e, -1).angle - gear(e, 1).angle, Math.PI / 2)
              if (v.phase === 'switch') assert(right.x + wagon.rim < routes[0].start)
              frames++
            }
            transfers++
          }
    }
assert.equal(transfers, 150)
assert(peak < 0.035 && closest > 2.2)
console.log({ transfers, frames, ticks, handovers, peak, closest })
