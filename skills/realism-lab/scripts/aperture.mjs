import { disk } from './optics.mjs'

function ranks(n, step, offset) {
  const keys = Array.from({ length: n }, (_, i) => (i * step + offset) % 1)
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => keys[a] - keys[b])
  const ranks = new Int32Array(n)
  for (let i = 0; i < n; i++) ranks[order[i]] = i
  return ranks
}
// n disk and subpixel samples in total. Each shutter time gets n/ticks draws.
// x,y are in unit pupil coordinates. jx,jy are in pixel units, +Y down.
// fraction is in (-1/2,1/2) relative to the center of the shutter interval.
// Radii are increasing in disk order. Assign the shutter strata separately.
// Keep sample locations fixed between frames to avoid pattern flicker.
export function schedule(n, ticks, { order = 'separate', turn = 0, jitter = 1 } = {}) {
  if (!Number.isFinite(turn) || !Number.isFinite(jitter) || jitter < 0)
    throw RangeError('Check rotation and pixel spacing')
  turn = turn - Math.floor(turn)
  if (
    !(
      Number.isSafeInteger(n) &&
      Number.isSafeInteger(ticks) &&
      ticks > 0 &&
      n > 0 &&
      n < 2 ** 31 &&
      n % ticks === 0
    )
  )
    throw Error('Divide the lens points evenly between times')
  if (!['separate', 'ordered'].includes(order)) throw Error('Unknown time order')
  const times = Array.from({ length: ticks }, (_, j) => ({
    fraction: (j + 0.5) / ticks - 0.5,
    points: [],
  }))
  const u = ranks(n, Math.sqrt(3), 0.41 + turn),
    v = ranks(n, Math.sqrt(7), 0.72 + turn)
  const sequence = ranks(n, Math.SQRT2, 0.293 + turn)
  for (let i = 0; i < n; i++) {
    const [x, y] = n === 1 ? [0, 0] : disk(i, n, turn)
    const group = order === 'ordered' ? i : sequence[i]
    const jx = ((u[i] + 0.5) / n - 0.5) * jitter
    const jy = ((v[i] + 0.5) / n - 0.5) * jitter
    times[Math.floor(group / (n / ticks))].points.push({ x, y, jx, jy })
  }
  return times
}
