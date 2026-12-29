import assert from 'node:assert/strict'
import { MeshBVH } from 'three-mesh-bvh'
import { Box3, Matrix4 } from 'three'
import { kingfisher } from '../../web/reed/actor.mjs'
import { willow } from '../../web/reed/willow.mjs'
import { V } from '../../web/reed/form.mjs'
import { LOOP, RELEASE, TOUCH } from '../../web/reed/track.mjs'

const interval = Number(process.argv[2] ?? 1)
const detail = Number(process.argv[3] ?? 1)
if (!(interval > 0 && Number.isInteger(interval) && detail > 0 && detail <= 1))
  throw Error('Expected integer milliseconds and detail up to one')
const { step, pose } = kingfisher(undefined, detail, false, process.argv.includes('--portrait'))
const branch = new MeshBVH(willow(detail), { indirect: true })
const fields = Object.keys(pose)
const version = {},
  hits = Object.fromEntries(fields.map((key) => [key, []]))
for (const mesh of Object.values(pose)) {
  const g = mesh.geometry
  g.boundsTree = new MeshBVH(g, { indirect: true })
  g.boundingBox = new Box3()
}
const foot = pose.legs
const position = foot.geometry.attributes.position
const bind = position.array.slice(),
  p = V()
let planted = 0,
  slip = 0,
  walk = 0,
  missing = 0
const unplanned = []
for (let ms = 0; ms < Math.round(LOOP * 1000); ms += interval) {
  const s = step(ms / 1000)
  if (s.grounded) {
    planted++
    for (let i = 0; i < position.count; i++) {
      if (bind[i * 3 + 1] > 1.87) continue
      p.fromBufferAttribute(position, i).applyMatrix4(foot.matrixWorld)
      const dist = Math.hypot(p.x - bind[i * 3], p.y - bind[i * 3 + 1], p.z - bind[i * 3 + 2])
      slip = Math.max(slip, dist)
    }
  }
  for (const key of fields) {
    const mesh = pose[key],
      g = mesh.geometry
    if (g.attributes.position.version !== version[key]) {
      g.boundsTree.refit()
      g.boundsTree.getBoundingBox(g.boundingBox)
      version[key] = g.attributes.position.version
    }
    const hit = branch.intersectsGeometry(g, mesh.matrixWorld)
    if (hit) hits[key].push(ms)
    if (key === 'legs') {
      if (!hit && s.grounded) missing++
      if (hit && !s.grounded) unplanned.push(ms)
    }
  }
  walk++
}
function spans(rows) {
  const list = []
  for (const t of rows) {
    const v = list.at(-1)
    if (v && v[1] + interval === t) v[1] = t
    else list.push([t, t])
  }
  return list
}
// Restore just the extra dip from the first dense test, leaving every
// other change in place. This is a sensitivity check on the final geometry.
const lower = new Matrix4(),
  original = []
for (let j = 0; j < 251; j += interval) {
  const t = j / 1000
  step(RELEASE + TOUCH + t)
  lower.copy(pose.body.matrixWorld)
  lower.elements[13] -= (2.29 - 1.12) * Math.sin(32 * t) * Math.exp(-11 * t)
  if (branch.intersectsGeometry(pose.body.geometry, lower)) original.push(j)
}
console.log('deeper landing', original.length, spans(original))
if (detail === 1 && interval <= 10) assert(original.length > 0, 'Landing control must detect crossing')

const feet = hits.legs
delete hits.legs
console.log({ walk, planted, slip, contact: feet.length, missing, unplanned: spans(unplanned) })
console.log('foot spans', spans(feet).slice(0, 12))
for (const [k, rows] of Object.entries(hits)) console.log(k, rows.length, spans(rows).slice(0, 12))
assert.equal(missing, 0, 'Feet lost contact during a plant')
assert.equal(unplanned.length, 0, 'Feet touched the perch outside the plant')
assert(slip < 0.00001, 'Planted points slipped')
for (const [field, rows] of Object.entries(hits))
  assert.equal(rows.length, 0, field + ' intersects the branch')
