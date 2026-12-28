/** Compare a fixed movement tape with the same decisions under the live rules. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3, Quaternion } from 'three'
import { dummy } from './rig-fixture.mjs'
import { routes, mixRoute } from './routes.mjs'
import { Walk as Old } from './initial.mjs'
import { Walk } from '../../web/court/step.js'
import { blendFrame, handInFrame } from '../../web/court/bout.js'
import { pointAt } from '../../web/court/motion.js'

const rig = dummy(),
  up = new Vector3(0, 1, 0)
const mm = (v) => Math.round(v * 100000) / 100
function capture() {
  const tapes = []
  class Tap extends Old {
    constructor(a) {
      super(a)
      this.tape = []
      tapes.push(this.tape)
    }
    pose(a, sample, t) {
      const { x, z, yaw, age, action, npc, boost, move, vx, vz } = a
      const frame = a.frame ? { pose: a.frame.pose } : null
      const root = { x, z, yaw, age, action, npc, boost, move, vx, vz, frame }
      this.tape.push({ root, sample, t })
      return super.pose(a, sample, t)
    }
  }
  const play = routes({ Legs: Tap })
  assert.equal(tapes.length, 2 * play.length)
  return tapes
}
function render(tape, Type, options) {
  const solver = Object.assign(new Type(tape[0].root), options)
  return tape.map(({ root, sample, t }, i) => {
    assert.equal(i, t)
    if (i) solver.advance(root)
    const f = solver.pose(root, sample, t)
    const moving = solver.swings?.map(Boolean) ?? [0, 1].map((j) => solver.step?.i === j)
    const { x, z, yaw, action, age } = root
    return { ...f, x, z, yaw, action, age, moving, weapon: pointAt(root, f.pose) }
  })
}
function observe(f) {
  const body = new Quaternion().setFromAxisAngle(up, f.yaw)
  const position = new Vector3(f.x, 0, f.z)
  rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const marker = (key, y = 0, z = 0) => {
    const j = rig.i[key]
    return new Vector3(0, y, z)
      .applyQuaternion(rig.rotations[j])
      .add(rig.targets[j])
      .applyQuaternion(body)
      .add(position)
  }
  const feet = ['R', 'L'].map((s, i) => {
    const k = 'foot' + s
    const heel = marker(k, -0.104, -0.044)
    const ball = marker(k, -0.104, 0.091)
    return {
      heel,
      ball,
      knee: marker('shin' + s),
      ankle: marker(k),
      air: f.moving[i],
      samples: [0, 0.078, 0.156].map((x) => marker(k, -0.041, x)),
      error: rig.leftovers[k],
      hand: rig.leftovers['arm' + s],
    }
  })
  return { feet, position, hips: marker('hips') }
}
const bad = (x) => Number(x > 0.001)
function overlap(feet) {
  return feet[0].samples.some((u) => feet[1].samples.some((v) => u.distanceToSquared(v) < 0.12 ** 2))
}
function score(name, streams) {
  const m = {
    name,
    poses: 0,
    steps: 0,
    ik: 0,
    hand: 0,
    locked: 0,
    plane: 0,
    slides: 0,
    transfers: 0,
    still: 0,
    air: 0,
    out: 0,
    near: 0,
    middle: 0,
    midError: 0,
    midSlides: 0,
  }
  const logs = { ik: [], foot: [], knee: [], pelvis: [], drift: [], height: [], mid: [] }
  for (const tape of streams) {
    let prev = null,
      p = null,
      run = 0
    for (const f of tape) {
      const r = observe(f)
      m.poses++
      m.near += Number(overlap(r.feet))
      const unsupported = r.feet.every((x) => Math.min(x.heel.y, x.ball.y) > 0.003)
      run = unsupported ? run + 1 : 0
      m.air += Number(unsupported)
      m.out = Math.max(m.out, run)
      const between = p ? observe(blendFrame(p, f, 0.5)) : null
      if (prev) {
        m.middle++
        logs.pelvis.push(Math.abs(r.hips.y - prev.hips.y))
        m.still += Number(r.position.distanceTo(prev.position) < 1e-8 && r.feet.some((x) => x.air))
      }
      for (const [i, b] of r.feet.entries()) {
        m.ik += bad(b.error)
        m.hand += bad(b.hand)
        logs.ik.push(b.error)
        if (!b.air) {
          const error = Math.max(Math.abs(b.heel.y), Math.abs(b.ball.y))
          m.locked++
          m.plane += bad(error)
          logs.height.push(error)
        }
        if (!prev) continue
        const a = prev.feet[i],
          q = between.feet[i]
        m.steps += Number(a.air && !b.air)
        m.midError += bad(q.error)
        logs.knee.push(a.knee.distanceTo(b.knee))
        logs.foot.push(a.ankle.distanceTo(b.ankle))
        if (!a.air && !b.air) {
          m.transfers++
          const drift = Math.max(
            Math.hypot(b.heel.x - a.heel.x, b.heel.z - a.heel.z),
            Math.hypot(b.ball.x - a.ball.x, b.ball.z - a.ball.z),
          )
          m.slides += bad(drift)
          logs.drift.push(drift)
          const middle = Math.max(q.heel.distanceTo(a.heel), q.ball.distanceTo(a.ball))
          m.midSlides += bad(middle)
          logs.mid.push(middle)
        }
      }
      prev = r
      p = f
    }
  }
  for (const [field, list] of Object.entries(logs)) {
    list.sort((a, b) => a - b)
    m[field + '99'] = mm(list[Math.ceil(0.99 * list.length) - 1])
    m[field + 'Max'] = mm(list.at(-1))
  }
  return m
}
const result = []
const fresh = process.argv.includes('--fresh')
const transfer = fresh || process.argv.includes('--transfer')
function live(name, a) {
  const streams = a.flatMap((r) => [0, 1].map((i) => r.poses.map((p) => p.frames[i])))
  const s = score(name, streams)
  for (const k of ['hit', 'parry', 'score', 'miss', 'blocked', 'won', 'lost'])
    s[k] = a.reduce((n, v) => n + v.events.filter((e) => e.key === k).length, 0)
  result.push(s)
}
if (!transfer) {
  const fixed = capture()
  for (const [name, Type, options] of [
    ['first', Old, {}],
    ['noPreview', Walk, { preview: false }],
    ['noRelease', Walk, { balance: false }],
    ['noLaunch', Walk, { launch: false }],
    ['noStagger', Walk, { stagger: false }],
    ['noSpacing', Walk, { spacing: false }],
    ['all', Walk, {}],
  ])
    result.push(
      score(
        name,
        fixed.map((s) => render(s, Type, options)),
      ),
    )
  for (const [name, Legs] of [
    ['old', Old],
    ['live', Walk],
  ])
    live(name, routes({ Legs }))
} else {
  const samples = (Legs) =>
    Array.from({ length: fresh ? 24 : 16 }, (_, i) =>
      mixRoute(fresh ? 19703449 + i * 75221 : 710567 + i * 35027, { Legs }),
    )
  live('old', samples(Old))
  class Before extends Walk {
    constructor(a) {
      super(a)
      this.spacing = this.prepare = false
    }
  }
  if (!fresh) live('before', samples(Before))
  live('live', samples(Walk))
}
for (const r of result) console.log(JSON.stringify(r))
const path = new URL(
  fresh ? 'planted-fresh.json' : transfer ? 'planted-extra.json' : 'planted.json',
  import.meta.url,
)
if (process.argv.includes('--write')) writeFileSync(path, JSON.stringify(result, null, 2) + '\n')
else if (!process.argv.includes('--inspect')) assert.deepEqual(result, JSON.parse(readFileSync(path)))
