/** Compare shared key times chosen in the space of visible, blended skin markers. */
import { retainKeys } from '../../skills/realism-lab/scripts/keys.mjs'
import { grid } from './skin-fit.mjs'
import { model, capture, motion, names, rate } from './skin-source.mjs'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
export function reduce(g, pinned, limit) {
  const n = g.times.length
  const fine = g.times.indexOf(g.times[0] + 1)
  const required = pinned.map((t) => g.times.indexOf(t)).filter((i) => i >= 0)
  if (limit >= 10) {
    const stride = (fine * rate) / limit
    if (!Number.isInteger(stride) || stride < 1) throw RangeError('Sample grid mismatch')
    return Array.from({ length: Math.ceil((n - 1) / stride) + 1 }, (_, i) => Math.min(n - 1, i * stride))
  }
  const ratio = (i, a, b) => Math.max(...g.test.errors(i, a, b).map((e, j) => e / g.marks[j].tolerance))
  return retainKeys(n, n, ratio, required, limit)
}
export function keys(g, index) {
  return { ticks: index.map((i) => g.times[i]), rows: index.map((i) => g.rows[i]) }
}
export function around(events) {
  return Array.from(new Set(events.flatMap((t) => [t - 1, t, t + 1]))).filter((t) => t >= 0)
}
export function evaluate(g, u, keys, probeFractions = [0.25, 0.5, 0.75]) {
  const { times, test, marks } = g
  const out = { keys: keys.length, samples: 0, bad: 0, peak: [0, 0, 0], ratio: 0, where: null }
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1],
      b = keys[i]
    for (const f of probeFractions) {
      const t = times[a] + (times[b] - times[a]) * f
      const trial = test.between(a, b, t),
        ref = u.skin(t, marks)
      let bad = false
      for (const [j, p] of ref.entries()) {
        const d = Math.hypot(...p.map((v, c) => v - trial[j][c]))
        const ratio = d / marks[j].tolerance
        const group = j < 3 ? 0 : marks[j].tolerance === 0.001 ? 1 : 2
        out.peak[group] = Math.max(out.peak[group], d * 1000)
        if (ratio > out.ratio) {
          out.ratio = ratio
          out.where = [t, marks[j].name]
        }
        if (ratio > 1) bad = true
      }
      out.samples++
      if (bad) out.bad++
    }
  }
  return out
}
export function snapGaps(u, marks, snaps) {
  return snaps.map((end) => {
    const fixed = u.skin(end, marks)
    const start = u.skin(end - 1, marks)
    const middle = u.skin(end - 0.5, marks)
    const error = (row) => {
      const gaps = row.map((q, i) => 1000 * Math.hypot(...q.map((v, j) => v - fixed[i][j])))
      const d = Math.max(...gaps)
      return [d, marks[gaps.indexOf(d)].name]
    }
    return { end, before: error(start), mid: error(middle) }
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const m = await model()
  const out = {}
  const { ticks, events, snaps } = capture(600, 'ship')
  const pins = around(events.map((v) => v.wall))
  for (const k of [0, 1]) {
    const u = motion(m, ticks, k)
    const values = []
    for (const sub of [8, 16]) {
      const g = grid(m, u, 0, 600, sub)
      const runs = sub === 8 ? [120, 240, 0.75, 0.55, 0.4] : [0.55]
      for (const limit of runs) {
        const idx = reduce(g, pins, limit)
        const s = evaluate(g, u, idx)
        values.push({ sub, limit, ...s })
        console.log(
          names[k],
          sub,
          limit,
          s.keys,
          s.bad,
          s.peak.map((x) => x.toFixed(3)).join(' '),
          s.where,
        )
      }
      out[names[k]] = { snaps: snapGaps(u, g.marks, snaps), values }
    }
  }
  if (process.argv.includes('--write'))
    await writeFile(new URL('skin-reduce.json', import.meta.url), JSON.stringify(out) + '\n')
}
