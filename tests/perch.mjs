// Run without a renderer. Inspect the emitted geometry in the support frame.
import assert from 'node:assert/strict'
import { Fabric, V } from '../web/reed/form.mjs'
import { grip, clearance, bark, surface } from '../web/reed/perch.mjs'

const f = new Fabric()
grip(f)
let vertex = 0
function rings(radial, count) {
  const least = []
  for (let i = 0; i <= count; i++) {
    const distances = []
    for (let j = 0; j <= radial; j++) {
      const p = V().fromArray(f.pos, 3 * vertex++)
      distances.push(clearance(p))
      if (radial !== 13) {
        const along = -p.x * Math.sin(0.808) + p.z * Math.cos(0.808)
        assert(Math.abs(along) < 12.5)
        for (const t of [-1.7, 0.12, 1.55]) assert(bark(along, t).distanceTo(surface(along, t)) < 1e-6)
      }
    }
    least.push(Math.min(...distances))
  }
  return least
}
const claws = [],
  pads = [],
  ankles = []
for (let i = 0; i < 2; i++) {
  ankles.push(...rings(13, 22))
  for (let j = 0; j < 4; j++) {
    pads.push(...rings(10, 33))
    claws.push(...rings(9, 15))
  }
}
assert.equal(vertex, f.pos.length / 3)
assert.equal(pads.length, 272)
assert(pads.every((gap) => gap >= -0.04 && gap <= 0.01))
assert(claws.every((gap) => gap >= -0.02 && gap <= 0.13))
assert(ankles.every((gap) => gap >= -0.03))
for (const [name, values] of Object.entries({ pads, claws, ankles })) {
  console.log(
    name,
    values.length,
    'rings, nearest vertex in mm',
    Math.min(...values).toFixed(4),
    Math.max(...values).toFixed(4),
  )
}
