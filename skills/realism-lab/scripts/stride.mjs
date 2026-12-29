/** Rigid support space. Y up, right-handed, yaw in radians. Use one length unit. */
const valid = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const scaled = (a, k) => [k * a[0], k * a[1], k * a[2]]
const difference = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const perpendicular = (v, n) => difference(v, scaled(n, dot(v, n)))
const sinc = (x) => (Math.abs(x) < 1e-4 ? 1 - (x * x) / 6 : Math.sin(x) / x)

/** Solve the closest reachable goal without stretching or moving the root.
 * pole is a direction pointing towards the desired bend, in the root's coordinate frame.
 */
export function twoLink(root, goal, lengths, pole = [0, 1, 0]) {
  if (
    !valid(root) ||
    !valid(goal) ||
    !valid(pole) ||
    !Array.isArray(lengths) ||
    lengths.length !== 2 ||
    !lengths.every((x) => Number.isFinite(x) && x > 0)
  )
    throw RangeError('Finite XYZ vectors and two positive link lengths required')
  const [a, b] = lengths
  const offset = difference(goal, root)
  const d = Math.hypot(...offset)
  const L = Math.min(a + b, Math.max(Math.abs(a - b), d))
  const axis = d > 0 ? scaled(offset, 1 / d) : [0, 0, 1]
  let bend = perpendicular(pole, axis)
  if (Math.hypot(...bend) < 1e-8 * Math.max(1, Math.hypot(...pole))) {
    const unit = [0, 0, 0]
    unit[axis.map(Math.abs).indexOf(Math.min(...axis.map(Math.abs)))] = 1
    bend = perpendicular(unit, axis)
  }
  bend = scaled(bend, 1 / Math.hypot(...bend))
  const foot = L === d ? goal.slice() : add(root, scaled(axis, L))
  const along = L === 0 ? 0 : ((a - b) * (a + b) + L * L) / (2 * L)
  const height = Math.sqrt(Math.max(0, (a - along) * (a + along)))
  const knee = add(add(root, scaled(axis, along)), scaled(bend, height))
  if (!valid(knee) || !valid(foot)) throw RangeError('Use a smaller numerical range')
  return { knee, foot, limited: d !== L, error: Math.abs(d - L) }
}

function turn(x, z, yaw) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [c * x + s * z, c * z - s * x]
}

/** Place a local XYZ marker using the planar root. Y passes through unchanged. */
export function marker(pose, point) {
  if (!valid(point) || ![pose.x, pose.z, pose.yaw].every(Number.isFinite))
    throw RangeError('Expected a planar root pose and an XYZ marker')
  const [x, z] = turn(point[0], point[2], pose.yaw)
  return [x + pose.x, point[1], z + pose.z]
}

/** Extrapolate the motion seen between two poses. horizon=1 predicts one more interval.
 * The curved case assumes constant body-space velocity and yaw rate over that horizon.
 */
export function projectStep(before, now, point, horizon, arc = true) {
  if (!Number.isFinite(horizon) || horizon < 0) throw RangeError('Nonnegative finite horizon required')
  const p = marker(before, point),
    q = marker(now, point)
  const delta = now.yaw - before.yaw
  const half = arc ? Math.atan2(Math.sin(delta), Math.cos(delta)) * 0.5 : 0
  const [dx, dz] = turn(q[0] - p[0], q[2] - p[2], (horizon + 1) * half)
  const k = (horizon * sinc(horizon * half)) / sinc(half)
  const out = [q[0] + dx * k, q[1], q[2] + dz * k]
  if (!valid(out)) throw RangeError('Use a smaller numerical range')
  return out
}

/** A smooth step between two anchors. Do not overwrite the end after touchdown. */
export function swing(start, end, phase, lift) {
  if (
    !valid(start) ||
    !valid(end) ||
    !Number.isFinite(phase) ||
    phase < 0 ||
    phase > 1 ||
    !Number.isFinite(lift) ||
    lift < 0
  )
    throw RangeError('Expected two XYZ points, normalized phase and nonnegative lift')
  const t = phase * phase * (3 - 2 * phase)
  const point = add(scaled(start, 1 - t), scaled(end, t))
  point[1] += lift * 16 * phase ** 2 * (1 - phase) ** 2
  return point
}

/** Apply this to velocity with allowance = acceleration * dt. Clamp the change of
 * the full vector so a diagonal reversal does not get two acceleration budgets. */
export function approachXZ(current, request, allowance) {
  if (
    ![current, request].every((v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)) ||
    !Number.isFinite(allowance) ||
    allowance < 0
  )
    throw RangeError('Expected XZ vectors and nonnegative allowance')
  const dx = request[0] - current[0],
    dz = request[1] - current[1]
  const d = Math.hypot(dx, dz)
  if (!Number.isFinite(d)) throw RangeError('Use a smaller numerical range')
  if (d <= allowance) return request.slice()
  const t = allowance / d
  return [current[0] + t * dx, current[1] + t * dz]
}

