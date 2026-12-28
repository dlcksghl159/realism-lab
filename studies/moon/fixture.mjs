import { makeWalker, steer } from '../../web/moon/drive.js'
import { slideContacts } from '../../skills/realism-lab/scripts/planes.mjs'
import { snapshot } from '../../web/moon/clockwork.js'

export function fixture(legs) {
  const r = { x: 0, z: 0, yaw: 0, v: [0, 0] }
  const rig = makeWalker(legs, r, { tuck: 0.14 })
  const states = [snapshot(r, rig.feet)]
  const commands = [
    [72, 0, -12],
    [72, 12, 0],
    [80, 0, 6],
    [64, -12, 0],
    [36, 12, 0],
    [60, 0, 0],
  ]
  for (const [n, x, z] of commands) {
    for (let i = 0; i < n; i++) {
      steer(r, [x, z], 1 / 120, [], { move: slideContacts, brake: Infinity, response: 'combined' })
      states.push(snapshot(r, rig.step(r)))
    }
  }
  return states
}
