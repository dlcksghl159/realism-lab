/** Compare grip interpolation with shoulder-relative wrist interpolation. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { dummy, tip } from './rig-fixture.mjs'
import { mixPose } from '../../web/court/poses.js'

const poses = JSON.parse(readFileSync(new URL('adjusted.json', import.meta.url)))
const rough = JSON.parse(readFileSync(new URL('rough.json', import.meta.url)))
const t = dummy()
const mm = (x) => Math.round(x * 1e6) * 0.001
const joint = (name) => t.targets[t.i[name]].clone()

function sample(p, offsets) {
  let h = t.fit(p)
  if (offsets) {
    const grip = joint('upperR')
      .add(offsets[0])
      .add(new Vector3(0, -0.081, 0.008).applyQuaternion(h.hand))
    const arm = joint('upperL').add(offsets[1])
    h = t.fit(p.slice(0, 8).concat(grip.toArray(), p.slice(11, 14), arm.toArray(), p.slice(17)))
  }
  const errors = Object.values(t.leftovers)
  for (const side of ['R', 'L']) {
    const shoulder = joint('upper' + side),
      elbow = joint('lower' + side),
      wrist = joint('hand' + side)
    assert.ok(Math.abs(shoulder.distanceTo(elbow) - 0.307) < 1e-8)
    assert.ok(Math.abs(elbow.distanceTo(wrist) - 0.263) < 1e-8)
    assert.ok(Math.abs(joint('shin' + side).distanceTo(joint('thigh' + side)) - 0.423) < 1e-8)
    assert.ok(Math.abs(joint('shin' + side).distanceTo(joint('foot' + side)) - 0.415) < 1e-8)
  }
  const goal = new Vector3(0, 0.043, 0.926).applyQuaternion(h.hand).add(new Vector3().fromArray(p, 8))
  return {
    errors,
    tip: tip(h),
    goal,
    relative: ['R', 'L'].map((s) => joint('hand' + s).sub(joint('upper' + s))),
  }
}
function keys(dictionary) {
  return Object.fromEntries(Object.entries(dictionary).map(([k, p]) => [k, sample(p).errors.map(mm)]))
}
function panel(poses, local) {
  const ids = Object.keys(poses)
  const rows = []
  for (const [i, name] of ids.entries())
    for (const other of ids.slice(i + 1)) {
      const pa = poses[name],
        pb = poses[other],
        a = sample(pa),
        b = sample(pb)
      const missed = [0, 0, 0, 0],
        peaks = [0, 0, 0, 0]
      let path = 0,
        phase = 0,
        inside = 0,
        over = 0,
        hurt = 0
      for (let step = 0; step <= 64; step++) {
        const u = step / 64
        const p = mixPose(pa, pb, u)
        const offsets = local ? a.relative.map((value, i) => value.clone().lerp(b.relative[i], u)) : null
        const s = sample(p, offsets)
        const d = s.tip.distanceTo(s.goal)
        if (d > path + 1e-9) {
          path = d
          phase = step
        }
        if (step === 0 || step === 64) continue
        if (d > 0.03) over++
        for (const [k, m] of s.errors.entries()) {
          if (m > 1e-8) missed[k]++
          peaks[k] = Math.max(m, peaks[k])
        }
        if (s.errors[0] > 1e-8 || s.errors[1] > 1e-8) inside++
        if (Math.max(...s.errors) > 1e-8) hurt++
      }
      rows.push([name, other, ...missed, ...peaks.map(mm), inside, hurt, mm(path), phase, over])
    }
  return rows
}
const result = {
  first: keys(rough),
  edited: keys(poses),
  direct: panel(rough, false),
  revised: panel(poses, false),
  relative: panel(poses, true),
}
const outfile = new URL('reach.json', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(outfile, JSON.stringify(result) + '\n')
const recorded = JSON.parse(readFileSync(outfile))
assert.deepEqual(result, recorded)
for (const k of ['direct', 'revised', 'relative']) {
  const panel = result[k]
  const max = panel.reduce((a, b) => (a[12] >= b[12] ? a : b))
  console.log(
    k,
    panel.length,
    panel.filter((r) => r[10]).length,
    panel.reduce((v, r) => v + r[10], 0),
    panel.reduce((v, r) => v + r[14], 0),
    max,
  )
}
