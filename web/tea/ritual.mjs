import { pour } from '../../skills/realism-lab/scripts/pour.mjs'

// Millimetres, seconds and the turned interior of the cloud cup.
// The working interval lies entirely in the upper bowl.
const profile = [
  [69.45, 37.94],
  [74.14, 39.18],
  [78.72, 40.11],
  [82.7, 40.8],
  [86.33, 41.37],
  [89.34, 41.91],
  [92.09, 42.48],
  [93.58, 42.83],
  [94.45, 43.16],
  [95.18, 44.3],
]
const across = 538,
  down = 411
const heading = 0.5
export const ritual = {
  jet: [-50.1, 171, -58.8],
  direction: [Math.cos(heading), 0, Math.sin(heading)],
  from: 72.38,
  to: 83.68,
  lead: 0.935,
  speed: across,
  run: 1.21,
  tail: 0.863,
}
const { from, to, jet, direction, lead, run, tail } = ritual
export const infusion = pour({
  profile,
  from,
  to,
  lip: jet[1],
  across,
  down,
  gravity: 9810,
  duration: run,
})
export const length = lead + run + tail
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (10 + t * (6 * t - 15)))
const lerp = (x, y, t) => x + (y - x) * t
export function beat(time) {
  const t = time - lead
  const state = infusion.at(t)
  const hit = infusion.parcel(t, infusion.flight(state.height))
  const arrived = Math.max(0, t - infusion.first)
  const wave = Math.min(1, arrived * 6) * Math.exp(-Math.max(0, t - infusion.last + 0.06) * 6.5)
  const drift = [-wave * Math.sin(arrived * 11) * 0.24, -wave * 0.5]
  return {
    ...state,
    seconds: t,
    drift,
    wave,
    arrived,
    bob: 0.127 * wave * Math.sin(arrived * 21),
    at: [jet[0] + hit.distance * direction[0], jet[2] + hit.distance * direction[2]],
    force: hit.flow / infusion.peak,
    after: t - infusion.last,
  }
}

export function pivot(meta, time) {
  // Hold one pose throughout emission. Start lifting before traveling over the cup.
  const f = Math.min(time / lead, (length - time) / tail)
  const high = ease(f / 0.628)
  const reach = ease((f - 0.12) / 0.777)
  const rotate = ease((f - 0.309) / 0.691)
  const pitch = (Math.atan2(1.71, 2.74) + Math.atan2(down, across)) * rotate
  const pass = lerp(-meta.angle, heading, reach)
  const lip = jet.map((x, i) => lerp(meta.lip[i], x - direction[i] * 2.298, reach))
  lip[1] =
    meta.lip[1] + (jet[1] - meta.lip[1] + 23) * high + 18 * Math.sin(reach * Math.PI) - 26.01 * rotate
  return { lip, pass, pitch }
}
