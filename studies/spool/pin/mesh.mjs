// Optional. Use the room's mesh and picker with its Three.js camera setup.
import assert from 'node:assert/strict'
import { Group, Mesh, PerspectiveCamera, Raycaster, REVISION, Vector2, Vector3 } from 'three'
import { probe } from '../../../web/spool/volume/pick.mjs'
import { spool, tie } from '../../../web/spool/volume/spindle.mjs'
import { localGrip, pin } from './pin.mjs'
import { camera, start } from './bench.mjs'

const body = new Mesh(spool()), ribbon = new Mesh(tie())
const bobbin = new Group()
bobbin.add(body, ribbon)
const intersect = probe(bobbin, body, ribbon)
const pitch = 38 * Math.PI / 180
const view = new PerspectiveCamera(24, 1, 2, 1800)
view.position.set(0, 8 + 300 * Math.sin(pitch), 300 * Math.cos(pitch))
view.lookAt(0, 8, 0)
view.updateMatrixWorld(true)
const cursor = new Raycaster()
function setPose({ x, z, h, yaw }) {
  bobbin.position.set(x, h, z)
  bobbin.rotation.y = yaw
  bobbin.updateMatrixWorld(true)
}

let count = 0, hidden = 0, missed = 0, largest = 0, maxDelta = 0
for (const [width, height] of [[288, 216], [960, 600], [1920, 720], [319, 645]]) {
  const model = camera('oblique', width, height)
  view.aspect = width / height
  view.fov = 360 / Math.PI * Math.atan(height / (600 * model.scale))
  view.updateProjectionMatrix()
  function project(x, y, z) {
    const p = new Vector3(x, y, z).project(view)
    const u = (1 + p.x) * width / 2, v = (1 - p.y) * height / 2
    const expected = model.project(x, y, z)
    maxDelta = Math.max(maxDelta, Math.hypot(u - expected.u, v - expected.v))
    return { u, v }
  }
  function pick({ u, v }) {
    cursor.setFromCamera(new Vector2(2 * u / width - 1, 1 - 2 * v / height), view)
    return intersect(cursor.ray)
  }
  const press = { ...start, yaw: -0.18 }
  for (const aim of [[0, 26, 6], [6.44, 26.15, 0], [0, 12, 10.8], [0, 1.25, 11.9]]) {
    setPose(press)
    const pixel = project(...bobbin.localToWorld(new Vector3(...aim)).toArray())
    const hit = pick(pixel)
    assert.ok(hit)
    const local = localGrip(hit, press)
    const anchor = bobbin.worldToLocal(new Vector3().copy(hit))
    assert.ok(anchor.distanceTo(local) < 1e-9)
    for (let frame = 0; frame <= 64; frame++) {
      const t = frame / 64
      const pose = {
        x: -42 + 84 * t, z: 6 * Math.sin(2 * Math.PI * t),
        h: 12 * Math.sin(Math.PI * t), yaw: press.yaw + 2 * Math.PI * t
      }
      setPose(pose)
      const point = bobbin.localToWorld(anchor.clone())
      const pointer = project(...point.toArray())
      const result = pin(project, local, pointer, pose)
      assert.ok(result && !result.limited)
      assert.ok(Math.hypot(result.x - pose.x, result.z - pose.z) < 1e-9)
      largest = Math.max(largest, result.error)
      const visible = pick(pointer)
      if (!visible) missed++
      else if (point.distanceTo(visible) > 1) hidden++
      count++
    }
  }
}
assert.equal(count, 1040)
assert.ok(hidden > 0 && hidden < count)
assert.ok(maxDelta < 1e-9 && largest < 1e-9)
console.log(`Three.js r${REVISION}, ${count} positions, ${hidden} re-picks over 1 mm away, ${missed} misses`)
console.log(`Max gap ${largest.toExponential(3)} px, camera difference ${maxDelta.toExponential(3)} px`)
