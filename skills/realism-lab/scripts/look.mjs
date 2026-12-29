// Degrees, positive right and down. Supply times in monotonic milliseconds.
// For the camera only. Do not apply its sensitivity to cursor or menu commands.
const radians = Math.PI / 180
function demand(ok) {
  if (!ok) throw new RangeError('Invalid look sample, clock or calibration')
}
function pair(x, y) {
  demand(Number.isFinite(x) && Number.isFinite(y))
}

// One circular dead band. Supply unshaped component values, each in [-1, 1].
export function radial(x, y, inner, outer, exponent = 1) {
  pair(x, y)
  demand(
    Math.abs(x) <= 1 &&
      Math.abs(y) <= 1 &&
      0 <= inner &&
      inner < outer &&
      outer <= 1 &&
      Number.isFinite(inner) &&
      Number.isFinite(outer) &&
      Number.isFinite(exponent) &&
      exponent > 0,
  )
  const r = Math.hypot(x, y)
  if (r <= inner) return [0, 0]
  const magnitude = Math.min(1, (r - inner) / (outer - inner)) ** exponent
  return [(x / r) * magnitude, (y / r) * magnitude]
}
function slope(fov) {
  demand(Number.isFinite(fov) && fov > 0 && fov < 180)
  return Math.tan((fov * radians) / 2)
}

// Perspective FOV on a second axis given its length divided by the first.
// To zoom by m on the same axis, use a ratio of 1/m.
export function span(fov, ratio) {
  demand(Number.isFinite(ratio) && ratio > 0)
  const degrees = (2 * Math.atan(slope(fov) * ratio)) / radians
  demand(degrees > 0 && degrees < 180)
  return degrees
}

// Same axis in both views. null keeps angular gain. 0 matches local screen
// travel at center. 1 matches a turn from the center to the edge.
export function gain(baseFov, activeFov, at = null) {
  const a = slope(baseFov),
    b = slope(activeFov)
  if (at === null) return 1
  demand(Number.isFinite(at) && at >= 0 && at <= 1)
  const k = at === 0 ? b / a : Math.atan(at * b) / Math.atan(at * a)
  demand(Number.isFinite(k) && k > 0)
  return k
}

// A piecewise-constant turn rate mixed with resolved displacements. The old
// rate owns [last, t). Calling at(t) to draw a frame does not move the next
// input boundary. This keeps replays independent of the drawing schedule.
export class Look {
  #last
  #yaw
  #pitch
  #min
  #max
  #rate = [0, 0]
  #scale = [1, 1]
  #paused = false

  constructor(t = 0, yaw = 0, pitch = 0, low = -89, high = 89) {
    pair(t, yaw)
    pair(low, high)
    demand(t >= 0 && Number.isFinite(pitch) && -90 <= low && low <= pitch && pitch <= high && high <= 90)
    this.#last = t
    this.#yaw = yaw
    this.#pitch = pitch
    this.#min = low
    this.#max = high
  }
  #pose(x, y) {
    pair(x, y)
    return { yaw: x, pitch: Math.max(this.#min, Math.min(this.#max, y)) }
  }
  at(t) {
    demand(Number.isFinite(t) && t >= this.#last)
    const dt = (t - this.#last) / 1000
    return this.#pose(
      this.#yaw + this.#rate[0] * dt * this.#scale[0],
      this.#pitch + this.#rate[1] * dt * this.#scale[1],
    )
  }
  #commit(t, dx = 0, dy = 0) {
    const { yaw, pitch } = this.at(t)
    // Apply the pitch stop before a gesture that might reverse away from it.
    const v = this.#pose(yaw + dx * this.#scale[0], pitch + dy * this.#scale[1])
    this.#yaw = v.yaw
    this.#pitch = v.pitch
    this.#last = t
    return v
  }
  // Replace the sum of held sources, in base degrees per second.
  rate(t, x, y) {
    pair(x, y)
    const v = this.#commit(t)
    if (!this.#paused) this.#rate = [x, y]
    return v
  }
  // Consume one gesture increment in base degrees. No time multiplier.
  drag(t, x, y) {
    pair(x, y)
    return this.#paused ? this.#commit(t) : this.#commit(t, x, y)
  }
  scale(t, x, y = x) {
    pair(x, y)
    demand(x > 0 && y > 0)
    const v = this.#commit(t)
    this.#scale = [x, y]
    return v
  }
  // Require neutral on the device side before accepting another rate.
  pause(t, on = true) {
    demand(typeof on === 'boolean')
    const v = this.#commit(t)
    this.#paused = on
    if (on) this.#rate = [0, 0]
    return v
  }
}
