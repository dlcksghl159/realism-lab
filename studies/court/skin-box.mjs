/** Collect both direct vertex probes and conservative corners from the original skin. */
import { skinBounds } from '../../skills/realism-lab/scripts/keys.mjs'
import { probes } from './skin-source.mjs'
export function* vertices(m) {
  const { position, links } = m.geometry.attributes
  const { rests, joints } = m.spec
  for (let index = 0; index < position.count; index++) {
    const v = [position.getX(index), position.getY(index), position.getZ(index)].map((a) => a * m.scale)
    const w = links.getZ(index) / 255
    const influences = [
      [links.getX(index), 1 - w],
      [links.getY(index), w],
    ]
      .filter((row) => row[1] > 0)
      .map(([joint, weight]) => ({ joint, weight, point: v.map((n, c) => n - rests[joint][c] * 0.001) }))
    const tolerance = influences.some((a) => ['sword', 'footR', 'footL'].includes(joints[a.joint]))
      ? 0.001
      : 0.002
    yield { index, tolerance, influences }
  }
}
export function select(m, mode) {
  if (mode === 'manual') return probes(m)
  if (mode === 'radial') {
    const best = new Map()
    for (const v of vertices(m))
      for (const { joint, point } of v.influences) {
        const dist = Math.hypot(...point)
        if (!best.has(joint) || best.get(joint).dist < dist)
          best.set(joint, { ...v, name: m.spec.joints[joint], dist })
      }
    return [
      ...new Map(
        probes(m)
          .concat([...best.values()])
          .map((a) => [a.index, a]),
      ).values(),
    ]
  }
  if (mode !== 'box') throw Error('Unknown coverage')
  return skinBounds(vertices(m)).flatMap(({ joint, tolerance, corners }) =>
    corners.map((influences, i) => ({
      name: m.spec.joints[joint] + '-' + i,
      tolerance,
      influences,
    })),
  )
}
