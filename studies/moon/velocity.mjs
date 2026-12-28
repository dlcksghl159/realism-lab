/** Test the next tick after contact. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { steer } from '../../web/moon/drive.js'
import { slideContacts } from '../../skills/realism-lab/scripts/planes.mjs'
import { approachXZ } from '../../skills/realism-lab/scripts/stride.mjs'
import { schedule } from './paths.mjs'

const exit = process.argv.includes('--exit')
const methods = exit ? ['history', 'terminal', 'combined'] : ['history', 'travel', 'terminal']
const box = (a, b, c, d) => ({ min: [a, 0, b], max: [c, 5, d] })
const point = (a) => [Math.cos((Math.PI * a) / 180), Math.sin((Math.PI * a) / 180)]
const q = (v) => Math.round(v * 1e9) / 1e9
const residual = (m, r) => Math.max(0, ...m.contacts.map((n) => -(n.x * r.v[0] + n.z * r.v[1])))
const disk = (r, cmd, hz, shape, response) =>
  steer(r, cmd, 1 / hz, shape, { radius: 1, turn: 5, brake: Infinity, move: slideContacts, response })
const flat = [box(1, -4, 5, 4)]
const walls = [],
  sectors = [],
  rooms = []

for (const hz of [60, 90, 120, 240])
  for (const speed of [6, 12, 18])
    for (const fraction of [0.1, 0.5, 0.9])
      for (const response of methods) {
        const r = { x: (-speed * fraction) / hz, z: 0, v: [speed, 0], yaw: 0 }
        const m = disk(r, r.v, hz, flat, response)
        const inward = residual(m, r),
          x = r.x
        disk(r, [-speed, 0], hz, flat, response)
        walls.push([hz, speed, fraction, response, q(inward), q(x - r.x)])
      }
for (const hz of [60, 240])
  for (let a = 5; a <= 85; a += 5) {
    const [x, z] = point(a)
    const shape = [...flat, box(-x - 3, -z - 3, -x, -z)]
    const escape = point(90 + 0.5 * a)
    for (let n = 0; n < 360; n += 5)
      for (const response of methods) {
        const r = { x: 0, z: 0, yaw: 0, v: point(n).map((k) => k * 12) }
        const m = disk(r, r.v, hz, shape, response)
        const x = r.x,
          z = r.z,
          inward = residual(m, r)
        disk(
          r,
          escape.map((k) => k * 12),
          hz,
          shape,
          response,
        )
        const progress = escape[0] * (r.x - x) + escape[1] * (r.z - z)
        sectors.push([hz, a, n, response, q(inward), q(Math.hypot(x, z)), q(progress)])
      }
  }
const boxes = [
  box(-16, -13, -15, 13),
  box(15, -13, 16, 13),
  box(-16, -13, 16, -12),
  box(-16, 12, 16, 13),
  box(-8, -4, -4, 1),
  box(4, -1, 8, 4),
]
for (const hz of [60, 120, 240])
  for (const scale of [1, 1.5])
    for (let seed = exit ? 577 : 385; seed <= (exit ? 768 : 576); seed++) {
      const input = schedule(seed, scale, hz)
      const history = []
      for (const response of methods) {
        let gap = 0,
          fault = 0,
          retained = 0,
          speed = 0,
          free = 0,
          worst = 0
        const r = { x: 0, z: 0, yaw: input.yaw, v: [0, 0] }
        for (const [i, cmd] of input.commands.entries()) {
          const tryV = cmd[0] || cmd[1] ? approachXZ(r.v, cmd, 270 / hz) : [0, 0]
          const m = steer(r, cmd, 1 / hz, boxes, {
            radius: 3.8,
            turn: 5,
            brake: Infinity,
            move: slideContacts,
            response,
          })
          if (m.blocked || m.exhausted) fault++
          const err = residual(m, r)
          worst = Math.max(worst, err)
          if (err > 0.001) retained++
          speed = Math.max(speed, Math.hypot(...r.v))
          if (response === 'history') {
            history.push([r.x, r.z])
            if (!m.contacts.length && Math.hypot(r.v[0] - tryV[0], r.v[1] - tryV[1]) > 1e-6) free++
          } else gap = Math.max(gap, Math.hypot(r.x - history[i][0], r.z - history[i][1]))
        }
        rooms.push({
          seed,
          hz,
          scale,
          response,
          gap: q(gap),
          fault,
          retained,
          max: q(worst),
          speed: q(speed),
          free,
        })
      }
    }
const dest = new URL(exit ? 'exit-runs.json.gz' : 'velocity-runs.json.gz', import.meta.url)
const raw = Buffer.from(
  JSON.stringify({ walls, sectors, rooms, ...(exit ? { lone: loneCorner() } : {}) }) + '\n',
)
if (process.argv.includes('--write')) writeFileSync(dest, gzipSync(raw, { level: 9 }))
else if (!gunzipSync(readFileSync(dest)).equals(raw)) throw Error('Controller drift')
console.log(walls.length, sectors.length, rooms.length)

function loneCorner() {
  const out = []
  for (const hz of [60, 240])
    for (let a = 15; a <= 75; a += 5)
      for (const beta of [10, 25, 40, 55, 70])
        for (const sign of [-1, 1])
          for (const method of methods) {
            const n = point(a)
            const v = point(a + sign * (90 + beta)).map((x) => 12 * x)
            const r = { x: n[0], z: n[1], yaw: 0, v }
            const m = disk(r, v, hz, [box(-6, -6, 0, 0)], method)
            out.push({
              a,
              beta,
              sign,
              hz,
              method,
              hits: m.hits.length,
              end: m.contacts.length,
              kept: r.v.map(q),
              travel: q(Math.hypot(r.x - n[0], r.z - n[1])),
            })
          }
  return out
}
