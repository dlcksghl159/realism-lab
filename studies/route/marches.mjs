/** Export actual chase poses on three continuously simulated drives.
 * A separate stress sequence orbits the camera independently of the driver.
 */
import { writeFile } from 'node:fs/promises'
import { Shift } from '../../web/route/shift.js'
import { gateAmount } from '../../web/route/courier.js'
import { mainObstacles, trim } from '../../web/route/floor.js'
import { gate } from '../../skills/realism-lab/scripts/boom.mjs'
import assert from 'node:assert/strict'
const dir = new URL('../../.local/route/', import.meta.url)
const rows = [],
  shots = []
const reverse = process.argv.includes('--reverse')
for (const orbit of reverse ? [true] : [false, true])
  for (const aspect of reverse ? [0.5, 4 / 3, 5 / 3, 2.17] : [9 / 19.5, 1, 16 / 9, 21 / 9])
    for (const path of ['jump', 'bridge', 'recover'])
      for (const rate of reverse ? [50, 75, 90, 144] : [24, 30, 60, 120]) {
        const s = new Shift()
        s.reset(path)
        if (process.argv.includes('--simple')) s.chase.obstacles = mainObstacles
        if (process.argv.includes('--trim')) s.chase.obstacles = [...mainObstacles, ...trim]
        const rec = {
          path,
          rate,
          aspect,
          orbit,
          first: 0,
          count: 0,
          hidden: 0,
          held: 0,
          retracted: 0,
          closest: 999,
        }
        shots.push(rec)
        rec.first = rows.length
        for (let f = 0; s.game.phase !== 'done'; f++) {
          assert(f < 20 * rate)
          const time = f / rate
          s.advance(time * 1000)
          if (orbit) {
            s.yaw = reverse ? -0.157 - time * 2.03 : 0.337 + time * 1.771
            s.pitch = reverse
              ? 0.438 + 0.49 * Math.sin(0.48 + 1.512 * time)
              : 0.389 + 0.364 * Math.sin(1.717 * time)
          }
          const a = s.camera(aspect, 1 / rate)
          assert(a)
          const g = gate(a)
          rec.count++
          rec.hidden += Number(a.distance <= 0.68)
          rec.held += Number(a.held)
          rec.retracted += Number(a.distance < a.length - 0.001)
          rec.closest = Math.min(a.distance, rec.closest)
          rows.push([
            ...a.eye,
            ...g.back,
            ...g.up,
            ...g.right,
            g.w,
            g.h,
            g.near,
            a.distance,
            gateAmount(s.pose) * 2.53,
          ])
        }
      }
const data = Float32Array.from(rows.flat())
assert(data.length === rows.length * 17 && data.every(Number.isFinite))
await writeFile(new URL('marches.bin', dir), new Uint8Array(data.buffer))
await writeFile(new URL('marches.json', dir), JSON.stringify(shots, null, 1))
for (const orbit of [false, true]) {
  const here = shots.filter((r) => r.orbit === orbit)
  const sum = (k) => here.reduce((a, r) => a + r[k], 0)
  console.log(
    orbit ? 'orbit' : 'chase',
    sum('count'),
    'poses',
    sum('retracted'),
    'shorter',
    sum('hidden'),
    'inside',
    sum('held'),
    'held',
  )
}
