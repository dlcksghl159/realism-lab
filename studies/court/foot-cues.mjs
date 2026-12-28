/** Test the event clock against a solved boot in world space. */
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3, Quaternion } from 'three'
import { dummy } from './rig-fixture.mjs'
import { routes, mixRoute } from './routes.mjs'
import { Walk } from '../../web/court/step.js'
import { handInFrame } from '../../web/court/bout.js'

const rig = dummy()
const yAxis = new Vector3(0, 1, 0)
const mm = (x) => Math.round(x * 1e6) / 1e3
function record(f, e) {
  rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const id = rig.i[e.side ? 'footL' : 'footR']
  const rotation = new Quaternion().setFromAxisAngle(yAxis, f.yaw)
  function point(z) {
    const p = new Vector3(0, -0.104, z)
      .applyQuaternion(rig.rotations[id])
      .add(rig.targets[id])
      .applyQuaternion(rotation)
    return p.add(new Vector3(f.x, 0, f.z))
  }
  const contact = point(0.036)
  const height = Math.abs(Math.min(point(-0.044).y, point(0.091).y))
  const horizontal = Math.hypot(contact.x - e.at[0], contact.z - e.at[2])
  assert(Number.isFinite(height + horizontal))
  return { height, horizontal, failed: Number(height > 0.003 || horizontal > 0.02) }
}
const steps = (g) => g.events.filter((e) => e.key === 'foot')
function score(g) {
  const row = { route: g.key, plants: 0, samples: 0, early: 0, bad: 0, maxGap: 0, maxXZ: 0 }
  for (const e of steps(g)) {
    row.plants++
    for (let i = e.wall; i < g.poses.length; i++) {
      const p = g.poses[i]
      const v = record(p.frames[Number(e.npc)], e)
      row.samples++
      row.bad += v.failed
      if (i === e.wall) row.early += v.failed
      row.maxGap = Math.max(row.maxGap, mm(v.height))
      row.maxXZ = Math.max(row.maxXZ, mm(v.horizontal))
      if (!p.hold) break
    }
  }
  return row
}
const marker = ({ npc, side, at, yaw, velocity, lift }) => ({ npc, side, at, yaw, velocity, lift })
function pair(a, b, split) {
  assert.deepEqual(a.inputs, b.inputs)
  assert.deepEqual(a.poses, b.poses)
  const other = (g) => g.events.filter((e) => e.key !== 'foot').map((e) => ({ ...e, id: 0 }))
  assert.deepEqual(other(a), other(b))
  const out = [score(a), score(b)]
  let delayed = 0,
    wait = 0,
    pending = 0
  for (const npc of [false, true])
    for (const leg of [0, 1]) {
      const stream = (g) => steps(g).filter((e) => e.npc === npc && e.side === leg)
      const from = stream(a),
        to = stream(b)
      assert.deepEqual(from.slice(0, to.length).map(marker), to.map(marker))
      for (const [j, e] of from.entries()) {
        if (!to[j]) {
          assert(a.poses.slice(e.wall, -1).every((p) => p.hold > 0))
          assert.equal(j, from.length - 1)
          pending++
          continue
        }
        const d = to[j].wall - e.wall
        if (d !== 0) {
          assert(d > 0 && d === a.poses[e.wall].hold + 1)
          wait = Math.max(wait, d)
          delayed++
        }
      }
    }
  return out.map((x, i) => ({
    split,
    policy: i ? 'resolved' : 'transfer',
    ...x,
    delayed: i ? delayed : 0,
    wait: i ? wait : 0,
    pending: i ? pending : 0,
  }))
}
// Exported scoring also supports the separately specified sole adjustment.
export { record, score, rig }
const variants = ['end', 'late'].map((landing) => ({ Legs: Walk, landing }))
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const start = variants.map((opt) => routes(opt))
  const rows = start[0].flatMap((r, i) => pair(r, start[1][i], 'authored'))
  for (const [split, first, n] of [
    ['development', 187, 48],
    ['held', 18001, 64],
  ]) {
    for (let j = first; j < first + n; j++)
      rows.push(...pair(...variants.map((opt) => mixRoute(j, opt)), split))
  }
  const columns = Object.keys(rows[0])
  const csv =
    [columns.join(','), ...rows.map((r) => columns.map((k) => r[k]).join(','))].join('\n') + '\n'
  const path = new URL('foot-cues.csv', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(path, csv)
  else assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), csv)
  const report = []
  for (const split of ['authored', 'development', 'held'])
    for (const policy of ['transfer', 'resolved']) {
      const list = rows.filter((r) => r.split === split && r.policy === policy)
      const aggregate = { split, policy }
      for (const k of columns.slice(3))
        aggregate[k] = ['maxGap', 'maxXZ', 'wait'].includes(k)
          ? Math.max(...list.map((r) => r[k]))
          : list.reduce((n, r) => n + r[k], 0)
      report.push(aggregate)
    }
  console.table(report)
}
