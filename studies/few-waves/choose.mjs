/** Same feature table and support cap as the exact fit. No test-blur weights here. */
import { thinWaves } from './thin.mjs'
import { scales } from './stations.mjs'

export const names = ['Thin', 'Reverse', 'Height', 'Slope', 'Greedy']
export const widths = (cap) => (cap === 14 ? [0, 12] : [0, 4, 12])
const dot = (a, b) => {
  let result = 0
  for (let i = 0; i < a.length; ++i) result += a[i] * b[i]
  return result
}

function greedy(points, exact, cap) {
  const use = widths(cap).map((x) => scales.indexOf(x))
  const power = exact[0][0]
  const origin = use.flatMap((i) => exact[i])
  const norm = use.flatMap((i) => {
    const [A, B, , , xx, , zz] = exact[i],
      q = xx + zz
    return [A, B, B, B, q, q, q]
  })
  // A convex combination of offsets is the residual of that fit.
  const offsets = points.map((p) =>
    Float64Array.from(
      use.flatMap((i) => p.band[i]),
      (v, j) => (power * v - origin[j]) / norm[j],
    ),
  )
  const n = origin.length,
    count = points.length
  const selected = new Set()
  const share = new Float64Array(count)
  const step = new Float64Array(n)
  let lowest = Infinity,
    start = -1
  for (let i = 0; i < count; ++i) {
    const d = dot(offsets[i], offsets[i])
    if (d < lowest) {
      lowest = d
      start = i
    }
  }
  selected.add(start)
  share[start] = 1
  const r = offsets[start].slice()
  function change(a, b, bound) {
    for (let j = 0; j < n; ++j) step[j] = a[j] - b[j]
    const sq = dot(step, step)
    if (!sq) return [0, 0]
    const g = dot(step, r)
    const amount = Math.min(bound, Math.max(0, -g / sq))
    return [amount, amount * (-2 * g - amount * sq)]
  }
  function update() {
    r.fill(0)
    for (const i of selected)
      if (share[i] !== 0) {
        for (let j = 0; j < n; ++j) r[j] += share[i] * offsets[i][j]
      }
  }
  while (selected.size < Math.min(count, cap)) {
    let best = -1,
      t = 0,
      gain = -Infinity
    for (let i = 0; i < count; ++i) {
      if (selected.has(i)) continue
      const [amount, win] = change(offsets[i], r, 1)
      if (win > gain) {
        best = i
        t = amount
        gain = win
      }
    }
    for (const i of selected) share[i] *= 1 - t
    share[best] = t
    selected.add(best)
    update()
    for (let k = 0; k < 64; ++k) {
      let from = -1,
        to = -1,
        hi = -Infinity,
        lo = Infinity
      for (let i = 0; i < count; ++i) {
        if (!selected.has(i)) continue
        const grad = dot(r, offsets[i])
        if (grad < lo) {
          lo = grad
          to = i
        }
        if (share[i] > 0 && grad > hi) {
          hi = grad
          from = i
        }
      }
      if (from === to || hi <= lo) break
      const [amount, win] = change(offsets[to], offsets[from], share[from])
      if (!(win > 0)) break
      share[from] -= amount
      share[to] += amount
      update()
    }
  }
  const out = []
  for (let i = 0; i < count; ++i) if (share[i] > 0) out.push({ ...points[i], energy: power * share[i] })
  return out
}

export function select(points, exact, cap, method) {
  if (!names.includes(method) || ![14, 21].includes(cap)) throw Error('Unexpected comparison')
  if (method === 'Greedy') return greedy(points, exact, cap)
  if (method === 'Height' || method === 'Slope') {
    const rank = (p) => (method === 'Height' ? p.energy : p.energy * p.k * p.k)
    const chosen = points.toSorted((a, b) => rank(b) - rank(a)).slice(0, cap)
    const factor = exact[0][0] / chosen.reduce((v, p) => v + p.energy, 0)
    return chosen.map((p) => ({ ...p, energy: p.energy * factor }))
  }
  const order = method === 'Thin' ? points : points.toReversed()
  const list = order.map(({ k, omega, dx, dz, energy }) => ({
    length: (2 * Math.PI) / k,
    omega,
    amplitude: Math.sqrt(2 * energy),
    direction: [dx, dz],
  }))
  const fit = thinWaves(list, { sigmas: widths(cap) })
  return fit.indices.map((i, j) => ({ ...order[i], energy: fit.rows[j].amplitude ** 2 / 2 }))
}
