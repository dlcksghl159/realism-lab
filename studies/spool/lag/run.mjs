// Reuse the public desk solver. One trace supplies all four deliveries.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { followLine } from '../../../skills/realism-lab/scripts/follow.mjs'
import { localGrip } from '../../../skills/realism-lab/scripts/pin.mjs'
import { carryPose, placed, solve } from '../../../web/spool/desk/carry.mjs'
import { camera, grip, screen, start } from '../pin/bench.mjs'

const paths = {
  pause: [
    [12, 42],
    [20, 42],
    [21, 42],
  ],
  back: [
    [12, 42],
    [20, 42],
    [26, 24],
    [32, 24],
    [33, 24],
  ],
  slow: [
    [12, 30],
    [24, 42],
    [25, 42],
  ],
  correct: [
    [12, 37],
    [20, 37],
    [23, 40],
    [24, 40],
  ],
  edge: [
    [5, 51],
    [6, 48],
  ],
  wide: [
    [5, 51],
    [6, 48.25],
  ],
}
const fmt = (n) => (Math.abs(n) < 0.5e-7 ? 0 : n).toFixed(7)
const close = (a, b, tolerance = 1e-6) =>
  assert(Math.abs(a - b) <= tolerance, [a, b, tolerance].join(' / '))
const distance = (a, b) => Math.hypot(a.u - b.u, a.v - b.v)

function samples(path, hz, complete) {
  const points = [[0, -42], ...paths[path]]
  const last = points.at(-1)[0]
  const requested = new Set([0, last])
  for (let t = 0; t < last; t += 60 / hz) requested.add(t)
  if (complete) for (const [t] of points) requested.add(t)
  return [...requested]
    .sort((a, b) => a - b)
    .map((t) => {
      const [a, x] = points.filter(([s]) => s <= t).at(-1)
      if (t === a) return { t, q: x, knot: true }
      const [b, y] = points.find(([s]) => s > t)
      return { t, q: x + ((y - x) * (t - a)) / (b - a), knot: false }
    })
}

// Independent quadrature. Integrate the ramp against the exponential kernel
// over the normalized time r. Cache the two integrals for each duration.
// A and B are the starting and ending values' weights, respectively.
const integrals = new Map()
function quadrature(x, a, b, dt, hl) {
  const u = (Math.log(2) * dt) / hl
  if (!integrals.has(u)) {
    const n = 1024
    let A = 0,
      B = 0
    for (let i = 0; i <= n; i++) {
      const r = i / n
      const c = i === 0 || i === n ? 1 : i % 2 ? 4 : 2
      const w = (c * u * Math.exp(-u * (1 - r))) / (3 * n)
      A += w * (1 - r)
      B += w * r
    }
    integrals.set(u, [A, B])
  }
  const [A, B] = integrals.get(u)
  return x * Math.exp(-u) + A * a + B * b
}

function desk(view, pointer) {
  const carry = { pointer, source: start, grip, target: 42, clock: 0, progress: 1 }
  const result = carryPose(
    view.project,
    carry,
    { mode: 'grip', lift: 12, angle: 0, approach: 'hover' },
    0,
    false,
  )
  assert(result && result.seat && result.pose)
  const { pose, seat } = result
  close(pose.h, 12)
  close(seat.h, 0)
  for (const obj of [pose, seat]) {
    const mark = screen(view, obj)
    close(distance(pointer, mark), 0)
    const hit = view.ray(pointer, grip.y + obj.h)
    close(hit.x, obj.x)
    close(hit.z, obj.z + grip.z)
  }
  return result
}

function nextGrab(view, seat) {
  const pointer = screen(view, seat)
  const hit = view.ray(pointer, grip.y)
  const picked = localGrip(hit, seat)
  for (const d of ['x', 'y', 'z']) close(picked[d], grip[d])
  const next = solve(view.project, { pointer, grip: picked }, 'grip', 0, 0)
  assert(next && !next.limited)
  close(next.x, seat.x)
  close(next.z, seat.z)
  close(next.gap, 0)
}

