/** Inspect the hand at render times between fixed steps. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Bout, handInFrame, blendFrame } from '../../web/court/bout.js'
import { upper, chain } from '../../web/court/rig.js'
import { hold, wear } from '../../web/court/grip.js'
import { controller } from './grip-input.mjs'

const d = (x) => (180 * x) / Math.PI
const round = (x) => Math.round(x * 1000) / 1000
function angle(v, h) {
  const { arm, wrist } = v
  return d(arm.mid.clone().sub(arm.end).angleTo(wrist.clone().sub(h.grip)))
}
function study(start, n) {
  const out = {
    start,
    n,
    samples: 0,
    fixed: 0,
    before: 0,
    after: 0,
    mid: 0,
    error: 0,
    bend: 0,
    hottest: 0,
    change: 0,
    snap: 0,
    direct: 0,
    travel: 0,
    turn: 0,
  }
  const problems = []
  for (let seed = start; seed < start + n; seed++) {
    const g = new Bout({ practice: true, target: 'rim', resist: 'firm', grasp: true })
    const input = controller(seed)
    for (let i = 0; i < 1050; i++) {
      g.step(input())
      for (const [k, now] of g.frames().entries()) {
        const prev = g.previous[k]
        if (prev === now) continue
        let prior = wear(prev.pose, upper(prev.pose, handInFrame(prev)), chain, prev.twist)
        let orig = hold(prev.pose, upper(prev.pose, handInFrame(prev)), chain, prev.twist)
        for (let u = 1; u <= 8; u++) {
          const f = blendFrame(prev, now, u / 8)
          const h = upper(f.pose, handInFrame(f))
          const plain = hold(f.pose, h, chain, f.twist)
          const a = angle(plain, h)
          const fixed = wear(f.pose, h, chain, f.twist)
          const b = angle(fixed, h)
          const delta = d(plain.rot.angleTo(fixed.rot))
          const jump = d(prior.rot.angleTo(fixed.rot))
          const pos = prior.arm.mid.distanceTo(fixed.arm.mid) * 1000
          assert(Number.isFinite(a + b + delta + jump + pos))
          out.samples++
          out.fixed += delta > 0.0001
          out.before += a > 60
          out.after += b > 60
          out.mid += a > 60 && u === 4
          out.error = Math.max(out.error, round(fixed.arm.error * 1000))
          out.bend = Math.max(out.bend, round(b))
          out.hottest = Math.max(out.hottest, round(a))
          out.change = Math.max(out.change, round(delta))
          out.snap = Math.max(out.snap, round(jump))
          out.direct = Math.max(out.direct, round(d(orig.rot.angleTo(plain.rot))))
          out.travel = Math.max(out.travel, round(pos))
          out.turn += jump > 15
          if (fixed.arm.error > 0.001 || jump > 30 || b > 60)
            problems.push([seed, g.clock.wall, k, u, f.action, f.age, round(b), round(jump)])
          prior = fixed
          orig = plain
        }
      }
    }
  }
  console.log(JSON.stringify(out), problems.length)
  return { ...out, problems }
}
const data = [study(6200, 16), study(31001, 64), study(45101, 32)]
const file = new URL('in-between.json', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
else assert.deepEqual(data, JSON.parse(readFileSync(file)))
