/** The clock drives presentation only. It cannot change the puzzle. */
import { convoy, offset } from '../../skills/realism-lab/scripts/carriage.mjs'
import { S, pitchToCar, pinLength, engine, wagon, firstX, home, laneZ } from './rail.mjs'

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const soften = (n) => {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}
const ramp = 0.19,
  speed = 875
function motion(progress) {
  const t = clamp(progress)
  const lead = t < ramp,
    trail = t > 1 - ramp
  if (!lead && !trail) return [(t - ramp / 2) / (1 - ramp), 1 / (1 - ramp)]
  const v = (lead ? t : 1 - t) / ramp
  const x = (ramp * (v ** 3 - 0.5 * v ** 4)) / (1 - ramp)
  return [lead ? x : 1 - x, soften(v) / (1 - ramp)]
}
export const flat = (x, lane) => {
  const station = S(lane).station(x)
  return {
    station,
    half: wagon.span / 2,
    x,
    z: laneZ(lane),
    c: 1,
    s: 0,
    angle: 0,
    frontPin: [x - wagon.front, laneZ(lane)],
    rearPin: [x + wagon.back, laneZ(lane)],
  }
}
function stock(rows) {
  const cars = {}
  rows.forEach((row, lane) => {
    for (let i = 0; i < row.length; i++) cars[row[i]] = flat(firstX(row.length - i), lane)
  })
  return cars
}
const bodies = [[engine], [engine, wagon], [engine, wagon, wagon]]
function pose(lane, s, n) {
  return convoy(S(lane).point, s, bodies[n], pinLength)
}
export function parked(rows) {
  return {
    cars: stock(rows),
    motor: pose(1, home, 0)[0],
    links: [],
    speed: 0,
    phase: 'park',
    progress: 1,
    lane: 1,
    points: [0, 0],
    v: 0,
    load: '',
  }
}
const branch = (i) => [Number(i === 0), Number(i === 2)]
function points(a, b, t) {
  const x = branch(a),
    y = branch(b)
  return x.map((v, k) => v + (y[k] - v) * soften(t))
}
export function journey(turn) {
  const { from, to, n } = turn.travel,
    before = turn.before.rows,
    after = turn.after.rows
  const cut = before[from].slice(0, n)
  if (after[to] !== cut + before[to] || before[from] !== cut + after[from])
    throw Error('Move and endpoints disagree')
  const initial = stock(before),
    final = stock(after)
  const reach = S(from).station(firstX(before[from].length)) - pitchToCar
  const leave = S(to).station(firstX(after[to].length)) - pitchToCar
  const phases = []
  let duration = 0.0
  function add(name, lane, load, start, end, hold = 0) {
    const length = hold || Math.abs(end - start) / (speed * (1 - ramp))
    phases.push({ name, lane, load, start, end, length, at: duration })
    duration += length
  }
  add('approach', from, false, home, reach)
  add('couple', from, true, reach, reach, 0.14)
  add('pull', from, true, reach, home)
  add('switch', from, true, home, home, 0.25)
  add('push', to, true, home, leave)
  add('release', to, false, leave, leave, 0.14)
  add('return', to, false, leave, home)
  function frame(seconds) {
    const t = clamp(seconds, 0, duration)
    const p = phases.find((a) => a.at + a.length > t) ?? phases.at(-1)
    const fraction = clamp((t - p.at) / p.length)
    const [u, rate] = motion(fraction)
    const station = p.start + (p.end - p.start) * u
    const body = pose(p.lane, station, p.load ? n : 0)
    const v = ((p.end - p.start) * rate) / p.length
    const owned = p.name === 'return' || p.name === 'release' ? final : initial
    const cars = { ...owned },
      links = []
    if (p.load) {
      for (let i = 0; i < n; i++) {
        cars[cut[i]] = body[i + 1]
        links.push([body[i].rearPin, body[i + 1].frontPin])
      }
    }
    const switches =
      p.name === 'approach'
        ? points(1, from, fraction / 0.2)
        : p.name === 'switch'
          ? points(from, to, fraction)
          : p.name === 'return'
            ? points(to, 1, (fraction - 0.8) / 0.2)
            : branch(p.lane)
    return {
      cars,
      motor: body[0],
      links,
      speed: Math.abs(v),
      phase: p.name,
      progress: t / duration,
      fraction,
      lane: p.lane,
      points: switches,
      v,
      load: p.load ? cut : '',
    }
  }
  return { frame, phases, duration, from, to, cut }
}
// Local crank positions for the close inspection camera. +Z is the near side.
export const crankThrow = 4.15,
  rodLength = 48.5
export const driveAngle = (pose, side) =>
  -(pose.station - home) / engine.r + (side < 0 ? Math.PI / 2 : 0)
export function gear(pose, side) {
  const angle = driveAngle(pose, side),
    x = crankThrow * Math.cos(angle),
    y = crankThrow * Math.sin(angle)
  const pins = [-engine.span / 2 + x, engine.span / 2 + x]
  const slide = pins[1] - Math.sqrt(rodLength * rodLength - y * y)
  return {
    angle,
    pins,
    x,
    y,
    slide,
    connecting: Math.atan2(y, pins[1] - slide),
    ground: offset(pose, pins[0], side * 13.5),
  }
}
