/** A renderer-free view of the same authored pivots and solution as the player. */
import { Matrix4, Vector3 } from 'three'
import { readFileSync } from 'node:fs'
import { Tailor } from '../../web/court/rig.js'
const spec = JSON.parse(readFileSync(new URL('bind.json', import.meta.url)))
export function dummy() {
  return new Tailor({
    spec,
    indices: Object.fromEntries(spec.joints.map((k, i) => [k, i])),
    bones: spec.rests.map(() => new Matrix4()),
  })
}
export function tip(h) {
  return new Vector3(0, 0.043, 0.926).applyQuaternion(h.hand).add(h.grip)
}
