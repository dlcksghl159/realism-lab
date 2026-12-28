/** Arm angles on the actual game frames. The opponent and contacts run normally. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { controller } from './grip-input.mjs'
import { Bout, handInFrame } from '../../web/court/bout.js'
import { chain, upper } from '../../web/court/rig.js'
import { hold } from '../../web/court/grip.js'
import { demonstrate } from '../../web/court/demo.js'
import { poses, mixPose } from '../../web/court/poses.js'

const d = (x) => (180 * x) / Math.PI
const diff = (a, b) => a.clone().sub(b)
const rnd = (x) => Math.round(x * 1000) / 1000
const toMM = (x) => x * 1000
const names = ['attached', 'free', 'planned']
function sample(h, p, rule, spin) {
  const a =
    rule === 'attached'
      ? { arm: h.arm, rot: h.hand, wrist: h.arm.end, socket: h.arm.end }
      : hold(p, h, chain, rule === 'planned' ? spin : undefined)
  const { arm, rot, wrist, socket } = a
  const contact = new Vector3(0, -0.081, 0.008).applyQuaternion(rot).add(socket)
  assert(contact.distanceTo(h.grip) < 1e-8)
  const shaft = new Vector3(0, 0, 1)
  assert(shaft.clone().applyQuaternion(h.hand).distanceTo(shaft.applyQuaternion(rot)) < 1e-8)
  const angle = d(diff(arm.mid, arm.end).angleTo(diff(wrist, h.grip)))
  return { angle, rot, elbow: arm.mid, arm: toMM(arm.error) }
}
function make(names) {
  return Object.fromEntries(
    names.map((k) => [
      k,
      {
        samples: 0,
        over: 0,
        peak: 0,
        error: 0,
        far: 0,
        turn: 0,
        fast: 0,
        shift: 0,
        jump: 0,
        changes: 0,
      },
    ]),
  )
}
function score(dest, last, h, p, spin, id, problems) {
  for (const [rule, s] of Object.entries(dest)) {
    const v = sample(h, p, rule, spin)
    assert(Number.isFinite(v.angle) && Number.isFinite(v.arm))
    s.samples++
    s.over += v.angle > 60
    s.peak = Math.max(s.peak, rnd(v.angle))
    s.error = Math.max(s.error, rnd(v.arm))
    s.far += v.arm > 1
    let turn = 0
    if (last[rule]) {
      const u = last[rule]
      turn = d(v.rot.angleTo(u.rot))
      const shift = toMM(v.elbow.distanceTo(u.elbow))
      s.turn = Math.max(s.turn, rnd(turn))
      s.fast += turn > 60
      s.shift = Math.max(s.shift, rnd(shift))
      s.jump += shift > 90
      s.changes++
    }
    if (rule === 'planned' && (turn > 60 || v.angle > 60 || v.arm > 1))
      problems.push([id, rnd(turn), rnd(v.angle), rnd(v.arm)])
    last[rule] = v
  }
}
function panel() {
  const controls = names.slice(0, 2)
  const keys = make(controls),
    pair = make(controls),
    posesByName = {}
  const list = Object.keys(poses)
  for (let i = 0; i < list.length; i++) {
    const a = list[i],
      pose = poses[a],
      h = upper(pose)
    const row = {}
    score(keys, row, h, pose)
    posesByName[a] = controls.map((k) => rnd(row[k].angle))
    for (const b of list.slice(i + 1)) {
      const last = {}
      for (let j = 0; j <= 64; j++) {
        const p = mixPose(a, b, j / 64)
        score(pair, last, upper(p), p)
      }
    }
  }
  return { keys, pair, posesByName }
}

function tapes(seeds) {
  const ticks = make(names),
    mid = make(names)
  const result = { routes: seeds.length, ticks, mid, events: 0, held: 0, problems: [], between: [] }
  for (const seed of seeds) {
    const mixed = typeof seed === 'number'
    const input = mixed ? controller(seed) : seed === 'win' ? demonstrate : () => ({})
    const opts = { target: 'rim', resist: 'firm', practice: mixed }
    const g = new Bout({ ...opts, grasp: true }),
      baseline = new Bout(opts)
    const last = [{}, {}]
    let t = 0
    while (t++ < (mixed ? 1050 : 1300)) {
      const u = input(g),
        count = g.ordinal
      g.step(u)
      baseline.step(u)
      assert.equal(g.ordinal, baseline.ordinal)
      if (g.ordinal !== count) {
        assert.deepEqual(g.events.slice(count - g.ordinal), baseline.events.slice(count - g.ordinal))
        result.events += g.ordinal - count
      }
      const held = g.frames()[0] === g.previous[0]
      if (held) result.held++
      for (const [i, f] of g.frames().entries()) {
        const z = baseline.frames()[i]
        assert(f.weapon.p.equals(z.weapon.p) && f.weapon.q.equals(z.weapon.q))
        assert.equal(f.x, z.x)
        assert.equal(f.z, z.z)
        assert.equal(f.yaw, z.yaw)
        const id = [seed, t, i, f.action, f.age]
        score(ticks, last[i], upper(f.pose, handInFrame(f)), f.pose, f.twist, id, result.problems)
        if (held) continue
        const b = g.image(0.5)[i]
        score(mid, {}, upper(b.pose, handInFrame(b)), b.pose, b.twist, id, result.between)
      }
      if (g.resultAge >= 120) break
    }
    assert.equal(g.unsure, 0)
  }
  return result
}
const series = (start, n) => Array.from({ length: n }, (_, i) => start + i)
const data = {
  ...panel(),
  authored: tapes(['win', 'loss']),
  early: tapes(series(6200, 16)),
  extra: tapes(series(31001, 64)),
}
for (const [name, s] of Object.entries(data)) {
  if (name === 'posesByName') continue
  if (!s.ticks) {
    console.log(name, JSON.stringify(s))
    continue
  }
  console.log(
    name,
    s.events,
    s.held,
    JSON.stringify(s.ticks),
    JSON.stringify(s.mid.planned),
    s.problems.length,
    s.between.length,
  )
}
const file = new URL('grip.json', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
else assert.deepEqual(data, JSON.parse(readFileSync(file)))
