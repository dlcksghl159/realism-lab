import { makeWalker, steer } from './drive.js'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { slideContacts } from '../../skills/realism-lab/scripts/planes.mjs'

export const dt = 1 / 120
export const settings = {
  radius: 3.8,
  brake: Infinity,
  turn: 5,
  move: slideContacts,
  response: 'combined',
}

export function walkingLegs(legs, shift) {
  return legs.map((l) => {
    const foot = l.foot.slice()
    if (l.name.endsWith('1')) foot[0] += Math.sign(foot[0]) * shift
    return { ...l, foot }
  })
}

export const gait = { cadence: 20, shift: 0.2, toe: 0.29879621679392954 }

export function controller(legs, root, boxes, { cadence, shift, first = 0, toe } = gait) {
  const rig = makeWalker(walkingLegs(legs, shift), root, { cadence, first })
  let failures = 0
  function clear(p) {
    const res = slideDisk(p[0], p[2], 0, 0, toe, boxes)
    failures += Number(res.blocked || res.exhausted)
    return [res.x, p[1], res.z]
  }
  function advance(request) {
    const move = steer(root, request, dt, boxes, settings)
    failures = 0
    rig.step(root, boxes.length ? { path: clear, landing: clear } : {})
    return { move, failures }
  }
  return { root, rig, advance }
}
