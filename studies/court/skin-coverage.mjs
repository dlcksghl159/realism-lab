/** Fit and test corners at every training pose and half way between those poses. */
import { select } from './skin-box.mjs'
import { grid } from './skin-fit.mjs'
import { reduce, around } from './skin-tracks.mjs'
import { capture, model, motion, names } from './skin-source.mjs'
import { writeFile } from 'node:fs/promises'
import { skinErrors } from '../../skills/realism-lab/scripts/keys.mjs'

const m = await model()
const { ticks, events } = capture(600, 'inset')
const pins = around(events.map((v) => v.wall))
const marks = select(m, 'box')
const limit = process.argv.includes('--loose') ? 0.7 : 0.55
const fine = process.argv.includes('--finer') ? 32 : 16
const result = []
for (const side of [0, 1]) {
  const u = motion(m, ticks, side)
  const mid = grid(m, u, 0, 600, 2 * fine, marks)
  const fit = grid(m, u, 0, 600, fine, marks)
  const rows = []
  for (const mode of ['manual', 'radial', 'box']) {
    if ((limit !== 0.55 || fine !== 16) && mode !== 'box') continue
    const chosen = mode === 'box' ? marks : select(m, mode)
    const test =
      mode === 'box'
        ? fit.test
        : skinErrors(
            m.spec.parents,
            chosen.map((s) => s.influences),
            fit.times,
            fit.rows,
          )
    const idx = reduce({ ...fit, marks: chosen, test }, pins, limit)
    const stats = {
      actor: names[side],
      mode,
      fine,
      limit,
      n: chosen.length,
      keys: idx.length,
      bytes: 616 * idx.length,
      high: [0, 0],
      bad: [0, 0],
      when: [null, null],
      strict: [0, 0],
      loose: [0, 0],
    }
    let segment = 0
    const b = idx.map((i) => i * 2)
    for (let j = 0; j < mid.times.length; j++) {
      while (b[segment + 1] < j) segment++
      const errors = mid.test.errors(j, b[segment], b[segment + 1])
      const k = j % 2
      let violation = false
      for (const [i, value] of errors.entries()) {
        const ratio = value / marks[i].tolerance
        const group = marks[i].tolerance === 0.001 ? stats.strict : stats.loose
        if (value * 1000 > group[k]) group[k] = value * 1000
        if (ratio > stats.high[k]) {
          stats.high[k] = ratio
          stats.when[k] = [marks[i].name, mid.times[j]]
        }
        if (ratio > 1) violation = true
      }
      if (violation) stats.bad[k]++
    }
    rows.push(stats)
    console.log(stats.actor, mode, chosen.length, idx.length, stats.high, stats.when, stats.bad)
  }
  result.push(rows)
}
if (process.argv.includes('--write'))
  await writeFile(
    new URL(
      'skin-coverage-' + (fine === 16 ? '' : 'fine-') + Math.round(limit * 100) + '.json',
      import.meta.url,
    ),
    JSON.stringify(result) + '\n',
  )
