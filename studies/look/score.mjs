import { strict as assert } from 'node:assert'
import { readFile, writeFile } from 'node:fs/promises'
import { Look, radial, span, gain } from '../../skills/realism-lab/scripts/look.mjs'

const path = new URL('./results.json', import.meta.url)
const deg = Math.PI / 180
const rounded = (n) => Number(n.toFixed(10))
const limits = (lo, hi, x) => Math.max(lo, Math.min(hi, x))
const percent = (a, fraction) => a[Math.ceil(fraction * a.length) - 1]
function stats(values) {
  const s = values.map(Math.abs).sort((a, b) => a - b)
  return [percent(s, 0.5), percent(s, 0.95), s.at(-1)].map(rounded)
}

const inner = 0.18,
  outer = 0.94
function axis(x, y, map) {
  const a = map(x),
    b = map(y)
  const r = Math.max(1, Math.hypot(a, b))
  return [a / r, b / r]
}
const once = (x, y) => radial(x, y, inner, outer)
const methods = {
  cut: (x, y) => axis(x, y, (t) => (Math.abs(t) < inner ? 0 : t)),
  separate: (x, y) =>
    axis(x, y, (t) => Math.sign(t) * limits(0, 1, (Math.abs(t) - inner) / (outer - inner))),
  once,
  twice: (x, y) => once(...once(x, y)),
}
function stick(map) {
  function sweep(r, a) {
    const x = Math.cos(a * deg),
      y = Math.sin(a * deg)
    const [u, v] = map(r * x, r * y)
    return [Math.hypot(u, v), Math.atan2(x * v - y * u, x * u + y * v) / deg]
  }
  const circles = [0.19, 0.25, 0.4, 0.7, 0.94, 1].map((r) => {
    const samples = Array.from({ length: 360 }, (_, i) => sweep(r, i))
    const speeds = samples.map(([s]) => s)
    const errors = samples.filter(([s]) => s > 0).map(([, e]) => e)
    return {
      r,
      silent: samples.length - errors.length,
      speed: [rounded(Math.min(...speeds)), rounded(Math.max(...speeds))],
      angle: errors.length ? stats(errors) : null,
    }
  })
  const onset = [0, 25, 45].map((a) => {
    const v = Array.from({ length: 1001 }, (_, i) => sweep(i / 1000, a)[0])
    return {
      a,
      first: v.findIndex((x) => x > 0),
      step: rounded(Math.max(...v.slice(1).map((x, i) => x - v[i]))),
    }
  })
  const ledge = Array.from({ length: 41 }, (_, i) => map(0.65, (i - 20) * 0.005)).filter(
    ([x, y]) => x > 0 && y === 0,
  ).length
  return { circles, onset, ledge }
}
const wear = [outer, 0.8].map((high) => ({
  high,
  atRim: [0.8, -1].map((x) => rounded(Math.abs(radial(x, 0, inner, high)[0]))),
  healthyPlateau: rounded(1 - high),
}))

function clock(hz, gap) {
  const times = Array.from({ length: hz + 1 }, (_, n) => (1000 * n) / hz)
  if (!gap) return times
  return [...times.filter((t) => t < 400), 400, 550, ...times.filter((t) => t > 550)]
}
function group(times) {
  let integrated = 0,
    last = 0,
    multiplied = 0
  const rate = new Look(),
    drag = new Look()
  rate.rate(0, 90, 0)
  for (let i = 1; i < times.length; i++) {
    const t = times[i],
      prev = times[i - 1]
    const count = Math.floor(t) - Math.floor(prev)
    drag.drag(t, count * 0.09, 0)
    last += count > 0 ? 0.09 : 0
    multiplied += 0.09 * count * (t - prev) * 0.06
    integrated += rate.at(t).yaw - rate.at(prev).yaw
  }
  const once = drag.at(1000).yaw
  assert.ok(Math.abs(once - 90) < 1e-8 && Math.abs(integrated - 90) < 1e-8)
  return {
    increments: [once, multiplied, last].map(rounded),
    held: [rounded(integrated), 1.5 * (times.length - 1)],
  }
}

