import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { Night } from '../../web/moon/night.js'
import { Schedule } from '../../web/moon/schedule.js'
import segments from './keys-run.json' with { type: 'json' }

const hz = 120
const beats = segments.reduce((s, [, n]) => s + n, 0)
const ms = (n) => (1000 * n) / hz
const num = (flag) => Number(flag)
const press = (s) => ({
  x: num(s.includes('d')) - num(s.includes('a')),
  z: num(s.includes('s')) - num(s.includes('w')),
  use: s.includes('e'),
  quiet: false,
  bell: false,
})
const periods = {
  30: [1000 / 30],
  60: [1000 / 60],
  120: [1000 / 120],
  144: [1000 / 144],
  uneven: [8, 48, 5, 13, 17, 9],
}
function tape(phase, lag) {
  let tick = 0,
    last = 0
  const keys = []
  for (const [s, duration] of segments) {
    const at = Math.max(0, ms(tick - phase / 8))
    const edit = press(s)
    const when = Math.max(last, at + lag)
    keys.push({ at, when, edit })
    last = when
    if (edit.use) keys.push({ at: at + 46, when: when + 46, edit: press('') })
    tick += duration
  }
  return keys
}
const none = () => press('')
const scripted = segments.flatMap(([s, n]) =>
  Array.from({ length: n }, (_, i) => ({ ...press(s), use: !i && s === 'e' })),
)
function trials(period, phase, lag) {
  const q = new Schedule()
  const script = tape(phase, lag)
  let t = 0,
    step = 0,
    k = 0,
    held = none()
  const latest = [],
    line = []
  while (t < ms(beats)) {
    const end = t + period[step++ % period.length]
    while (k < script.length && script[k].when <= end + 1e-8) {
      const { at, edit } = script[k++]
      q.record(at - t, edit)
      held = { ...edit, use: held.use || edit.use }
    }
    q.advance(end - t, (command) => {
      latest.push(held)
      line.push(command)
      held = { ...held, use: false }
    })
    t = end
  }
  return { latest: latest.slice(0, beats), line: line.slice(0, beats), late: q.line.late }
}
function simulate(path) {
  const g = new Night()
  const points = []
  for (const input of path) {
    if (!g.finish) g.step(input)
    points.push([g.root.x, g.root.z])
  }
  return { points, moon: g.keys.length, alerts: g.warnings, clock: g.clock, result: g.finish ?? 'open' }
}
const truth = simulate(scripted)
const cache = new Map()
function measure(path) {
  // The same effective commands in a different delivery schedule replay identically.
  const code = path
    .map((v) => String.fromCharCode(65 + (1 + v.x) + 3 * (1 + v.z) + 9 * Number(v.use)))
    .join('')
  if (cache.has(code)) return cache.get(code)
  const { points, ...stats } = simulate(path)
  const changed = []
  let peak = 0
  for (let i = 0; i < beats; i++) {
    const [x, z] = points[i]
    const [a, b] = truth.points[i]
    peak = Math.max(peak, Math.round(Math.hypot(x - a, z - b) * 10000))
    const { x: u, z: v, use } = path[i]
    const other = scripted[i]
    if (u !== other.x || v !== other.z || use !== other.use) changed.push([i, u, v, Number(use)])
  }
  const run = { ...stats, peak, changed }
  cache.set(code, run)
  return run
}
const rows = []
for (const [rate, period] of Object.entries(periods)) {
  for (let phase = 0; phase < 8; phase++)
    for (const lag of [0, 4, 13, 29]) {
      const { latest, line, late } = trials(period, phase, lag)
      const a = measure(latest),
        b = measure(line)
      if (!lag) assert(!late && !b.peak && b.result === 'won' && !b.changed.length)
      rows.push({ rate, phase, lag, late, latest: a, line: b })
    }
}
const file = new URL('pulse-runs.json.gz', import.meta.url)
const data = JSON.stringify(rows)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(data, { level: 9 }))
assert(data === gunzipSync(readFileSync(file)).toString(), 'Input schedule changed')
console.log(beats, 'ticks', rows.length, 'paired deliveries', cache.size, 'unique command sequences')