function wrapAngle(x) {
  return Math.atan2(Math.sin(x), Math.cos(x))
}

/** Two alternating sets on a single flat support. Call exactly once per physics tick,
 * after collision. Supply a fresh support-relative root pose on reset. */
export class StepBanks {
  constructor(legs, pose, { swingTicks, historyTicks, lift, first = 0 }) {
    if (
      ![0, 1].includes(first) ||
      !Array.isArray(legs) ||
      !legs.length ||
      ![0, 1].every((k) => legs.some((leg) => leg.phase === k)) ||
      !Number.isSafeInteger(swingTicks) ||
      swingTicks < 2 ||
      !Number.isSafeInteger(historyTicks) ||
      historyTicks < 1 ||
      historyTicks > 2048 ||
      !Number.isFinite(lift) ||
      lift < 0
    )
      throw RangeError('Two sets, positive whole tick durations and a lift height required')
    this.rig = legs.map(({ hip, foot, lengths, phase }) => {
      if (![0, 1].includes(phase) || twoLink(hip, foot, lengths).limited)
        throw RangeError('Every leg must start in reach and belong to set zero or one')
      return { hip: [...hip], foot: [...foot], lengths: [...lengths], phase }
    })
    this.lift = lift
    this.swingTicks = swingTicks
    this.historyTicks = historyTicks
    this.first = first
    this.reset(pose)
  }

  reset(pose) {
    this.history = [{ x: pose.x, z: pose.z, yaw: pose.yaw }]
    this.phase = this.first
    this.elapsed = 0
    this.landed = -1
    this.quiet = this.historyTicks
    this.left = 0
    this.feet = this.rig.map((leg) => {
      const hip = marker(pose, leg.hip)
      const goal = marker(pose, leg.foot)
      return {
        hip,
        goal,
        start: goal,
        planted: true,
        startYaw: pose.yaw,
        yaw: pose.yaw,
        ...twoLink(hip, goal, leg.lengths),
      }
    })
    return this.feet
  }

  step(pose, { rise = 0, continuous = false, landing = null, path = null } = {}) {
    if (![pose.x, pose.z, pose.yaw, rise].every(Number.isFinite))
      throw RangeError('A finite root pose and height required')
    const { x, z, yaw } = pose
    const old = this.history.at(-1)
    const quiet = old.x === x && old.z === z && yaw === old.yaw
    this.quiet = quiet ? this.quiet + 1 : 0
    this.history.push({ x, z, yaw })
    if (this.history.length > this.historyTicks + 1) this.history.shift()
    const duration = this.swingTicks
    this.landed = -1
    const w = this.history.length <= this.historyTicks ? 1 : this.historyTicks
    const before = this.history.at(-w - 1)
    const active = continuous || !quiet || this.elapsed > 0 || this.left > 0
    if (!quiet) this.left = 2
    if (active) this.elapsed++
    const age = this.elapsed
    const alpha = age / duration
    const ease = alpha * alpha * (3 - 2 * alpha)
    const horizon = (1.5 * duration - age) / w
    for (let k = 0; k < this.feet.length; k++) {
      const f = this.feet[k],
        leg = this.rig[k]
      const hip = marker(pose, leg.hip)
      hip[1] += rise
      const airborne = active && leg.phase === this.phase
      f.planted = !airborne || age === duration
      if (airborne) {
        if (age === 1) {
          f.start = f.goal
          f.startYaw = f.yaw
        }
        const forecast = projectStep(before, pose, leg.foot, horizon)
        const end = landing ? landing(forecast, k) : forecast
        const target = yaw + wrapAngle(yaw - before.yaw) * horizon
        const here = swing(f.start, end, alpha, this.lift)
        f.goal = path ? path(here, k) : here
        f.yaw = f.startYaw + ease * wrapAngle(target - f.startYaw)
      }
      f.hip = hip
      Object.assign(f, twoLink(hip, f.goal, leg.lengths))
    }
    if (age === duration) {
      this.elapsed = 0
      this.landed = this.phase
      this.phase = 1 - this.phase
      if (this.quiet >= this.historyTicks) this.left = Math.max(0, this.left - 1)
    }
    return this.feet
  }
}
/** Advance one fixed tick along a cubic that ends at rest. The scalar
 * velocity is per tick. A new target inherits position and first derivative.
 * Adjust clearance and reach separately. This does not bound acceleration.
 */
export function landingStep(position, target, velocity, remaining) {
  if (
    ![position, target, velocity].every(Number.isFinite) ||
    !Number.isSafeInteger(remaining) ||
    remaining < 1
  )
    throw RangeError('Use finite values and at least one whole tick')
  if (remaining === 1) return [target, 0]
  const t = 1 / remaining
  const u = 1 - t
  const d = target - position
  const next = position + d * (t * t * (3 - 2 * t)) + velocity * u * u
  const slope = d * 6 * t * t * u + velocity * u * (1 - 3 * t)
  if (!Number.isFinite(next) || !Number.isFinite(slope)) throw RangeError('Unrepresentable step')
  return [next, slope]
}
