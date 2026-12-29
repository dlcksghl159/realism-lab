/** A continuous reversible inspection loop. Distance follows the selected siding.
 * Motion is for the viewer, independent of move animation or any save. */
import { S, engine, wagon, pinLength } from './rail.mjs'
import { convoy } from '../../skills/realism-lab/scripts/carriage.mjs'
import { fitGroup } from '../../skills/realism-lab/scripts/framing.mjs'

export function groupFrame(objects, at, az, el, fov, width, aspect, margins) {
  const c = Math.cos(az),
    s = Math.sin(az),
    a = Math.cos(el),
    b = Math.sin(el)
  const subjects = []
  for (const [p, body, height] of objects) {
    const u = Math.cos(p.angle),
      v = Math.sin(p.angle)
    for (const i of [-body.rim, body.rim])
      for (const j of [-body.width * 0.5, body.width * 0.5]) {
        const x = p.x + u * i - v * j - at[0],
          z = p.z + v * i + u * j - at[2]
        const r = s * x + c * z
        for (const y of [-0.87 - at[1], height - at[1]])
          subjects.push([c * x - s * z, a * y - b * r, b * y + a * r])
      }
  }
  const fit = fitGroup({ subjects, margins, fov, aspect, near: 8 })
  const k = 2 * aspect * Math.tan((Math.PI * fov) / 360)
  const desired = width / k
  const d = 0.5 * (fit.nearest + desired + Math.hypot(fit.nearest - desired, desired * 0.137))
  const low = fit.place([-1e5, -1e5, d]),
    high = fit.place([1e5, 1e5, d])
  const dx = (low[0] + high[0]) * 0.5,
    dy = (low[1] + high[1]) * 0.5
  return { at: [at[0] + c * dx - s * b * dy, at[1] + a * dy, at[2] - s * dx - c * b * dy], width: k * d }
}

export function ride(t, lane, aspect, trial = false) {
  const a = (t * Math.PI) / 12
  const station = -72 - 387 * Math.cos(a + 0.533)
  const r = S(lane)
  const p = r.point(station),
    q = r.point(station + 155)
  const at = [0.658 * p[0] + 0.342 * q[0], 19, 0.658 * p[1] + 0.342 * q[1]]
  const width = Math.max(249, aspect * 115)
  const direction = Math.atan2(q[1] - p[1], q[0] - p[0])
  // Turn toward broadside when the bend would hide one wagon behind another.
  const az = -0.586 + Math.sin(a - 0.44) * 0.239 - (trial ? 0 : 0.717 * Math.min(0, direction))
  const height = 0.51 + 0.177 * Math.sin(a - 0.899)
  const u = Math.min(1, Math.max(0, (-p[0] - 266) / 149))
  const el = height + (trial ? 0 : 0.266 * u * u * (3 - 2 * u))
  const fov = 19
  let box = { at, width }
  if (!trial) {
    const [first, one, two] = convoy(r.point, station, [engine, wagon, wagon], pinLength)
    box = groupFrame(
      [
        [first, engine, 49],
        [one, wagon, 43],
        [two, wagon, 43],
      ],
      at,
      az,
      el,
      fov,
      Math.max(258, aspect * 121),
      aspect,
      [0.052, 0.054, 0.052, 0.169],
    )
  }
  return {
    ...box,
    az,
    el,
    fov,
    lightWidth: Math.max(488, box.width * 1.22),
    station,
    lane,
    load: 'al',
    clock: t,
  }
}