function trial(room, path, keep, hz, model, ms) {
  const view = camera(room)
  const project = (x) => screen(view, { ...start, x })
  const cancel = path === 'back'
  const rows = []
  let lag = project(-42).u
  let integral = lag
  for (const { q, t, knot } of samples(path, hz, keep)) {
    const pointer = project(q)
    const prev = rows.at(-1)
    if (prev) {
      const a = model === 'new' ? pointer.u : prev.u
      const b = model === 'old' ? prev.u : pointer.u
      const dt = (t - prev.t) / 60
      lag = followLine(lag, a, b, dt, ms / 1000)
      integral = quadrature(integral, a, b, dt, ms / 1000)
      close(lag, integral)
      close(pointer.v, prev.v)
    }
    const direct = desk(view, pointer)
    const eased = desk(view, { u: lag, v: pointer.v })
    close(direct.seat.x, q)
    const shift = lag - pointer.u
    const tail = Math.sign(shift) * Math.min(5, Math.abs(shift) / 4)
    close(distance(pointer, eased.pose.actual), Math.abs(shift))
    rows.push({ t, knot, q, u: pointer.u, v: pointer.v, lag, shift, tail, direct, eased })
  }
  const stop = rows.at(-1)
  const at = (r) => Math.hypot(r.x - stop.direct.seat.x, r.z - stop.direct.seat.z)
  const peak = (fn) => Math.max(...rows.map((r) => Math.abs(fn(r))))
  const directOK = stop.direct.fits && !cancel
  const ref = directOK ? placed(stop.direct.seat.x, stop.direct.seat.z, 0) : start
  const rules = {}
  for (const version of ['direct', 'follow', 'catch', 'thread']) {
    const shown = ['follow', 'catch'].includes(version) ? 'eased' : 'direct'
    const input = version === 'follow' ? 'eased' : 'direct'
    const commit = !cancel && stop[input].fits
    const { seat } = stop[input]
    const final = commit ? placed(seat.x, seat.z, 0) : start
    nextGrab(view, final)
    const gap = (r) => distance({ u: r.u, v: r.v }, r[shown].pose.actual)
    const peakGap = peak(gap)
    const limits = rows.filter((r) => r[shown].pose.limited || r[input].seat.limited).length
    const changed = commit !== directOK
    const atRest = Math.hypot(final.x - ref.x, final.z - ref.z)
    const pass = !changed && atRest <= 1e-6 && peakGap <= 1e-6 && limits === 0
    if (cancel) assert(!commit)
    if (['direct', 'thread'].includes(version)) assert(pass)
    rules[version] = {
      final,
      commit,
      changed,
      pass,
      peakGap,
      limits,
      releasedGap: gap(stop),
      beforeGap: gap(rows.at(-2)),
      seatError: at(seat),
      atRest,
    }
  }
  const d = rules.direct,
    f = rules.follow,
    c = rules.catch,
    h = rules.thread
  assert.deepEqual(d, h)
  assert.deepEqual(d.final, c.final)
  close(f.peakGap, c.peakGap)
  close(f.releasedGap, c.releasedGap)
  close(f.releasedGap, Math.abs(stop.shift))
  close(f.seatError, Math.abs(stop.eased.seat.x - stop.q))
  // Catch-up is performed at full lift, before the usual lowering or miss.
  const correction = cancel ? 0 : Math.abs(stop.eased.pose.x - stop.direct.pose.x)
  const summary = {
    room,
    path,
    knots: keep ? 'all' : 'regular',
    hz,
    model,
    ms,
    samples: rows.length,
    event: cancel ? 'cancel' : 'up',
    want: stop.q,
    at: fmt(stop.eased.seat.x),
    difference: fmt(f.seatError),
    direct: Number(d.commit),
    follow: Number(f.commit),
    changed: Number(f.changed),
    end: fmt(d.final.x),
    easedEnd: fmt(f.final.x),
    endGap: fmt(f.atRest),
    priorPx: fmt(f.beforeGap),
    lastPx: fmt(stop.shift),
    peakPx: fmt(f.peakGap),
    catchMm: fmt(correction),
    threadPx: fmt(stop.tail),
    threadMaxPx: fmt(peak((r) => r.tail)),
    directMaxPx: fmt(d.peakGap),
    limits: d.limits + f.limits + c.limits + h.limits,
    passes: Object.values(rules)
      .map((r) => Number(r.pass))
      .join(''),
  }
  return { rows, summary }
}

