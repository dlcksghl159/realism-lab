/** Curves in a character frame. Spawn a fresh Node process per variant before binding tangents. */
import { poses, mixPose } from '../../web/court/poses.js'
import { handInFrame, upper, Tailor } from '../../web/court/rig.js'
import { Vector3 as V } from 'three'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const method = process.argv[2] || 'carry'
const known = ['pole', 'transport', 'carry', 'fixed', 'limit', 'reach']
assert(known.includes(method))
const reference = new V(0, -1, 0)
function axis(p, h) {
  const shoulder = new V(0.222, 0.283, 0).applyQuaternion(h.torso).add(h.center)
  const d = new V(...p.slice(14, 17)).sub(shoulder).normalize()
  const n = new V(...p.slice(20, 23)).normalize()
  const r = h.torso.clone().invert()
  const arm = d.clone().applyQuaternion(r)
  const x = n.dot(d)
  const b = n.clone().addScaledVector(d, -x).normalize().applyQuaternion(r)
  // Transport the guide back into the plane orthogonal to the down vector.
  b.applyQuaternion(h.torso.clone().setFromUnitVectors(arm, reference))
  let angle = (Math.atan2(b.x, -b.z) * 180) / Math.PI
  if (angle > 120) angle -= 360
  return { angle, gap: Math.sqrt(Math.max(0, 1 - x * x)), avoid: 1 + arm.dot(reference) }
}
const angles = {}
for (const [name, p] of Object.entries(poses)) {
  const a = axis(p, upper(p)).angle
  if (method === 'transport') p[23] = a
  if (method === 'fixed') p[23] = 24
  if (method === 'limit') p[23] = Math.max(-75, Math.min(60, a))
  if (method === 'reach') p[23] = Math.max(-16, Math.min(54, a))
  angles[name] = p[23]
}
const { model, probes, motion, capture } = await import('./skin-source.mjs')
const { actions } = await import('../../web/court/motion.js')
const { blendFrame } = await import('../../web/court/bout.js')
const m = await model(),
  marks = probes(m)
const rig = new Tailor({ spec: m.spec, bones: m.skin, indices: m.bones })
const { targets: p, rotations: q, i } = rig
const local = marks.find((z) => z.name === 'palm').influences[0]
function measure(pose, f) {
  const h = rig.fit(
    pose,
    f?.feet,
    f?.flex ?? 0,
    f ? handInFrame(f) : { bend: method !== 'pole', p: upper(pose).grip, q: upper(pose).hand },
  )
  const u = axis(pose, h)
  const comp = p[i.lowerL].clone().sub(h.center).applyQuaternion(h.torso.clone().invert())
  // Distance from elbow centre to the same three chest capsules as the base zone.
  const clearance = Math.min(
    ...[
      [52, 27, -4, 131],
      [91, 188, -4, 137],
      [98, 241, -3, 118],
    ].map(
      ([w, y, z, r]) =>
        Math.hypot(Math.max(0, Math.abs(comp.x * 1000) - w), comp.y * 1000 - y, comp.z * 1000 - z) - r,
    ),
  )
  const palm = new V(...local.point).applyQuaternion(q[local.joint]).add(p[local.joint])
  return {
    ...u,
    clearance,
    palm,
    elbow: p[i.lowerL].clone(),
    q: q[i.armourL].clone(),
    distance: rig.leftovers.armL,
    outside: comp.x * 1000,
    ht: (comp.y - 0.283) * 1000,
  }
}
const step = 8
function row() {
  const best = {},
    counts = { frames: 0, inside: 0, fast: 0, raised: 0 }
  function update(k, x, at, less = false) {
    assert(Number.isFinite(x))
    if (!best[k] || (less ? best[k].value > x : best[k].value < x)) best[k] = { value: x, at }
  }
  function take(key, end, sample) {
    let last
    for (let i = 0; i <= end * step; i++) {
      const t = i / step,
        at = key + '@' + t
      const a = sample(t)
      for (const k of ['gap', 'avoid', 'clearance', 'outside', 'ht', 'distance'])
        update(k, a[k], at, k !== 'ht' && k !== 'distance')
      if (last) {
        const speed = last.palm.distanceTo(a.palm) * 120 * step
        update('palm', speed, at)
        update('elbow', last.elbow.distanceTo(a.elbow) * 120 * step, at)
        update('plate', ((last.q.angleTo(a.q) * 180) / Math.PI) * step, at)
        if (speed > 20) counts.fast++
      }
      if (a.clearance < 60) counts.inside++
      if (a.ht > 0) counts.raised++
      counts.frames++
      last = a
    }
  }
  return { take, best, counts }
}
function report(title, r) {
  const { best, counts } = r
  console.log(
    method,
    title,
    Object.keys(best)
      .map((k) => k + '=' + best[k].value.toFixed(2))
      .join(' '),
    best.palm.at,
    counts,
  )
  return { best, counts }
}
const check = process.argv.includes('--check')
const inset = process.argv.includes('--inset')
assert(!inset || (check && method === 'carry'))
const output = { method, step, angles }
if (inset) output.target = 'inset'
if (!check) {
  const curves = row()
  for (const [key, motion] of Object.entries(actions))
    curves.take(key, motion.finish, (t) => measure(motion.sample(t)))
  output.actions = report('actions', curves)
  const first = row()
  const { ticks } = capture(600, method)
  for (const side of [0, 1]) {
    const u = motion(m, ticks, side)
    first.take(side, 600, (t) => {
      const f = u.frame(t)
      return measure(f.pose, f)
    })
  }
  output.first = report('first', first)
  const sweep = row()
  for (const [a, p] of Object.entries(poses))
    for (const [b, q] of Object.entries(poses))
      if (a < b) sweep.take(a + '-' + b, 10, (t) => measure(mixPose(p, q, t / 10)))
  output.pairs = report('pairs', sweep)
}
if (check) {
  const { play } = await import('./elbow-play.mjs')
  const runs = row()
  const warnings = []
  let left = null
  for (let id = -1; id < 48; id++) {
    const frames = []
    play(id, method !== 'pole', (g) => frames.push(g.frames()), inset ? 'inset' : 'rim')
    for (const side of [0, 1]) {
      let prev
      runs.take(id + '.' + side, frames.length - 1, (t) => {
        const j = Math.floor(t)
        const f = Number.isInteger(t)
          ? frames[j][side]
          : blendFrame(frames[j][side], frames[j + 1][side], t - j)
        const a = measure(f.pose, f)
        const velocity = prev ? prev.palm.distanceTo(a.palm) * step * 120 : 0
        if (
          (velocity > 30 || a.clearance < 60 || a.avoid < 0.05) &&
          (!left || left.id !== id || left.side !== side || t - left.t > 1)
        ) {
          left = {
            id,
            side,
            t,
            speed: velocity,
            clearance: a.clearance,
            avoid: a.avoid,
            action: f.action,
            age: f.age,
          }
          warnings.push(left)
        }
        prev = a
        return a
      })
    }
  }
  output.held = report('held', runs)
  output.warnings = warnings
  console.log(warnings.length, warnings.slice(0, 2))
}
if (process.argv.includes('--write'))
  await writeFile(
    new URL('elbow-' + method + (inset ? '-inset' : check ? '-check' : '') + '.json', import.meta.url),
    JSON.stringify(output) + '\n',
  )
