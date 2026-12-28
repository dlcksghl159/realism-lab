/** Explicit scoring zones. Extended wrists, plumes and sword tassels never score alone. */
import { Vector3 } from 'three'
import { moving, body, obstacle, steel, tracePieces } from './contact.js'
import { targets } from './rig.js'

const mm = (x, y, z) => new Vector3(x, y, z).multiplyScalar(0.001)
const capsule = (a, b, r) => ({ a: mm(...a), b: mm(...b), radius: r * 0.001 })
const zones = {
  hips: [capsule([-67, -14, 0], [67, -14, 0], 142)],
  chest: [
    capsule([-52, 27, -4], [52, 27, -4], 131),
    capsule([-91, 188, -4], [91, 188, -4], 137),
    capsule([-98, 241, -3], [98, 241, -3], 118),
  ],
  head: [capsule([0, 6, 2], [0, 117, -9], 134)],
  armourR: [capsule([-9, -12, 1], [-46, -142, 0], 106)],
  armourL: [capsule([9, -12, 1], [46, -142, 0], 106)],
}
function rims(side, thin, raised = false, lip = false) {
  const x = (a, y, z) => [a * side, y, z]
  const strips = [
    capsule(x(7, -21, -12), x(7, -31, 12), 110),
    raised ? capsule(x(30, -61, -36), x(30, -61, 36), 90) : capsule(x(24, -76, -35), x(24, -76, 35), 91),
    capsule(x(73, -114, -64), x(73, -114, 64), 52),
  ]
  if (!thin)
    strips.push(
      capsule(x(105, -159, -57), x(105, -159, 57), raised ? 30 : 33),
      capsule(x(124, -204, -23), x(124, -204, 23), 21),
    )
  // A thin rim follows both edges of the flare. Leave the hollow underneath clear.
  if (lip === 'inset')
    for (const z of [-1, 1]) strips.push(capsule(x(15, -112, 109 * z), x(79, -168, 86 * z), 6))
  else if (lip)
    for (const z of [-1, 1]) strips.push(capsule(x(6, -110, 117 * z), x(93, -186, 80 * z), 6))
  return strips
}
export const shoulder = Object.fromEntries(
  ['short', 'rim', 'lift', 'lip', 'inset'].map((k) => [
    k,
    {
      ...zones,
      armourR: rims(
        -1,
        k === 'short',
        ['lift', 'lip', 'inset'].includes(k),
        k === 'lip' || k === 'inset' ? k : false,
      ),
      armourL: rims(
        1,
        k === 'short',
        ['lift', 'lip', 'inset'].includes(k),
        k === 'lip' || k === 'inset' ? k : false,
      ),
    },
  ]),
)
// Raised fasteners, the chest badge and the shallow peak of the mask.
shoulder.badge = {
  ...shoulder.rim,
  hips: [...zones.hips, capsule([-16, 43, 141], [16, 43, 141], 38)],
  chest: [...zones.chest, capsule([-41, 176, 124], [41, 176, 124], 55)],
  head: [...zones.head, capsule([-48, 111, 135], [48, 111, 135], 39)],
}
const bevel = [
  ...steel.slice(0, 2),
  { a: steel[2].a, b: mm(0, 35, 852), radius: 0.0163 },
  capsule([0, 35, 852], [0, 43, 892], 13.5),
  capsule([0, 43, 892], [0, 56, 922], 6.6),
]
function scoring(f, g, policy) {
  if (policy === 'end' || policy === 'trim') {
    return [
      {
        a: [f.x, body.a.y, f.z],
        b: [f.x, body.b.y, f.z],
        move: [g.x - f.x, 0, g.z - f.z],
        radius: policy === 'trim' ? 0.176 : body.radius,
      },
    ]
  }
  const parts = policy !== 'coat'
  const a = targets(f, parts),
    b = targets(g, parts)
  const set = Object.hasOwn(shoulder, policy) ? shoulder[policy] : zones
  const blocks = []
  for (const k of Object.keys(a)) {
    const m = moving(a[k], b[k])
    for (const shape of set[k]) blocks.push(obstacle(m, shape))
  }
  return blocks
}
export function armour(prev, current, otherFrom, otherTo, from = 0, policy = 'bevel', prune = false) {
  const blocks = scoring(otherFrom, otherTo, policy)
  return tracePieces(
    moving(prev, current),
    blocks,
    policy === 'bevel' || Object.hasOwn(shoulder, policy) ? bevel : steel,
    from,
    1,
    prune,
  )
}