function pulses(times) {
  const rows = []
  for (let start = 0; start <= 900; start++) {
    const t0 = start,
      t1 = start + 100
    const expected = (t) => 0.18 * limits(0, 100, t - t0)
    const sample = (t) => (t >= t0 && t < t1 ? 180 : 0)
    const replay = new Look(),
      past = new Look()
    const events = [t0, t1]
    let k = 0,
      retro = 0,
      end = [0, 0, 0],
      peak = [0, 0, 0]
    for (let i = 0; i < times.length; i++) {
      const t = times[i],
        dt = t - (times[i - 1] ?? 0)
      while (k < events.length && events[k] <= t) {
        const stamp = events[k++]
        replay.rate(stamp, sample(stamp), 0)
      }
      const held = past.rate(t, sample(t), 0).yaw
      retro += (dt / 1000) * sample(t)
      const x = expected(t)
      end = [replay.at(t).yaw - x, held - x, retro - x]
      for (let j = 0; j < 3; j++) peak[j] = Math.max(peak[j], Math.abs(end[j]))
    }
    assert.ok(peak[0] < 1e-8)
    rows.push({ start, end, peak })
  }
  return Object.fromEntries(
    ['events', 'previous', 'latest'].map((key, j) => {
      const end = rows.map((r) => r.end[j]),
        peak = rows.map((r) => r.peak[j])
      const max = Math.max(...peak)
      return [
        key,
        {
          missed: end.filter((e) => Math.abs(e + 18) < 1e-8).length,
          final: stats(end),
          peak: stats(peak),
          first: rows.find((r) => max - r.peak[j] < 1e-8).start,
        },
      ]
    }),
  )
}
function shutter() {
  const k = gain(75, span(75, 0.25), 0)
  const a = new Look()
  a.drag(3, 6, 0)
  a.scale(5, k)
  a.drag(6, -4, 0)
  const photo = a.at(8).yaw
  a.drag(10, 7, 0)
  const b = new Look()
  b.scale(5, k)
  b.drag(12, 6 - 4 + 7, 0)
  const c = new Look()
  c.drag(3, 6, 0)
  c.scale(5, k)
  c.drag(12, -4 + 7, 0)
  return {
    ordered: [photo, a.at(12).yaw].map(rounded),
    endZoom: [b.at(12).yaw, b.at(12).yaw].map(rounded),
    lateShutter: [c.at(12).yaw, c.at(12).yaw].map(rounded),
  }
}
function project() {
  const jumps = []
  for (const wide of [55, 75, 95, 115])
    for (const zoom of [1, 1.5, 2, 4, 8]) {
      const fov = span(wide, 1 / zoom)
      const matches = {
        angle: gain(wide, fov),
        degrees: fov / wide,
        center: gain(wide, fov, 0),
        half: gain(wide, fov, 0.5),
        edge: gain(wide, fov, 1),
      }
      const results = []
      for (const fraction of [0.01, 0.1, 0.25, 0.5, 0.75, 1]) {
        const a = Math.atan(fraction * Math.tan((wide * deg) / 2))
        const b = Math.atan(fraction * Math.tan((fov * deg) / 2))
        const values = Object.fromEntries(
          Object.entries(matches).map(([key, k]) => {
            const yaw = b - a * k
            const screen = Math.abs(Math.tan(yaw) / Math.tan((fov * deg) / 2))
            if (
              zoom === 1 ||
              (fraction === 1 && (key === 'degrees' || key === 'edge')) ||
              (fraction === 0.5 && key === 'half')
            )
              assert.ok(screen < 1e-9)
            return [key, [rounded(yaw / deg), rounded(screen)]]
          }),
        )
        results.push({ fraction, ...values })
      }
      jumps.push({ wide, zoom, fov: rounded(fov), results })
    }
  const sizes = [
    [9, 16],
    [16, 9],
    [21, 9],
    [32, 9],
  ].map(([w, h]) => {
    const vertical = 55,
      horizontal = span(vertical, w / h)
    const wide = span(horizontal, 0.25)
    const high = span(vertical, 0.25)
    return {
      w,
      h,
      horizontal: rounded(horizontal),
      gains: [0, 0.5, 1].map((at) =>
        [gain(horizontal, wide, at), gain(vertical, high, at)].map(rounded),
      ),
    }
  })
  return { jumps, sizes }
}
const rates = []
for (const hz of [30, 60, 90, 120, 144, 240])
  for (const gap of [false, true]) {
    const t = clock(hz, gap)
    rates.push({ hz, gap, frames: t.length - 1, ...group(t), pulses: pulses(t) })
  }
const result = {
  sticks: Object.fromEntries(Object.entries(methods).map(([k, method]) => [k, stick(method)])),
  wear,
  rates,
  shutter: shutter(),
  ...project(),
}
const json = JSON.stringify(result, null, 2) + '\n'
if (process.argv.includes('--save')) await writeFile(path, json)
else assert.equal(await readFile(path, 'utf8'), json, 'Look series changed')
console.log('4 mappings, 6 radii, 12 schedules, 10,812 pulse trials and 120 zoom cases')
