/** Offline distance to the published, quantized and skinned triangles. */
import assert from 'node:assert/strict'
import { Box3, BufferGeometry, Float32BufferAttribute, Matrix4, Vector3 } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { readFileSync, existsSync } from 'node:fs'
import { decode } from '../../web/court/mesh.js'
import { handInFrame } from '../../web/court/bout.js'
import { dummy } from './rig-fixture.mjs'

const local = new URL('../../.local/court/site/gear/guards.bin', import.meta.url)
const published = new URL('../../docs/court/gear/guards.bin', import.meta.url)
const src = process.argv.includes('--local') || !existsSync(published) ? local : published
const model = await decode(Uint8Array.from(readFileSync(src)).buffer)
const { position, links } = model.geometry.attributes
const ids = model.geometry.index.array
const rig = dummy()
assert.deepEqual(model.spec.rests, rig.spec.rests)
const bind = new Float32BufferAttribute(new Float32Array(position.count * 3), 3)
const pose = new Float32BufferAttribute(new Float32Array(position.count * 3), 3)
const names = Array.from({ length: position.count }, (_, i) => {
  bind.setXYZ(
    i,
    position.getX(i) * model.scale,
    position.getY(i) * model.scale,
    position.getZ(i) * model.scale,
  )
  return model.spec.joints[links.getX(i)]
})
const start = rig.rest[rig.i.sword].z
const groups = { steel: [], suit: [], core: [], hand: [] }
for (let i = 0; i < ids.length; i += 3) {
  const a = ids[i],
    b = ids[i + 1],
    c = ids[i + 2]
  const name = names[a]
  if (name === 'sword') {
    if (Math.max(bind.getZ(a), bind.getZ(b), bind.getZ(c)) > start + 0.151) groups.steel.push(a, b, c)
  } else if (!/^(plume|knot)/.test(name)) {
    groups.suit.push(a, b, c)
    if (/^(head|chest|hips|armour)/.test(name)) groups.core.push(a, b, c)
    if (/^(upper|lower|hand|armour)/.test(name)) groups.hand.push(a, b, c)
  }
}
const cache = {}
function mesh(name) {
  if (!cache[name]) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', name === 'steel' ? bind : pose)
    geo.setIndex(groups[name])
    geo.boundsTree = new MeshBVH(geo)
    if (name === 'steel') {
      geo.boundingBox = geo.boundsTree.getBoundingBox(new Box3())
    }
    cache[name] = geo
  }
  return cache[name]
}
export function labels() {
  return Object.fromEntries(Object.entries(groups).map(([k, a]) => [k, a.length / 3]))
}
function attach(f) {
  rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const root = new Matrix4().makeRotationY(f.yaw).setPosition(f.x, 0, f.z)
  return rig.bones.map((m) => root.clone().multiply(m))
}
function place(f) {
  const matrices = attach(f)
  const a = new Vector3(),
    b = new Vector3()
  for (let i = 0; i < position.count; i++) {
    a.fromBufferAttribute(bind, i)
    b.copy(a).applyMatrix4(matrices[links.getY(i)])
    a.applyMatrix4(matrices[links.getX(i)]).lerp(b, links.getZ(i) / 255)
    pose.setXYZ(i, a.x, a.y, a.z)
  }
  return matrices[rig.i.sword]
}
const mm = (d) => Math.round(d * 1e6) * 0.001
export function distances(frames, ev, kinds = ['core', 'suit']) {
  const attack = attach(frames[ev.attacker])[rig.i.sword]
  const guard = ev.key === 'parry'
  const defence = guard ? attach(frames[1 - ev.attacker])[rig.i.sword] : place(frames[1 - ev.attacker])
  const steel = mesh('steel')
  const result = {}
  for (const key of guard ? ['steel'] : kinds) {
    const target = mesh(key)
    if (!guard) target.boundsTree.refit()
    const move = guard ? defence.clone().invert().multiply(attack) : attack
    const hit = {},
      blade = {}
    const nearest = target.boundsTree.closestPointToGeometry(steel, move, hit, blade)
    assert(nearest && Number.isFinite(nearest.distance))
    const spot = new Vector3().fromArray(ev.at)
    const at = target.boundsTree.closestPointToPoint(
      guard ? spot.clone().applyMatrix4(defence.clone().invert()) : spot,
    )
    const mark = steel.boundsTree.closestPointToPoint(spot.clone().applyMatrix4(attack.clone().invert()))
    assert(at && mark)
    result[key] = {
      gap: mm(hit.distance),
      blade: mm(mark.distance),
      marker: mm(at.distance),
      part: names[target.index.getX(hit.faceIndex * 3)],
      near: names[target.index.getX(at.faceIndex * 3)],
    }
  }
  return result
}
// The plates and coat above the belt have a single parent per triangle.
// Keep a BVH in bind space per zone and move the query into its space.
const targets = ['hips', 'chest', 'head', 'armourR', 'armourL']
const zones = new Map()
export function parts() {
  if (zones.size) return zones
  for (const name of targets) {
    const indices = []
    for (let j = 0; j < groups.core.length; j += 3) {
      const [a, b, c] = groups.core.slice(j, j + 3)
      if (names[a] !== name) continue
      assert.equal(names[b], name)
      assert.equal(names[c], name)
      assert.equal(links.getZ(a) + links.getZ(b) + links.getZ(c), 0)
      indices.push(a, b, c)
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', bind)
    geo.setIndex(indices)
    geo.boundsTree = new MeshBVH(geo)
    geo.boundingBox = geo.boundsTree.getBoundingBox(new Box3())
    zones.set(name, geo)
  }
  return zones
}
export function articulated(attack, defender, measure = false, mark = null) {
  const bladeMat = attach(attack)[rig.i.sword]
  const body = attach(defender)
  const steel = mesh('steel')
  let best = Infinity,
    part,
    offset = Infinity
  for (const [name, geo] of parts()) {
    const move = body[rig.i[name]].clone().invert().multiply(bladeMat)
    if (!measure) {
      if (geo.boundsTree.intersectsGeometry(steel, move)) return true
    } else {
      if (mark) {
        const center = new Vector3().fromArray(mark).applyMatrix4(body[rig.i[name]].clone().invert())
        const nearest = geo.boundsTree.closestPointToPoint(center)
        offset = Math.min(offset, nearest.distance)
      }
      const hit = geo.boundsTree.closestPointToGeometry(steel, move, {}, null, 0, best)
      if (hit && hit.distance < best) {
        best = hit.distance
        part = name
      }
    }
  }
  if (!measure) return false
  const point =
    mark &&
    steel.boundsTree.closestPointToPoint(
      new Vector3().fromArray(mark).applyMatrix4(bladeMat.clone().invert()),
    )
  return { part, gap: mm(best), ...(point ? { marker: mm(offset), blade: mm(point.distance) } : {}) }
}
/** Freeze just the scoring blade and rigid head for two independent screen passes. */
export function closeup(attack, defender) {
  const sword = attach(attack)[rig.i.sword],
    head = attach(defender)[rig.i.head]
  function extract(geo, world) {
    const points = [],
      triangles = []
    const table = new Map()
    for (const i of geo.index.array) {
      if (!table.has(i)) {
        table.set(i, points.length / 3)
        points.push(...new Vector3().fromBufferAttribute(bind, i).applyMatrix4(world).toArray())
      }
      triangles.push(table.get(i))
    }
    return { points, triangles }
  }
  const blade = mesh('steel'),
    mask = parts().get('head')
  const toHead = head.clone().invert().multiply(sword)
  const a = {},
    b = {}
  const found = mask.boundsTree.closestPointToGeometry(blade, toHead, a, b)
  assert(found && Number.isFinite(a.distance))
  const pointA = a.point.applyMatrix4(head),
    pointB = b.point.applyMatrix4(sword)
  assert(Math.abs(pointA.distanceTo(pointB) - a.distance) < 1e-6)
  return {
    blade: extract(blade, sword),
    mask: extract(mask, head),
    near: { head: pointA.toArray(), blade: pointB.toArray(), gap: mm(a.distance) },
  }
}
