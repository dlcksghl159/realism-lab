/** Optional radial anticipation. Predictions may ask for an earlier retraction.
 * Only today's full-volume cast can approve the camera's final position.
 */
import { castBoom } from './boom.mjs'
const { min, max, hypot, atan2, sin, cos } = Math
const limit = (x, l, h) => max(l, min(x, h))
const angle = (x) => atan2(sin(x), cos(x))
const getYaw = (b) => atan2(b[0], b[2])
const elevation = (b) => atan2(b[1], hypot(b[0], b[2]))

export function anticipate(spec, obstacles, cast, previous, distance, dt, options = {}) {
  const { steps = 12, interval = 0.025, allowance = 3.2, speed = 11, skin = 0.034 } = options
  if (
    !Number.isSafeInteger(steps) ||
    steps < 1 ||
    steps > 32 ||
    ![interval, allowance, speed].every((x) => x > 0 && Number.isFinite(x)) ||
    !(dt >= 0 && Number.isFinite(dt))
  )
    throw RangeError('Invalid anticipation controls')
  if (cast.blocked || !previous || distance == null || dt <= 0 || dt > 0.08) return cast
  const { anchor, back } = spec
  const velocity = anchor.map((v, i) => (v - previous.anchor[i]) / dt)
  const yaw = getYaw(back),
    pitch = elevation(back)
  const spin = angle(yaw - getYaw(previous.back)) / dt,
    tilt = (pitch - elevation(previous.back)) / dt
  if (hypot(...velocity) > 12 || Math.max(Math.abs(spin), Math.abs(tilt)) > 8) return cast
  const pose = { ...spec, near: cast.near }
  let softer = spec.length
  for (let i = 1; i <= steps; i++) {
    const t = i * interval
    if (allowance * t + cast.near >= softer) break
    const a = yaw + spin * t,
      b = limit(pitch + tilt * t, -1.49, 1.49)
    pose.anchor = anchor.map((v, j) => v + velocity[j] * t)
    pose.back = [sin(a) * cos(b), sin(b), cos(a) * cos(b)]
    const goal = castBoom(pose, obstacles, { skin })
    if (goal.blocked) break
    softer = min(softer, goal.distance + t * allowance)
  }
  const approach = max(distance - dt * speed, softer, cast.near)
  const chosen = min(cast.distance, approach)
  const z = hypot(...spec.back)
  return {
    ...cast,
    distance: chosen,
    eye: anchor.map((a, i) => a + (chosen * back[i]) / z),
    limit: cast.distance,
  }
}
