/** Sample the shipped game in metres, including sub-tick movement and the fitted cuff. */
import { Matrix4, Quaternion, Vector3 } from 'three'
import { readFile } from 'node:fs/promises'
import { decode } from '../../web/court/mesh.js'
import { fitGlove, padSleeve } from '../../web/court/grip.js'
import { Tailor } from '../../web/court/rig.js'
import { Bout, HZ, blendFrame, handInFrame } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'
import assert from 'node:assert/strict'
export const rate = HZ
export const names = ['Heron', 'Ember']
export const kit = new URL('../../.local/court/kit/', import.meta.url)
export const gear = new URL('../../docs/court/gear/', import.meta.url)
export async function model(key = 'guards') {
  const file = await readFile(new URL(key + '.bin', gear))
  const m = await decode(Uint8Array.from(file).buffer)
  if (key === 'guards') {
    fitGlove(m)
    padSleeve(m)
  }
  return m
}
export function capture(end = 794, bend = 'carry') {
  const g = new Bout({
    target: bend === 'inset' ? 'inset' : bend === 'lip' ? 'lip' : bend === 'ship' ? 'lift' : 'rim',
    resist: 'firm',
    grasp: true,
    bend: bend !== 'pole',
  })
  const ticks = [g.frames()]
  const snaps = []
  while (g.clock.wall < end) {
    assert.equal(g.status, 'fight')
    g.step(demonstrate(g))
    if (g.previous.some((p, j) => p !== ticks.at(-1)[j])) {
      assert(g.previous.every((p, j) => p === g.frames()[j]))
      snaps.push(g.clock.wall)
    }
    ticks.push(g.frames())
  }
  return {
    ticks,
    snaps,
    events: g.events.map(({ key, wall, tick, cmd }) => ({ key, wall, tick, cmd })),
    inputs: g.inputs.map(({ wall, cmd }) => ({ wall, cmd })),
  }
}
const yAxis = new Vector3(0, 1, 0)
const yaw = (a) => new Quaternion().setFromAxisAngle(yAxis, a)
const root = (f) => new Vector3(f.x, 0, f.z)
export function motion(m, ticks, side, origin = null) {
  const rig = new Tailor({ spec: m.spec, bones: m.skin, indices: m.bones })
  const turn = yaw(origin ? -origin.yaw : 0),
    shift = origin ? root(origin) : new Vector3()
  const { parents } = m.spec
  function frame(t) {
    const i = Math.floor(t),
      f = ticks[i][side]
    return t === i ? f : blendFrame(f, ticks[i + 1][side], t - i)
  }
  function solve(t) {
    const f = frame(t)
    rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
    assert.equal(rig.written.size, parents.length)
    const q = turn.clone().multiply(yaw(f.yaw)),
      p = root(f).sub(shift).applyQuaternion(turn)
    return { q, p }
  }
  const { targets: pos, rotations: rot } = rig
  function pose(t) {
    const world = solve(t)
    return parents.map((j, i) => {
      const r = j < 0 ? world.q : rot[j].clone().invert()
      const p = pos[i].clone()
      if (j < 0) p.applyQuaternion(r).add(world.p)
      else p.sub(pos[j]).applyQuaternion(r)
      return { p: p.toArray(), q: r.clone().multiply(rot[i]).toArray() }
    })
  }
  // Independent of the exported parent-relative tracks. Use the game's skin matrices.
  function skin(t, marks) {
    const { p, q } = solve(t)
    const { position, links } = m.geometry.attributes
    return marks.map(({ index: i }) => {
      const point = new Vector3().fromBufferAttribute(position, i).multiplyScalar(m.scale)
      const a = point.clone().applyMatrix4(rig.bones[links.getX(i)])
      const w = links.getZ(i) / 255
      if (w) a.lerp(point.applyMatrix4(rig.bones[links.getY(i)]), w)
      return a.applyQuaternion(q).add(p).toArray()
    })
  }
  function palette(t) {
    const { p, q } = solve(t)
    const root = new Matrix4().makeRotationFromQuaternion(q).setPosition(p)
    return rig.bones.map((b) => new Matrix4().multiplyMatrices(root, b).elements)
  }
  return { frame, pose, skin, palette }
}
export function probes(m) {
  const { links, position } = m.geometry.attributes
  const { joints, rests } = m.spec
  const pts = []
  for (let i = 0; i < links.count; i++) {
    const [x, y, z] = new Vector3().fromBufferAttribute(position, i).multiplyScalar(m.scale).toArray()
    const a = links.getX(i),
      b = links.getY(i),
      w = links.getZ(i) / 255
    pts.push({ i, x, y, z, a, b, w })
  }
  function near(name, joint, cost, tolerance = 0.002) {
    const list = pts.filter((p) => p.a === m.bones[joint])
    let best = null,
      d = Infinity
    for (const p of list) {
      const v = cost(p)
      if (v < d) {
        best = p
        d = v
      }
    }
    assert(best, name)
    const { x, y, z, i, a, b, w } = best
    const influences = [
      [a, 1 - w],
      [b, w],
    ]
      .filter((v) => v[1] > 0)
      .map(([j, weight]) => ({
        joint: j,
        weight,
        point: [x, y, z].map((s, k) => s - 0.001 * rests[j][k]),
      }))
    return { name, index: i, source: joints[a], tolerance, influences }
  }
  return [
    near('edge', 'sword', (p) => -p.z, 0.001),
    near('spine', 'sword', (p) => Math.abs(p.z - 0.51), 0.001),
    near('pommel', 'sword', (p) => p.z, 0.001),
    near('fingers', 'handR', (p) => (p.w > 0 ? Infinity : -p.z)),
    near('cuff', 'handR', (p) => Math.abs(p.w - 0.5)),
    ...['R', 'L'].flatMap((s) => [
      near('soleToe' + s, 'foot' + s, (p) => (p.y > 0.001 ? Infinity : -p.z), 0.001),
      near('soleHeel' + s, 'foot' + s, (p) => (p.y > 0.001 ? Infinity : p.z), 0.001),
      near('tip' + s, 'foot' + s, (p) => -p.z, 0.001),
      near('bow' + s, 'upper' + s, (p) => Math.abs(p.w - 0.5)),
      near('wing' + s, 'armour' + s, (p) => p.y),
      near('skirt' + s, 'fore' + s, (p) => p.y),
    ]),
    near('palm', 'handL', (p) => p.y),
    near('mask', 'head', (p) => -p.z),
    near('crest', 'plume', (p) => p.z),
    near('knot', 'knot', (p) => p.y),
  ]
}
