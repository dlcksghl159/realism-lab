/** Landing event vs actual rendered leg. Keep combat and upper body fixed. */
import assert from 'node:assert/strict'
import { writeFileSync, readFileSync } from 'node:fs'
import { Quaternion, Vector3 } from 'three'
import { score, rig, pair } from './foot-cues.mjs'
import { routes, mixRoute } from './routes.mjs'
import { Walk } from '../../web/court/step.js'
import { handInFrame } from '../../web/court/bout.js'

const mm = (x) => Math.round(1e6 * x) / 1000
function solve(f, leg) {
  rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const side = leg ? 'L' : 'R'
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), f.yaw)
  const pos = (name) =>
    rig.targets[rig.i[name + side]]
      .clone()
      .applyQuaternion(turn)
      .add(new Vector3(f.x, 0, f.z))
  return { knee: pos('shin'), ankle: pos('foot'), error: rig.leftovers['foot' + side] }
}
function compare(a, b, split) {
  assert.deepEqual(a.inputs, b.inputs)
  assert.deepEqual(a.events, b.events)
  const u = score(a),
    v = score(b)
  assert.equal(u.plants, v.plants)
  assert.equal(u.samples, v.samples)
  const row = {
    split,
    route: u.route,
    plants: u.plants,
    samples: u.samples,
    before: u.bad,
    after: v.bad,
    initial: u.early,
    final: v.early,
    baseGap: u.maxGap,
    gap: v.maxGap,
    xz: v.maxXZ,
    changed: 0,
    flags: 0,
    knee: 0,
    ankle: 0,
    reach: 0,
    oldJump: 0,
    jump: 0,
    excess: 0,
  }
  const allowed = new Set()
  for (const e of a.events)
    if (e.key === 'foot') {
      for (let i = e.wall; i < a.poses.length; i++) {
        allowed.add(i * 4 + Number(e.npc) * 2 + e.side)
        if (!a.poses[i].hold) break
      }
    }
  assert.equal(a.poses.length, b.poses.length)
  for (let i = 0; i < a.poses.length; i++) {
    const before = a.poses[i],
      after = b.poses[i]
    assert.equal(before.hold, after.hold)
    for (const id of [0, 1]) {
      const old = before.frames[id],
        now = after.frames[id]
      const { feet, moving, ...channels } = old
      const { feet: next, moving: move, ...actual } = now
      assert.deepEqual(channels, actual)
      for (const j of [0, 1]) {
        if (moving[j] === move[j] && feet[j].every((x, k) => x === next[j][k])) continue
        assert(allowed.has(i * 4 + 2 * id + j))
        const p = solve(old, j),
          q = solve(now, j)
        let failed = q.error > 0.001
        row.changed++
        row.reach = Math.max(row.reach, mm(q.error))
        for (const key of ['knee', 'ankle']) {
          const change = p[key].distanceTo(q[key])
          row[key] = Math.max(row[key], mm(change))
          if (change > 0.025) failed = true
          for (const n of [i - 1, i + 1])
            if (a.poses[n]) {
              const previous = p[key].distanceTo(solve(a.poses[n].frames[id], j)[key])
              const jump = q[key].distanceTo(solve(b.poses[n].frames[id], j)[key])
              row.oldJump = Math.max(row.oldJump, mm(previous))
              row.jump = Math.max(row.jump, mm(jump))
              row.excess = Math.max(row.excess, mm(jump - previous))
              if (jump - previous > 0.02) failed = true
            }
        }
        row.flags += Number(failed)
      }
    }
  }
  return row
}
const resume = process.argv.includes('--resume')
function check(split, [a, b, c]) {
  if (!resume) return compare(a, b, split)
  const [initial, late] = pair(a, b, split)
  const row = compare(b, c, split)
  return {
    ...row,
    transfer: initial.early,
    raw: initial.bad,
    high: initial.maxGap,
    delayed: late.delayed,
    wait: late.wait,
    pending: late.pending,
  }
}
const variants = (resume ? ['end', 'late', 'resume'] : ['end', 'anchor']).map((landing) => ({
  Legs: Walk,
  landing,
}))
const start = variants.map((opt) => routes(opt))
const rows = start[0].map((_, i) =>
  check(
    'authored',
    start.map((r) => r[i]),
  ),
)
for (const [split, first, n] of [
  ['development', 187, 48],
  ['held', 18001, 64],
  ['transfer', 24001, 96],
  ...(resume ? [['check', 35001, 128]] : []),
]) {
  for (let j = first; j < first + n; j++)
    rows.push(
      check(
        split,
        variants.map((opt) => mixRoute(j, opt)),
      ),
    )
}
const columns = Object.keys(rows[0])
const csv = [columns.join(','), ...rows.map((r) => columns.map((k) => r[k]).join(','))].join('\n') + '\n'
const path = new URL(resume ? 'foot-resume.csv' : 'foot-anchor.csv', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(path, csv)
else assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), csv)
const report = []
for (const split of new Set(rows.map((x) => x.split))) {
  const list = rows.filter((r) => r.split === split)
  const aggregate = { split }
  for (const k of columns.slice(2))
    aggregate[k] = [
      'plants',
      'samples',
      'before',
      'after',
      'initial',
      'final',
      'changed',
      'flags',
      'transfer',
      'raw',
      'delayed',
      'pending',
    ].includes(k)
      ? list.reduce((n, r) => n + r[k], 0)
      : Math.max(...list.map((r) => r[k]))
  report.push(aggregate)
}
console.table(report)
