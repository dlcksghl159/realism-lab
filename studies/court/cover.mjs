/** Trace view rays against the game mesh at the parry. No GPU depth buffer is required. */
import { Walk as Rehearsal } from './initial.mjs'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { Matrix4, Vector3, Ray, Box3, PerspectiveCamera } from 'three'
import { decode } from '../../web/court/mesh.js'
import { Bout, handInFrame } from '../../web/court/bout.js'
import { gap, angleTo } from '../../web/court/motion.js'
import { viewBasis, putCamera } from '../../web/court/bounds.js'
import { Director } from '../../web/court/lock.js'
import { demonstrate } from '../../web/court/demo.js'
import { dummy } from './rig-fixture.mjs'

const local = new URL('../../.local/court/site/gear/guards.bin', import.meta.url)
const publicAsset = new URL('../../docs/court/gear/guards.bin', import.meta.url)
const bytes = readFileSync(
  process.argv.includes('--local') || !existsSync(publicAsset) ? local : publicAsset,
)
const model = await decode(Uint8Array.from(bytes).buffer)
const { position, links } = model.geometry.attributes
const ids = model.geometry.index.array
const rig = dummy()
assert.deepEqual(model.spec.rests, rig.spec.rests)
const cam = new PerspectiveCamera(42, 16 / 9, 0.055, 180)
const tmp = new Vector3()
const joint = rig.i.sword