function verifyHistory() {
  const tilt = 1e-6
  for (const invalid of [
    [0, 0, 0, 0, -1],
    [NaN, 0, 0, 0, 1],
    [0, -Infinity, 0, 1, 1],
    [0, 0, '1', 2, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 2, -1, 1],
    [1, 0, 1, Infinity, 1],
    [1, 1, 1, 0, NaN],
  ])
    assert.throws(() => followLine(...invalid), RangeError)
  assert.equal(followLine(3, 2, 1, 0, 1), 3)
  for (const gain of [0, 1e-10, 0.003, 1 - tilt, 1, 1 + tilt, 5, 100, 1e4, 1e55]) {
    const a = followLine(3, 1, -4, gain, 1)
    const half = followLine(3, 1, -1.5, gain / 2, 1)
    close(a, followLine(half, -1.5, -4, gain / 2, 1), 1e-12)
    close(followLine(-2, 0, 0, gain, 1), -2 * Math.pow(0.5, gain), 1e-12)
    close(followLine(3, 1, -4, gain * 7, 7), a, 1e-12)
  }
  const tiny = followLine(0, 0, 1, 1e-12, 1)
  close(tiny / (1e-12 * Math.LN2), 0.5, 1e-12)
  const huge = Number.MAX_VALUE
  close(followLine(huge, -huge, -huge, 1, 1) / huge, 0, 1e-15)
  close(followLine(0, 1, 0, 1e20, 1) * 1e20, 1 / Math.LN2, 1e-14)
  assert.equal(followLine(23, -4, 2e-99, 1e300, 1e-300), 2e-99)
  assert.equal(followLine(23, -4, 2e-99, 1e-300, 1e300), 23)
}

verifyHistory()
const table = []
const saved = new Map()
let knots = 0,
  branches = 0,
  held = 0
for (const room of ['overhead', 'oblique']) {
  for (const keep of [true, false])
    for (const hz of [30, 60, 120, 240])
      for (const model of ['linear', 'old', 'new'])
        for (const ms of [5, 10, 20, 40, 80]) {
          let pause
          for (const path of Object.keys(paths)) {
            const { rows, summary } = trial(room, path, keep, hz, model, ms)
            held += rows.length
            table.push(summary)
            if (path === 'pause') pause = rows
            if (path === 'back') {
              const cut = (rs) => rs.filter((r) => r.t <= 20)
              assert.deepEqual(cut(rows), cut(pause))
              branches++
            }
            if (keep && model === 'linear')
              for (const r of rows.filter((a) => a.knot)) {
                const key = [room, path, ms, r.t].join('/')
                if (!saved.has(key)) saved.set(key, r)
                else {
                  const prior = saved.get(key)
                  close(prior.lag, r.lag)
                  close(prior.eased.seat.x, r.eased.seat.x)
                  knots++
                }
              }
          }
        }
}
const names = Object.keys(table[0])
const output = [names, ...table.map((r) => names.map((k) => r[k]))]
  .map((v) => v.join('\t') + '\n')
  .join('')
const dest = new URL('drops.tsv', import.meta.url)
if (process.argv.includes('--record')) writeFileSync(dest, output)
assert(readFileSync(dest, 'utf8').replaceAll('\r\n', '\n') === output, 'Saved drop table differs')
console.log({ runs: table.length, held, knots, branches })
