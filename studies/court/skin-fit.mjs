/** Inspect regular-rate local joint tracks on the first five seconds of the duel. */
import { model, probes, motion, capture, names, rate } from './skin-source.mjs'
import { skinErrors, retainKeys } from '../../skills/realism-lab/scripts/keys.mjs'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
export function grid(m, move, from, to, sub) {
  const marks = probes(m),
    times = Array.from({ length: Math.round((to - from) * sub) + 1 }, (_, i) => from + i / sub)
  const rows = times.map(move.pose)
  const test = skinErrors(
    m.spec.parents,
    marks.map((o) => o.influences),
    times,
    rows,
  )
  return { marks, times, rows, test }
}
export function uniform(g, step) {
  const { marks, times, test } = g
  const end = times.length - 1
  const keys = Array.from({ length: Math.ceil(end / step) + 1 }, (_, i) => Math.min(end, step * i))
  const data = ['weapon', 'feet', 'other'].map(() => ({ mm: 0, bad: 0 }))
  let pass = 0
  for (let i = 0; i < end; i++) {
    const a = i - (i % step),
      b = Math.min(a + step, end)
    const errors = test.errors(i, a, b)
    const failed = new Set()
    errors.forEach((d, j) => {
      const k = j < 3 ? 0 : marks[j].tolerance === 0.001 ? 1 : 2
      const r = data[k]
      if (d * 1000 > r.mm) Object.assign(r, { mm: d * 1000, time: times[i], mark: marks[j].name })
      if (d > marks[j].tolerance) failed.add(k)
    })
    for (const k of failed) data[k].bad++
    if (!failed.size) pass++
  }
  return { keys: keys.length, samples: end + 1, pass: pass + 1, data }
}
export async function trial(bend, write) {
  const m = await model(),
    { ticks } = capture(600, bend)
  const sub = 4
  const table = []
  for (let k = 0; k < 2; k++) {
    const u = motion(m, ticks, k),
      g = grid(m, u, 0, 600, sub)
    let max = 0
    for (let i = 0; i < g.times.length; i++) {
      const s = u.skin(g.times[i], g.marks),
        p = g.test.at(i)
      for (const [j, z] of s.entries()) max = Math.max(max, Math.hypot(...z.map((x, c) => x - p[j][c])))
    }
    assert(max < 1e-8)
    const values = []
    for (const hz of [30, 60, 120, 240]) {
      const entry = uniform(g, (rate * sub) / hz)
      console.log(names[k], hz, entry.pass, ...entry.data.map((x) => x.mm.toFixed(3)))
      values.push({ hz, ...entry })
    }
    table.push({ name: names[k], max, values })
  }
  if (write)
    await writeFile(new URL('skin-' + bend + '.json', import.meta.url), JSON.stringify(table) + '\n')
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await trial(process.argv[2] || 'pole', process.argv.includes('--write'))
