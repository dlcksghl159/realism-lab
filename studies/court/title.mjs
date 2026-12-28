/** Use a close view of the actual player and fitted armour. */
import { studio } from './studio.mjs'
const wide = {
  eye: [-0.878, 1.393, 0.305],
  focus: [0.30802034195664657, 1.413, 1.0535548174995708],
  t: 164,
  aperture: 3.9,
  fov: 37.7,
}
const tall = {
  eye: [-0.879, 1.42, 0.248],
  focus: [0.033096286996022774, 1.277, 1.2928622795993434],
  t: 164,
  aperture: 4.01,
  fov: 43.8,
}
await studio(
  async (p, still) => {
    await still('heron', { w: 2560, h: 1440, ...wide }, 0.93)
    await still('mask', { w: 1200, h: 2000, ...tall }, 0.928)
  },
  undefined,
  undefined,
  'wrap',
)
