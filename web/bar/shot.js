import { ActionClock } from '../../skills/realism-lab/scripts/input.mjs'

// Lengths in millimetres, volumes in mm³, time in seconds.
// The first part of the shot is already in the cup. The player meters the top-up.
const { sin, cos, sqrt, PI, exp } = Math
const tau = 2 * PI
export const speed = 137,
  gravity = 9810,
  rate = 1620,
  radius = 41.14 * 0.72,
  slope = 0.76 / 9.94
export const startY = 51.71 + 0.72 * 54.22,
  drop = 142.9 - startY
const pulses = [
  [0.084, 6.45],
  [0.038, 13.82],
  [0.028, 23.3],
]
export const wait = 0.64,
  maximum = 21000
export const recipes = [
  { target: 12000, tolerance: 400 },
  { target: 16000, tolerance: 300 },
  { target: 20000, tolerance: 200 },
]

function clamp(x, a, b) {
  return Math.min(b, Math.max(a, x))
}
export function fall(seconds) {
  return speed * seconds + 0.5 * gravity * seconds ** 2
}
export function flight(distance) {
  return (2 * distance) / (speed + sqrt(speed * speed + 2 * gravity * distance))
}
export const transit = flight(drop)

export function emitted(t) {
  let sum = Math.max(0, t)
  for (const [a, f] of pulses) sum += (a * (1 - cos(tau * f * Math.max(0, t)))) / (tau * f)
  return sum * rate
}
export function flux(t) {
  let sum = 1
  for (const [a, f] of pulses) sum += a * sin(tau * f * t)
  return rate * sum
}
export function volume(h) {
  return PI * h * (radius ** 2 + radius * h * slope + (h * slope) ** 2 / 3)
}
export function rise(amount) {
  let h = amount / (PI * radius * radius)
  for (let i = 0; i < 4; i++) h -= (volume(h) - amount) / (PI * (radius + h * slope) ** 2)
  return h
}
function secondsFor(amount) {
  let t = amount / rate
  for (let i = 0; i < 8; i++) t -= (emitted(t) - amount) / flux(t)
  return t
}
export const cutoff = wait + secondsFor(maximum)
export function flowAt(drop, t) {
  const age = flight(drop)
  const s = t - age
  return {
    x: age * (5.82 * sin(8.14 * s) + 3.17 * cos(27.3 * s) + 1.92 * sin(66.21 * s)),
    y: age * (3.4 * cos(4.46 * s) + 2.81 * sin(18.98 * s) + 1.44 * cos(55.41 * s)),
    r: sqrt(flux(s) / ((speed + gravity * age) * PI)),
    age,
  }
}

export function surface(r, t) {
  const crater = -1.31 * exp(-0.32 * r * r) + 0.33 * exp(-0.26 * (r - 2.87) ** 2)
  const ring = 0.218 * sin(1.71 * r - 39.2 * t + 0.37 * sin(5 * t)) + 0.082 * sin(2.4 * r - 53 * t)
  return crater + ring * exp(-0.137 * r) * (1 - exp(-r))
}

function smooth(x) {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}
export function shotState(time, stop = Infinity) {
  const end = Math.min(stop, cutoff)
  const flowing = time < end
  const t = time - wait
  const held = Math.max(0, end - wait)
  const pumped = clamp(t, 0, held)
  const leave = Math.max(0, t - held)
  let delivered = clamp(t - transit, 0, held)
  for (let j = 0; j < 4; j++) {
    const level = drop - rise(emitted(delivered))
    delivered = clamp(t - flight(level), 0, held)
  }
  const sent = emitted(pumped),
    amount = emitted(delivered)
  const h = rise(amount)
  const age = Math.min(end, time)
  const released = Math.max(0, time - end)
  const bar =
    (8.47 + 0.21 * sin(17.5 * age) + 0.043 * sin(30.6 * age) + 0.3 * exp(-((age - 1.09) ** 2) / 0.022)) *
    smooth(age / 1.04) *
    (1 - smooth(released / 0.733))
  const level = drop - h
  const enter = fall(Math.max(0, t))
  const exit = fall(Math.min(0.2, leave))
  const z0 = Math.min(exit, level + 2.1),
    z1 = Math.min(enter, level + 2.1)
  const touching = held > 0 && enter >= level && exit <= level
  const response =
    held > 0 ? smooth((t - flight(level)) / 0.05) * (1 - smooth((leave - flight(level)) / 0.56)) : 0
  const phase = flowing ? (t < 0 ? 'pressure' : 'brewing') : released < 0.78 ? 'settling' : 'done'
  return {
    time,
    t,
    end,
    held,
    delivered,
    flowing,
    phase,
    bar,
    sent,
    amount,
    h,
    level,
    z0,
    z1,
    touching,
    response,
    auto: end === cutoff && !flowing,
    jet: pumped > 0 && z1 > z0 + 0.001,
    water: Math.min(0.78, Math.max(0, t - flight(level) - delivered)),
  }
}

export class Shot {
  constructor() {
    this.reset(0)
  }
  reset(recipe = this.recipe) {
    this.recipe = recipe
    this.time = 0
    this.stop = Infinity
    this.idle = true
    this.update(0)
  }
  action() {
    if (this.idle) this.idle = false
    else if (this.state.flowing) this.stop = this.time
    else if (this.state.phase === 'done')
      this.reset(this.pass ? (this.recipe + 1) % recipes.length : this.recipe)
    this.update(0)
  }
  update(dt) {
    if (!Number.isFinite(dt) || dt < 0) throw Error('Invalid elapsed time')
    return this.at(this.time + dt)
  }
  at(time) {
    if (!Number.isFinite(time) || time < 0) throw Error('Invalid shot time')
    this.time = this.idle ? 0 : Math.min(time, Math.min(this.stop, cutoff) + 0.9)
    this.state = shotState(this.time, this.stop)
    if (this.idle) Object.assign(this.state, { flowing: false, phase: 'ready', bar: 0 })
    this.goal = recipes[this.recipe]
    this.error = this.state.amount - this.goal.target
    this.pass = this.state.phase === 'done' && Math.abs(this.error) <= this.goal.tolerance
    return this.state
  }
}

// This shot has a closed form. Sampling a past input does not undo a previous
// action. It can revise a projected frame when an edge was waiting in a queue.
export class Meter {
  constructor(shot = new Shot(), now = 0) {
    this.shot = shot
    this.clock = new ActionClock(now)
    this.origin = 0
  }
  sample(active) {
    return this.shot.at(Math.max(0, active - this.origin) * 0.001)
  }
  frame(now) {
    return this.sample(this.clock.read(now))
  }
  pause(value, now) {
    return this.sample(this.clock.pause(value, now))
  }
  press(stamp, now) {
    const edge = this.clock.edge(stamp, now)
    if (!edge) return null
    this.sample(edge.time)
    if (this.shot.idle) this.origin = edge.time
    this.shot.action()
    this.sample(edge.active)
    return edge
  }
}
