/** Replay the controls. Score the camera without using the future poses of the driver. */
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import { Chase, chaseSpec } from '../../web/route/chase.js'
import { Shift } from '../../web/route/shift.js'
import { frameGate } from '../../web/route/cue.js'
import { gates } from '../../web/route/floor.js'
import { gateAmount } from '../../web/route/courier.js'
import { gate } from '../../skills/realism-lab/scripts/boom.mjs'
const dir = new URL('../../.local/route/', import.meta.url)
const candidate = process.argv.includes('--trial')
const args = process.argv.slice(2)
const limits = JSON.parse(process.env.LEAD || '{"interval":0.025,"steps":12,"allowance":3.2,"speed":11}')
const methods = process.env.LEAD_ONLY
  ? process.env.LEAD_ONLY.split(',')
  : candidate
    ? ['standard', 'preview']
    : ['standard', 'preview', 'gate', 'both']
const { max, min, abs, sin, cos } = Math
const median = (a) => {
  const data = [...a].sort((x, y) => x - y)
  return (data[(data.length - 1) >> 1] + data[data.length >> 1]) * 0.5
}
const key = process.env.LEAD_NAME || (candidate ? 'holdout' : 'development')
const rows = [],
  shots = [],
  records = []
const loaded = {}
for (const path of [
  'travel.mjs',
  '../../skills/realism-lab/scripts/lead.mjs',
  '../../skills/realism-lab/scripts/boom.mjs',
  '../../skills/realism-lab/scripts/motor.mjs',
  '../../skills/realism-lab/scripts/ticks.mjs',
  'sight.py',
  'transit.py',
  '../../web/route/cue.js',
  '../../web/route/chase.js',
  '../../web/route/floor.js',
  'driver.mjs',
  '../../web/route/courier.js',
  '../../web/route/shift.js',
]) {
  const data = await readFile(new URL(path, import.meta.url))
  loaded[path.split('/').at(-1)] = createHash('sha256')
    .update(data.toString('utf8').replace(/\r\n/g, '\n'))
    .digest('hex')
}
if (candidate) {
  const locked = JSON.parse(await readFile(new URL('travel-lock.json', import.meta.url)))
  assert.deepEqual(locked.files, loaded)
  assert.deepEqual(locked.config, limits)
  assert.deepEqual(methods, ['standard', locked.candidate])
}
const aspects = candidate ? [0.5625, 1.25, 1.91, 2.39] : [9 / 19.5, 1, 16 / 9, 21 / 9]
const rates = candidate ? [36, 48, 72, 100] : [24, 30, 60, 120]
for (const orbit of [false, true])
  for (const aspect of aspects)
    for (const path of ['jump', 'bridge', 'recover'])
      for (const rate of rates) {
        const s = new Shift()
        s.reset(path)
        const states = methods.map((method) => ({
          method,
          view: new Chase(),
          summary: {
            method,
            rate,
            path,
            aspect,
            orbit,
            count: 0,
            peak: 0,
            velocity: 0,
            unsafe: 0,
            held: 0,
            shorter: 0,
            yaw: 0,
          },
          last: null,
        }))
        const shot = {
          path,
          rate,
          aspect,
          orbit,
          first: rows.length,
          count: 0,
          hidden: 0,
          held: 0,
          retracted: 0,
          closest: 999,
        }
        for (let j = 0; s.game.phase !== 'done'; j++) {
          const time = j / rate
          s.advance(time * 1000)
          let yaw = s.yaw,
            pitch = s.pitch
          if (orbit) {
            yaw = candidate
              ? 1.1 * sin(1.73 * time + 0.2) + 0.63 * sin(2.41 * time)
              : 0.337 + time * 1.771
            pitch = candidate ? 0.392 + 0.302 * cos(1.338 * time) : 0.389 + 0.364 * sin(1.717 * time)
          }
          const p = s.pose
          const arm = chaseSpec(p, aspect).length
          const respawn = s.events.some(([e]) => e === 'respawn')
          let baseline = arm
          for (const st of states) {
            const { method, view, summary: r, last } = st
            if (respawn) view.reset()
            const turn =
              (method === 'gate' || method === 'both') && !orbit ? frameGate(p, yaw, gates[1], arm) : yaw
            const forecast = method === 'preview' || method === 'both' ? limits : false
            const f = view.update(p, aspect, 1 / rate, { yaw: turn, pitch, forecast })
            assert(f)
            if (method === 'standard') baseline = f.distance
            if (
              args.includes('--sight') &&
              st === (args.includes('--baseline-sight') ? states[0] : states.at(-1))
            ) {
              const g = gate(f)
              shot.count++
              shot.hidden += +(f.distance <= 0.68)
              shot.held += +f.held
              shot.retracted += +(f.distance < arm - 0.001)
              shot.closest = min(shot.closest, f.distance)
              rows.push([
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
            r.count++
            r.yaw = max(r.yaw, abs(turn - yaw))
            r.shorter += max(0, baseline - f.distance)
            r.unsafe += +(f.distance > f.limit + 1e-8 || f.distance + 1e-8 < f.near)
            r.held += +f.held
            if (last && !respawn) {
              const speed = (last.distance - f.distance) * rate
              if (speed > r.peak) {
                r.peak = speed
                r.frame = j
              }
              r.velocity = max(r.velocity, Math.hypot(...f.eye.map((v, i) => v - last.eye[i])) * rate)
            }
            st.last = f
          }
        }
        if (shot.count) shots.push(shot)
        for (const st of states) records.push(st.summary)
      }
const stats = []
for (const orbit of [false, true])
  for (const method of methods) {
    const selected = records.filter((r) => r.orbit === orbit && r.method === method)
    const old = records.filter((r) => r.orbit === orbit && r.method === 'standard')
    const total = (k) => selected.reduce((s, r) => s + r[k], 0)
    const high = (k) => max(...selected.map((r) => r[k]))
    const row = {
      method,
      orbit,
      shots: selected.length,
      frames: total('count'),
      median: median(selected.map((r) => r.peak)),
      peak: high('peak'),
      eyeMedian: median(selected.map((r) => r.velocity)),
      eyeMax: high('velocity'),
      worse: selected.filter((r, i) => r.peak > old[i].peak + 1e-7).length,
      meanLoss: total('shorter') / total('count'),
      degrees: (high('yaw') * 180) / Math.PI,
      unsafe: total('unsafe'),
      held: total('held'),
    }
    stats.push(row)
    console.log(
      orbit ? 'manual' : 'auto',
      method,
      ...['median', 'peak', 'eyeMedian', 'eyeMax', 'worse', 'meanLoss', 'degrees', 'unsafe', 'held'].map(
        (k) => +row[k].toFixed(4),
      ),
    )
  }
if (rows.length) {
  await writeFile(new URL('marches.bin', dir), new Uint8Array(Float32Array.from(rows.flat()).buffer))
  await writeFile(new URL('marches.json', dir), JSON.stringify(shots))
}
await writeFile(
  new URL(key + '.json', dir),
  JSON.stringify({ files: loaded, config: limits, stats, records }, null, 1) + '\n',
)
