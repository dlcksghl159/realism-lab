/** Paired drives. The only input to the forecast is the current and previous pose. */
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import { Shift } from '../../web/route/shift.js'
import { gateAmount } from '../../web/route/courier.js'
import { Chase } from '../../web/route/chase.js'
import { makeGuard } from '../../web/route/protect.js'
import { gate } from '../../skills/realism-lab/scripts/boom.mjs'
const { sin, cos, max, min, abs, hypot } = Math
const work = new URL('../../.local/route/', import.meta.url)
const args = process.argv.slice(2)
const challenge = args.includes('--challenge')
const sizes = args.includes('--sizes')
const run = challenge ? 'challenge' : sizes ? 'sizes' : 'repeat'
assert(!challenge || !sizes)
const files = {}
for (const p of [
  'coverage.mjs',
  'guard.mjs',
  'decode.py',
  'proof.py',
  '../../skills/realism-lab/scripts/cover.mjs',
  '../../web/route/protect.js',
  '../../web/route/depot.js',
  '../../web/route/envelope.js',
  '../../docs/route/hall/depot.bin',
  'travel-lock.json',
]) {
  if (sizes) break
  const data = await readFile(new URL(p, import.meta.url))
  files[p.split('/').at(-1)] = createHash('sha256')
    .update(p.endsWith('.bin') ? data : data.toString('utf8').replace(/\r\n/g, '\n'))
    .digest('hex')
}
if (challenge) {
  const locked = JSON.parse(await readFile(new URL('cover-lock.json', import.meta.url)))
  assert.deepEqual(files, locked.files)
}
const variants = [{ method: 'authored', Type: Chase, forecast: true }]
if (sizes) {
  for (const mm of [480, 320, 240, 200, 160, 120, 80]) {
    const src = JSON.parse(await readFile(new URL('extra-' + mm + '.json', work)))
    variants.push({ method: String(mm), Type: makeGuard(src.coordinates), forecast: true })
  }
} else {
  const { padding } = await import('../../web/route/envelope.js')
  const Type = makeGuard(padding)
  variants.push({ method: 'covered', Type, forecast: true })
  if (!challenge) variants.push({ method: 'instant', Type, forecast: false })
}
const aspects = challenge ? [0.48, 1.144, 1.61, 2.14] : [0.5625, 1.25, 1.91, 2.39]
const rates = challenge ? [25, 55, 85, 119] : [36, 48, 72, 100]
const modes = challenge ? ['drive', 'pan', 'return'] : ['drive', 'swing']
const rows = [],
  shots = []
for (const mode of modes)
  for (const aspect of aspects)
    for (const path of ['jump', 'bridge', 'recover'])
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
          if (mode === 'swing') {
            yaw = 1.1 * sin(1.73 * t + 0.2) + 0.63 * sin(2.41 * t)
            pitch = 0.392 + 0.302 * cos(1.338 * t)
          }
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
    assert.equal(peaks.length, 48)
    const row = {
      mode,
      method,
      n,
      median: (peaks[23] + peaks[24]) / 2,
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
await writeFile(new URL(run + '.json', work), JSON.stringify({ files, stats, shots }))
