// Keep the first dense reference available for the original chord test.
import { sampleStrip, sectionScale } from '../../web/wake/strip.mjs'
export { sectionScale }
// Historical two-level slope control. The presentation now allows eight.
export const line = (scene, w, h, rule) => sampleStrip(scene, w, h, rule, 2)
export const rules = ['coarse', 'local', 'slope', 'bound']

// Sample only the finite patch near the contact strip at higher density.
// The two-pixel grid remains unshifted, including in neighboring frames.
export function sectionPoints(width, scale, center) {
  const points = []
  for (let i = 0; i <= width + 2; i += 2) {
    points.push(i)
    if (i + 2 <= width + 2 && Math.abs(i + 1 - center) <= 0.4 * scale + 1)
      points.push(i + 0.5, i + 1, i + 1.5)
  }
  return points
}
export function sectionHeight(scene, scale, u) {
  const x = scene.camera + (u - scale.mid) / scale.px
  const point = scene.sea.at(x, 0, scene.t, { tolerance: 0.00004 })
  if (!point.ok) throw Error('Unresolved water sample in the section')
  return point.y
}
