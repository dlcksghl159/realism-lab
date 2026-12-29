/** Test the actual triangle surface under a crossing switch, not just the ideal curve. */
import assert from 'node:assert/strict'
import { writeFile, readFile } from 'node:fs/promises'
import { Vector3, Matrix4, Box3, Ray, DoubleSide } from 'three'
import { parts, solid, hits, mm } from './solids.mjs'
import { axlePose, offset } from '../../skills/realism-lab/scripts/carriage.mjs'
import { engine, wagon, rail, routes, home, last } from '../../web/line/rail.mjs'
import { lineUp, locomotive, wheelset } from '../../web/line/pose.mjs'

const quality = process.argv.includes('--small') ? '-s' : ''
const quick = process.argv.includes('--quick')
const joint = await parts('points' + quality)
const track = await parts('rail' + quality)
const bed = await parts('sleepers' + quality)
const motor = await parts('engine' + quality)
const cart = await parts('wagon' + quality)
const v = new Vector3()
function pile(list) {
  const p = [],
    t = []
  for (const a of list) {
    const pos = a.geo.attributes.position
    const base = p.length / 3
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(a.matrix)
      p.push(v.x, v.y, v.z)
    }
    for (const id of a.geo.index.array) t.push(base + id)
  }
  return { ...solid(p, t), matrix: new Matrix4() }
}
const ray = new Ray(new Vector3(), new Vector3(0, -1, 0))
const all = []
const inverted = process.argv.includes('--inverted')
for (const lane of routes) {
  const setting = [Number(lane.lane === 0), Number(lane.lane === 2)]
  lineUp(joint.rig, inverted ? setting.map((a) => 1 - a) : setting)
  const rails = pile([...track.bodies, ...joint.bodies])
  const fixed = [rails, bed.bodies[0]]
  for (const unit of [engine, wagon]) {
    const isLoco = unit === engine
    const { rig, bodies } = isLoco ? motor : cart
    const kinematic = isLoco ? locomotive : wheelset
    const wheels = bodies.filter((b) => /^(tyre|axle)/.test(b.name))
    const stats = {
      lane: lane.lane,
      model: isLoco ? 'engine' : 'wagon',
      centres: 0,
      supports: 0,
      misses: 0,
      longest: 0,
      deepest: 0,
      metal: 0,
      other: 0,
      blocked: 0,
    }
    const failed = new Box3()
    const support = new Vector3()
    const stride = quick ? 2 : 0.5
    const end = lane.station(isLoco ? last - 83 : last)
    for (let s = home; s < end; s += stride) {
      const a = axlePose(lane.point, s, unit.span)
      stats.centres++
      for (const at of [-unit.span * 0.5, unit.span * 0.5]) {
        for (const d of [-rail, rail]) {
          const [x, z] = offset(a, at, d)
          ray.origin.set(x, 0.016, z)
          const top = rails.bvh.raycastFirst(ray, DoubleSide, 0, 0.048)
          stats.supports++
          if (top) {
            stats.deepest = Math.max(stats.deepest, 0.0 - top.point.y)
          } else {
            stats.misses++
            support.set(x, 0, z)
            const closest = rails.bvh.closestPointToPoint(support)
            if (closest.distance > stats.longest) {
              stats.longest = closest.distance
              stats.where = [s, x, z]
            }
          }
        }
      }
      // Test both flanges and both sides of each axle using the rendered transforms.
      if (quick && s % 6 !== 0) continue
      const before = stats.other
      kinematic(rig, a)
      rig.updateMatrixWorld()
      for (const wheel of wheels) {
        const part = { ...wheel, matrix: new Matrix4().multiplyMatrices(rig.matrixWorld, wheel.matrix) }
        for (const [index, solidPart] of fixed.entries()) {
          hits(solidPart, part, (segment) => {
            if (index || Math.abs(segment.start.y) > 0.004 || Math.abs(segment.end.y) > 0.004) {
              stats.other++
              failed.expandByPoint(segment.start).expandByPoint(segment.end)
            } else stats.metal++
            return false
          })
        }
      }
      if (stats.other > before) stats.blocked++
    }
    if (stats.other) stats.failed = mm(failed)
    if (!inverted) {
      assert.equal(stats.other, 0)
      assert(stats.longest < 0.041 && stats.deepest < 0.027 && stats.misses <= 5)
    } else if (!quick) assert(stats.other > 0 && stats.blocked > 0)
    const round = (n) => Number(n.toFixed(6))
    const row = { ...stats, longest: round(stats.longest), deepest: round(stats.deepest) }
    if (row.where) row.where = row.where.map(round)
    all.push(row)
    console.log(
      row.lane,
      row.model,
      row.supports,
      row.misses,
      row.longest,
      row.deepest,
      row.blocked,
      row.other,
    )
  }
}
if (process.argv.includes('--write') || process.argv.includes('--check')) {
  assert(!quick)
  const file = new URL(
    'turnouts' + (quality || '') + (inverted ? '-inverted' : '') + '.json',
    import.meta.url,
  )
  if (process.argv.includes('--write')) await writeFile(file, JSON.stringify(all, null, 2) + '\n')
  else assert.deepEqual(all, JSON.parse(await readFile(file)))
}
