import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { project, unpack } from '../docs/profile.js'
import { supportGap } from '../skills/realism-lab/scripts/support.mjs'
import { Group, Vector3 } from 'three'

const data = JSON.parse(await readFile(new URL('../docs/ground.json', import.meta.url)))
const bytes = await readFile(new URL('../docs/media/ground/shapes.bin', import.meta.url))
const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
const parent = new Group()
parent.rotation.set(0.18, -0.05, 0.23)
parent.scale.set(2.0, 0.55, 1.15)
parent.position.set(-0.27, 0.16, 0.84)
const wrapper = new Group()
parent.add(wrapper)
const normal = new Vector3(0.48, 1, -0.22)
const height = 0.15
let offset = 0,
  largest = 0,
  count = 0
for (const item of data.items) {
  const model = unpack(view, { ...item, byte: offset })
  offset += 24 + model.points.length * 6
  for (const [i, gap] of item.gaps.entries()) {
    const { foot, floor } = project(model, data.poses[i])
    const error = Math.abs(foot[1] - floor - gap / 1000)
    assert(error <= item.d / 131068 + 6e-10, item.id + ' projection ' + i)
    largest = Math.max(largest, error / item.d)
    count++
  }

  // Check the skill recipe after an extra affine pose under a nonuniformly scaled parent.
  const points = Float64Array.from(model.points.flat())
  wrapper.rotation.set(0.51, 0.07, -0.9)
  wrapper.position.set(0.15, 2.33, -0.41)
  wrapper.scale.set(0.9, 1.1, -1)
  wrapper.updateWorldMatrix(true, false)
  const gap = supportGap(points, normal.toArray(), height, wrapper.matrixWorld.elements)
  const target = wrapper.getWorldPosition(normal.clone())
  target.addScaledVector(normal.clone().normalize(), -gap)
  wrapper.position.copy(wrapper.parent ? wrapper.parent.worldToLocal(target) : target)
  wrapper.updateWorldMatrix(true, false)
  const n = normal.clone().normalize()
  const direct = model.points.reduce(
    (min, p) => Math.min(min, new Vector3(...p).applyMatrix4(wrapper.matrixWorld).dot(n) - height),
    Infinity,
  )
  assert(Math.abs(direct) < 1e-11, item.id + ' parent pose')
}
assert.equal(offset, view.byteLength)
assert.equal(count, 19098)
console.log(
  'Verified',
  count,
  'display projections and',
  data.items.length,
  'nested Three.js transforms. Peak error / D',
  largest,
)
