/** Synthetic paths. Pose in cm and radians, velocities in body space per second. */
export const courses = ['straight', 'strafe', 'pivot', 'orbit', 'weave', 'stop', 'reverse', 'corner']
export const neutral = () => ({ x: 0, z: 0, yaw: 0 })

export function velocity(route, k, t) {
  const v = 6 * k,
    w = 2 * k
  const cycle = t - 0.8 * Math.floor(t / 0.8 + 1e-11)
  switch (route) {
    case 'straight':
      return [0, -v, 0]
    case 'strafe':
      return [v, 0, 0]
    case 'pivot':
      return [0, 0, w]
    case 'orbit':
      return [0, -v, w / 2]
    case 'weave':
      return [0, -v, w * Math.sin(2.5 * Math.PI * t)]
    case 'stop':
      return [0, cycle < 0.4 - 1e-12 ? -v : 0, 0]
    case 'reverse':
      return [0, cycle < 0.4 - 1e-12 ? -v : v, 0]
    case 'corner':
      return cycle < 0.5 - 1e-12 ? [0, -v, 0] : [0, 0, w]
    default:
      throw Error(route)
  }
}

export function integrate(pose, local, dt) {
  const [u, v, w] = local
  const theta = w * dt
  const b = pose.yaw + theta * 0.5,
    c = Math.cos(b),
    s = Math.sin(b)
  const span = Math.abs(theta) > 1e-8 ? (2 * Math.sin(0.5 * theta)) / w : dt
  return {
    x: pose.x + (u * c + v * s) * span,
    z: pose.z + (-u * s + v * c) * span,
    yaw: pose.yaw + theta,
  }
}
