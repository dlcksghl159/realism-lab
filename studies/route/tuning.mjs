/** Paired drives. The only input to the forecast is the current and previous pose. */
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import { Shift } from '../../web/route/shift.js'
import { gateAmount } from '../../web/route/courier.js'
import { makeGuard } from '../../web/route/protect.js'
import { gate } from '../../skills/realism-lab/scripts/boom.mjs'
const { sin, cos, max, min, hypot } = Math
const work = new URL('../../.local/route/', import.meta.url)
import { margin } from './margin.mjs'
import { padding } from '../../web/route/envelope.js'
const modesByRun = ['extra', 'extra2', 'extra3', 'reserve']
const trial = process.argv.includes('--trial')
const dev = Number(process.argv[2] || 3) - 1
if (!trial) assert([0, 1, 2].includes(dev))
const sizes = !trial,
  small = !trial && dev < 2
const run = modesByRun[trial ? 3 : dev]
const configs = JSON.parse(await readFile(new URL('margins.json', import.meta.url)))
const selected = configs[2][4]
const files = {}
for (const file of ['margins.json', 'margin.mjs', 'tuning.mjs', 'judge.py', 'cover-lock.json']) {
  const raw = (await readFile(new URL(file, import.meta.url), 'utf8')).replace(/\r\n/g, '\n')
  files[file] = createHash('sha256').update(raw).digest('hex')
}
if (trial) {
  const locked = JSON.parse(await readFile(new URL('margin-lock.json', import.meta.url)))
  assert.deepEqual(locked, { files, selected })
}
const variants = [{ method: 'base', Type: makeGuard(padding), forecast: true }]
for (const [k, v] of Object.entries(trial ? { margin: selected } : configs[dev]))
  variants.push({ method: k, Type: margin(v), forecast: true })
const aspects = trial ? [0.535, 0.89, 1.76, 2.21] : small ? [0.48, 1.61] : [0.48, 1.144, 1.61, 2.14]
const rates = trial ? [27, 43, 78, 112] : small ? [55, 119] : [25, 55, 85, 119]
const modes = trial ? ['drive', 'circle', 'back', 'scan', 'stops'] : ['drive', 'pan', 'return']
const tri = (x) => (2 / Math.PI) * Math.asin(sin(x))
const rows = [],
  shots = []
for (const mode of modes)
  for (const aspect of aspects)
    for (const path of trial ? ['jump', 'bridge', 'recover'] : ['jump', 'bridge'])
      for (const rate of rates) {
        const s = new Shift()
        s.reset(path)
        const views = variants.map(({ method, Type, forecast }) => ({
          method,
          forecast,
          view: new Type(),
          last: null,
          rec: {
            path,
            mode,
            aspect,
            rate,
            method,
            count: 0,
            extra: 0,
            shortest: Infinity,
            maxLoss: 0,
            peak: 0,
            eye: 0,
            held: 0,
            hidden: 0,
            unsafe: 0,
            heading: 0,
            boxes: 0,
          },
          trace: [],
        }))
        for (let j = 0; s.game.phase !== 'done'; j++) {
          assert(j < 20 * rate)
          const t = j / rate
          s.advance(t * 1000)
          const p = s.pose
          let yaw = s.yaw,
            pitch = s.pitch
          if (mode === 'circle') {
            yaw = 0.19 + 2.43 * t + 0.29 * sin(2.13 * t)
            pitch = 0.51 + 0.55 * sin(1.61 * t + 0.31)
          }
          if (mode === 'back') {
            yaw = -1.26 - 2.31 * t + 0.39 * cos(1.87 * t)
            pitch = 0.5 + 0.59 * cos(1.93 * t)
          }
          if (mode === 'scan') {
            yaw = 2.04 * sin(1.44 * t + 0.61) + 0.14 * sin(4.1 * t)
            pitch = 0.39 + 0.38 * sin(2.038 * t)
          }
          if (mode === 'stops') {
            yaw = 0.24 + 1.43 * tri(2.03 * t)
            pitch = 0.42 + 0.52 * tri(1.507 * t + 1.03)
          }
          if (trial) pitch = min(1.098, max(-0.063, pitch))
          if (mode === 'pan') {
            yaw = 0.81 + 2.13 * t + 0.61 * sin(1.33 * t)
            pitch = 0.5 + 0.56 * cos(1.85 * t)
          }
          if (mode === 'return') {
            yaw = -0.55 - 1.83 * t + 0.63 * cos(1.57 * t)
            pitch = 0.51 + 0.53 * sin(2.11 * t)
          }
          const reset = s.events.some(([event]) => event === 'respawn')
          let base
          for (const v of views) {
            const { forecast, view, rec, last } = v
            if (reset) view.reset()
            const f = view.update(p, aspect, 1 / rate, { yaw, pitch, forecast })
            assert(f)
            if (v === views[0]) base = f
            const loss = max(0, base.distance - f.distance)
            rec.count++
            rec.boxes += view.obstacles.length
            rec.heading = max(rec.heading, hypot(...f.back.map((b, i) => b - base.back[i])))
            rec.held += +f.held
            rec.hidden += +(f.distance <= 0.68)
            rec.unsafe += +(f.distance > f.limit + 1e-8 || f.distance < f.near - 1e-8)
            rec.extra += loss
            rec.maxLoss = max(rec.maxLoss, loss)
            rec.shortest = min(rec.shortest, f.distance)
            if (last && !reset) {
              rec.peak = max(rec.peak, rate * (last.distance - f.distance))
              rec.eye = max(rec.eye, rate * hypot(...f.eye.map((b, i) => b - last.eye[i])))
            }
            v.last = f
            if (!sizes) {
              const g = gate(f)
              v.trace.push([
                ...f.eye,
                ...g.back,
                ...g.up,
                ...g.right,
                g.w,
                g.h,
                g.near,
                f.distance,
                gateAmount(p) * 2.53,
              ])
            }
          }
        }
        for (const v of views) {
          if (!sizes) {
            v.rec.first = rows.length
            rows.push(...v.trace)
          }
          shots.push(v.rec)
        }
      }
const stats = []
for (const mode of modes)
  for (const { method } of variants) {
    const a = shots.filter((x) => x.mode === mode && x.method === method)
    const sum = (k) => a.reduce((s, x) => s + x[k], 0)
    const high = (k) => max(...a.map((x) => x[k]))
    const n = sum('count')
    const peaks = a.map((x) => x.peak).sort((a, b) => a - b)
    const middle = peaks.length / 2
    const row = {
      mode,
      method,
      n,
      median: (peaks[middle - 1] + peaks[middle]) / 2,
      peak: high('peak'),
      eye: high('eye'),
      mean: sum('extra') / n,
      max: high('maxLoss'),
      shortest: min(...a.map((x) => x.shortest)),
      held: sum('held'),
      hidden: sum('hidden'),
      unsafe: sum('unsafe'),
      heading: high('heading'),
      boxes: sum('boxes') / n,
    }
    stats.push(row)
    console.log(
      mode,
      method,
      ...[
        'median',
        'peak',
        'mean',
        'max',
        'shortest',
        'held',
        'hidden',
        'unsafe',
        'heading',
        'boxes',
      ].map((k) => +row[k].toFixed(4)),
    )
  }
if (rows.length)
  await writeFile(new URL(run + '.f32', work), new Uint8Array(Float32Array.from(rows.flat()).buffer))
await writeFile(new URL(run + '.json', work), JSON.stringify({ files, selected, stats, shots }))
