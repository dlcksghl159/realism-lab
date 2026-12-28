/** The four aperture patterns from the study. Z increases down the drawing. */
import { hearingFloor, direction, chooseArrival } from './hearing.js'
const slots = {
  L: [[1000, 2500]],
  R: [[7500, 9000]],
  D: [
    [1000, 2500],
    [7500, 9000],
  ],
  W: [[2000, 8000]],
  X: [],
}
export function room(plan) {
  const bounds = [0, 0, 4000 * (1 + plan.length), 10000],
    boxes = []
  for (const [i, c] of [...plan].entries()) {
    const x = 4000 * (i + 1)
    let z = 0
    for (const [a, b] of slots[c]) {
      boxes.push([x - 180, z, x + 180, a])
      z = b
    }
    boxes.push([x - 180, z, x + 180, 10000])
  }
  return { plan, bounds, boxes, floor: hearingFloor(bounds, boxes) }
}
function join(paths, targets) {
  return targets.map(([x, z]) => {
    let length = Infinity,
      prev
    for (const start of paths) {
      const p = start.points.at(-1)
      const via = start.length + Math.hypot(x - p[0], z - p[1])
      if (via < length) {
        length = via
        prev = start
      }
    }
    return { length, points: [...prev.points, [x, z]] }
  })
}

export function sample(plan, listener, source, size) {
  let paths = [{ length: 0, points: [listener] }]
  if (size)
    for (const [i, c] of [...plan].entries()) {
      const next = [],
        x = (i + 1) * 4000
      for (const [a, b] of slots[c]) {
        const z = Array.from({ length: size }, (_, j) =>
          size === 1 ? (a + b) / 2 : a + ((b - a) * j) / (size - 1),
        )
        next.push(
          ...join(
            join(
              paths,
              z.map((v) => [x - 180, v]),
            ),
            z.map((v) => [x + 180, v]),
          ),
        )
      }
      if (!next.length) return null
      paths = next
    }
  return join(paths, [source])[0]
}
export function angle(path) {
  const [a, b] = path.points
  return Math.atan2(b[1] - a[1], b[0] - a[0])
}
export function compare(stage, z, t, size, turn) {
  const a = [2000, z],
    b = [stage.bounds[2] - 2000, t]
  const observed = stage.floor.listen(a).path(b)
  const candidate = observed?.points.length === 2 ? observed : sample(stage.plan, a, b, size)
  const forward = [Math.cos((turn * Math.PI) / 4), Math.sin((turn * Math.PI) / 4)]
  const paths = [observed, candidate]
  const cues = paths.map((path) => path && direction(a, forward, path.points[1]))
  const gap =
    observed && candidate ? (Math.abs(angle(observed) - angle(candidate)) * 180) / Math.PI : null
  return { a, b, paths, cues, forward, gap }
}

/** One crossing from the same deterministic movement fixture. */
export function motion(n, amp, margin, script) {
  const listener = [2000, 5000],
    sourceX = 2000 + 4000 * n
  const pulse = [-4, 2, -3, 1, 4, -2, 3, -1]
  const ears = ['L', 'R'].map((key) => room(key + 'W'.repeat(n - 1)).floor.listen(listener))
  let active = null
  const frames = []
  for (let t = 0; t < 120; t++) {
    const base =
      script === 'idle' ? 0 : script === 'cross' ? Math.max(-600, Math.min(600, 20 * (t - 60))) : -600
    const z = 5000 + base + (pulse[t % 8] * amp) / 4
    const candidates = ears
      .map((ear, i) => ({ key: 'LR'[i], length: ear.path([sourceX, z]).length }))
      .filter((v) => script !== 'door' || t >= 90 || (t < 30 ? v.key === 'L' : t < 60 && v.key === 'R'))
    const shortest = chooseArrival(candidates)
    active = chooseArrival(candidates, active, margin)
    frames.push({ shortest, active, z })
  }
  return frames
}
