import { behavior } from '../../../web/reed/track.mjs'
import { smooth, mix, clamp, sample } from '../../../web/reed/form.mjs'

export const fps = 60
const ease = (u) => smooth(0, 1, u)
const travel = (start, end, u) => start.map((v, i) => mix(v, end[i], u))
const opening = [611, 27, 1875],
  settle = [-64, 27, 0]
// Suppress the 16 Hz body bob in the pan, without changing the animal.
function pan(time) {
  const p = { x: 0, y: 0, z: 0 }
  for (let j = -8; j <= 8; j++) {
    const b = behavior(time + j / (16 * 17))
    p.x += b.x / 17
    p.y += b.y / 17
    p.z += b.z / 17
  }
  return p
}
function alone(u) {
  const time = mix(0.08, 1.68, u)
  return {
    time,
    origin: travel(opening, [477, 74, 1914], ease(u)),
    target: travel(settle, [-47, 35, 0], ease(u)),
    focal: 202,
    stop: 5.6,
  }
}
function portrait(u) {
  const time = mix(4.66, 6.55, u)
  return {
    time,
    origin: travel([-363, 108, 1782], [-218, 95, 1742], ease(u)),
    target: travel([-31, 71, 12], [-30, 69, 10], u),
    focal: 473,
    stop: 7.6,
  }
}
function release(u) {
  const time = 7.67 - 0.24 * (1 - u) - 0.397 * (1 - u) ** 4
  const { x, y, z } = pan(time)
  const a = smooth(7.483, 7.61, time)
  return { time, origin: [-424, 142, 1802], target: [x - 47, y - 3 + 14 * a, z], focal: 186, stop: 6.6 }
}
function dive(u) {
  const time = mix(7.67, 7.797, u)
  return {
    time,
    origin: [-248, -9, 1784],
    target: sample(
      [
        [0, -219, -51, 55],
        [0.25, -259, -96, 76],
        [0.52, -302, -147, 90],
        [0.75, -323, -177, 91],
        [1, -333, -184, 91],
      ],
      u,
    ),
    focal: 207,
    stop: 7.1,
    water: smooth(0.5, 0.69, u),
    anchor: [-314, -195, 92],
  }
}
function breakWater(u) {
  const time = mix(7.852, 7.939, u)
  return {
    time,
    origin: [-15, 72, 1763],
    target: sample(
      [
        [0, -491, -188, 46],
        [0.35, -504, -187, 39],
        [0.65, -516, -169, 35],
        [1, -525, -126, 28],
      ],
      u,
    ),
    focal: 271,
    stop: 7.3,
    water: 1 - smooth(0.26, 0.6, u),
    anchor: [-506, -195, 36],
  }
}
function rise(u) {
  const time = mix(7.939, 8.121, u)
  const { x, y, z } = pan(time)
  return {
    time,
    origin: [154, 132, 1741],
    target: [x - 7, y + 17, z],
    focal: 173,
    stop: 6.3,
    center: 0.41,
  }
}
function arc(u) {
  const time = mix(8.32, 8.738, u)
  const { x, y, z } = pan(time)
  return {
    time,
    origin: [-175, 294, 1430],
    target: [x + 52, y + 7, z],
    focal: 167,
    stop: 5.2,
    center: 0.44,
  }
}
function turn(u) {
  const time = mix(9.405, 9.715, u)
  const { x, y, z } = pan(time)
  return {
    time,
    origin: [-468, 206, 1768],
    target: [x - 51, y + 7 - 9 * ease(u), z],
    focal: 166,
    stop: 6.2,
  }
}
function home(u) {
  const time = 9.715 + 0.217 * u + 1.348 * u ** 3 + 2.501 * u ** 5 * (1 - u)
  const distance = smooth(0.14, 1, u)
  return {
    time,
    origin: travel([24, 145, 1810], opening, distance),
    target: travel([13, 42, 0], settle, distance),
    focal: mix(230, 202, distance),
    stop: mix(7.3, 5.6, distance),
  }
}

export const cuts = []
let current = 0
for (const [name, count, fn, degrees] of [
  ['still', 180, alone, 152],
  ['look', 180, portrait, 103],
  ['lift', 177, release, 111],
  ['dive', 149, dive, 136],
  ['break', 108, breakWater, 111],
  ['rise', 139, rise, 103],
  ['arc', 142, arc, 107],
  ['return', 167, turn, 99],
  ['home', 198, home, 116],
]) {
  const start = current
  current += count
  cuts.push({ name, start, count, fn, degrees })
}
export const frames = current
export function take(frame) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= frames)
    throw RangeError('Expected a frame in the film')
  return cuts.find((c) => frame < c.start + c.count)
}

// Each pair shows one uninterrupted action. Match velocity in output
// frame units, including the rate of the underlying animation clock.
function join(name, before, after) {
  const i = cuts.findIndex((c) => c.name === name)
  const left = cuts[i - 1],
    right = cuts[i]
  const length = before + after
  const at = (cut, frame) => {
    const v = cut.fn(frame / cut.count)
    if (v.water) throw Error('Keep the focus pull outside the tracking join')
    return [v.time, ...v.origin, ...v.target, v.focal, v.stop, v.center ?? 0, cut.degrees]
  }
  const step = 0.001
  const lo = left.count - before
  const a = at(left, lo),
    b = at(right, after)
  const da = at(left, lo - step).map((x, j) => ((a[j] - x) * length) / step)
  const db = at(right, after + step).map((x, j) => ((x - b[j]) * length) / step)
  return {
    name,
    start: right.start - before,
    end: right.start + after,
    at(t) {
      const u = (t - this.start) / length
      const [time, x, y, z, w, h, d, focal, stop, center, degrees] = a.map(
        (v, j) => mix(v, b[j], ease(u)) + u * (1 - u) * ((1 - u) * da[j] - u * db[j]),
      )
      return { time, origin: [x, y, z], target: [w, h, d], focal, stop, center, degrees }
    },
  }
}
export const joins = [join('dive', 46, 48), join('rise', 41, 54), join('home', 82, 74)]

export function point(shot, frame, phase = 0, connected = true) {
  const t = frame + 0.5 + phase
  const u = (t - shot.start) / shot.count
  if (!Number.isFinite(u) || u < 0 || u > 1) throw Error('Exposure crosses a cut')
  const link = connected && joins.find((j) => t >= j.start && t < j.end)
  if (link) return link.at(t)
  const settle = joins.at(-1).end
  // Let the shutter reach the opening value as the view settles on the perch.
  const degrees =
    connected && t > settle
      ? mix(shot.degrees, cuts[0].degrees, smooth(settle, frames, t))
      : shot.degrees
  return { ...shot.fn(clamp(u)), degrees }
}