// In buffer order, pose once and group consecutive triangles in small AABBs.
// A slab is only a rejection test. An accepted obstruction must hit a triangle.
function skin(f, actor) {
  rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const root = new Matrix4().makeRotationY(f.yaw).setPosition(f.x, 0, f.z)
  const matrices = rig.bones.map((m) => root.clone().multiply(m))
  const points = []
  for (let i = 0; i < position.count; i++) {
    const p = new Vector3().fromBufferAttribute(position, i).multiplyScalar(model.scale)
    tmp.copy(p).applyMatrix4(matrices[links.getY(i)])
    points.push(p.applyMatrix4(matrices[links.getX(i)]).lerp(tmp, links.getZ(i) / 255))
  }
  const groups = []
  let group
  for (let j = 0; j < ids.length; j += 3) {
    const i = ids[j],
      k = ids[j + 1],
      l = ids[j + 2]
    if (j % 192 === 0) {
      group = { box: new Box3(), faces: [] }
      groups.push(group)
    }
    const sword = links.getX(i) === joint && links.getX(k) === joint && links.getX(l) === joint
    group.box.expandByPoint(points[i]).expandByPoint(points[k]).expandByPoint(points[l])
    group.faces.push([points[i], points[k], points[l], sword, actor, model.spec.joints[links.getX(i)]])
  }
  return groups
}
function covered(all, goal, brute = false) {
  const start = cam.position
  const ray = new Ray(start, goal.clone().sub(start).normalize())
  const depth = start.distanceTo(goal)
  // A blade sample is on or inside the steel. Ignore that weapon and the
  // other sword, and require 2 mm separation to a closer non-sword surface.
  for (const g of all) {
    if (!brute && !ray.intersectsBox(g.box)) continue
    for (const [a, b, c, sword] of g.faces) {
      if (sword) continue
      if (ray.intersectTriangle(a, b, c, false, tmp) && start.distanceTo(tmp) < depth - 0.002)
        return true
    }
  }
  return false
}
function along({ p, q }, x) {
  return new Vector3(0, 0.051 * x * x - 0.008 * x, 0.122 + 0.804 * x).applyQuaternion(q).add(p)
}
function separation(a, b) {
  const chord = (f) => {
    const p = along(f.weapon, 0).project(cam),
      q = along(f.weapon, 1).project(cam)
    return new Vector3((p.x - q.x) * cam.aspect, p.y - q.y, 0)
  }
  const m = chord(a),
    n = chord(b)
  return (180 * Math.acos(Math.min(1, Math.abs(m.dot(n)) / (m.length() * n.length())))) / Math.PI
}
function pose(forward, at) {
  const g = new Bout({ Legs: Rehearsal })
  while (g.clock.wall < 238 && !g.replies) {
    const age = g.enemy.action === 'cross' ? g.enemy.age : null
    g.step({ forward: age !== null && age < at ? forward : 0, edges: age === at ? ['ward'] : [] })
  }
  assert.equal(g.replies, 1)
  return g
}
// Find which part actually occluded the reported steel surface at tick 489.
// For this diagnostic include the other weapon. Label a triangle by its
// first vertex's primary joint, an approximation on blended armor panels.
function firstHit(actor, cover, camera, goal) {
  let key = '',
    gap = 0
  const start = camera.position
  const ray = new Ray(start, goal.clone().sub(start).normalize())
  const distance = start.distanceTo(goal)
  for (const g of cover) {
    if (!ray.intersectsBox(g.box)) continue
    for (const [a, b, c, sword, part, joint] of g.faces) {
      if (sword && part === actor) continue
      if (
        ray.intersectTriangle(a, b, c, false, tmp) &&
        distance - start.distanceTo(tmp) > gap + 0.000001
      ) {
        gap = distance - start.distanceTo(tmp)
        key = part + '_' + joint
      }
    }
  }
  return key || '.'
}
function probes(frames, cover, camera, target = 1) {
  let { p, q } = frames[target].weapon
  return Array.from({ length: 48 }, (_, i) => {
    const x = 0.039 + (0.961 * (i + 0.5)) / 48
    const v = new Vector3(0, 0.051 * x * x - 0.008 * x, 0.122 + 0.804 * x).applyQuaternion(q).add(p)
    return firstHit(target, cover, camera, v)
  })
}
function explain(t, delta = 0, shoulder = -1) {
  let g = new Bout()
  while (g.clock.wall < t) g.step(demonstrate(g))
  let frames = g.image(1),
    cover = frames.flatMap(skin),
    d = new Director()
  d.shoulder = shoulder
  d.flank += delta
  let result = []
  for (let a of [16 / 9, 360 / 780]) {
    const c = d.frame(frames, 1, a, true)
    let p = probes(frames, cover, c)
    let q = {}
    for (let k of p) q[k] = (q[k] || 0) + 1
    result.push(q)
  }
  console.log(t, delta, result)
}
if (process.argv.includes('--parts')) {
  explain(489)
  explain(489, 0.196)
  explain(489, -0.15)
  explain(180)
  explain(762)
  explain(762, 0, 1)
  process.exit(0)
}
const offsets = [-0.6, -0.23, 0, 0.23, 0.6]
const angles = [0.8, 0.984, 1.175, 1.4, 1.57, 1.86]
const tilts = [0.065, 0.201, 0.388]
const rows = []
for (const speed of offsets) {
  const game = pose(speed, 70)
  const frames = game.frames(),
    [a, b] = frames
  const surfaces = frames.flatMap(skin)
  const target = new Vector3().fromArray(game.touch.at)
  const origin = new Vector3((a.x + b.x) * 0.5, 1.05, (a.z + b.z) * 0.5)
  const probes = frames.flatMap((f) => Array.from({ length: 9 }, (_, i) => along(f.weapon, i / 8)))
  for (const angle of angles)
    for (const tilt of tilts)
      for (const sign of [-1, 1]) {
        const heading = angleTo(a, b) + sign * angle
        putCamera(cam, origin, viewBasis(heading, tilt), [0, 0, 4.34], 16 / 9)
        const blocked = covered(surfaces, target)
        if (angle === 1.175 && tilt === 0.201) assert.equal(blocked, covered(surfaces, target, true))
        const bits = probes.map((p) => +covered(surfaces, p))
        assert(
          probes.concat(target).every((p) => {
            const q = p.clone().project(cam)
            return Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) <= 1
          }),
        )
        rows.push({
          speed,
          gap: Math.round(1000 * gap(a, b)),
          angle: sign * angle,
          tilt,
          blocked,
          hidden: bits.reduce((x, y) => x + y, 0),
          degrees: Math.round(10 * separation(a, b)) / 10,
          bits: bits.join(''),
        })
      }
}
const path = new URL('cover.json', import.meta.url)
if (process.argv.includes('--write'))
  writeFileSync(path, '[\n' + rows.map((row) => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n')
else assert.deepEqual(rows, JSON.parse(readFileSync(path)))
const out = []
for (const sign of [1, -1])
  for (const a of angles) {
    const subset = rows.filter((r) => r.angle === a * sign)
    const dim = subset.filter((r) => r.tilt === 0.201)
    const stat = (r) => [
      r.filter((x) => x.blocked).length,
      r.reduce((sum, x) => sum + x.hidden, 0),
      Math.min(...r.map((x) => x.degrees)),
    ]
    out.push({ angle: a * sign, all: stat(subset).join('/'), middle: stat(dim).join('/') })
  }
console.table(out)
