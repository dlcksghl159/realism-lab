/** Check all outcomes that changed with the shipped arm and damage proxy. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Bout, blendFrame } from '../../web/court/bout.js'
import { actions } from '../../web/court/motion.js'
import { scan } from './armour.mjs'
import { articulated } from './separation.mjs'
const data = JSON.parse(await readFile(new URL('elbow-release.json', import.meta.url)))
const rows = []
for (const [move, choice, at, a, b] of data.first) {
  if (a[0] === b[0]) continue
  const side = { right: 1, left: -1, still: 0 }[choice]
  assert(Number.isFinite(side) && move === 'cross')
  for (const bend of [false, true]) {
    const g = new Bout({
      pattern: [move],
      target: bend ? 'lift' : 'rim',
      bend,
      grasp: true,
      resist: 'firm',
    })
    g.contact = () => null
    const tape = []
    for (let i = 0; i < 240; i++) {
      const f = g.enemy
      if (f.action === move && f.age === at) g.step({ side, edges: ['slip'] })
      else g.step()
      if (f.action === move && f.age >= actions[move].start && f.age <= actions[move].end)
        tape.push(g.frames().reverse())
    }
    assert.equal(tape.length, 19)
    const trace = scan(tape, 48)
    let best = { gap: Infinity }
    const sample = (t) => {
      const i = Math.floor(t)
      const pair = tape[i].map((f, j) => (t === i ? f : blendFrame(f, tape[i + 1][j], t - i)))
      const d = articulated(...pair, true)
      if (d.gap < best.gap) best = { ...d, time: t }
    }
    for (let j = 0; j <= 72; j++) sample(j / 4)
    const center = best.time
    for (let j = -12; j <= 12; j++)
      if (center + j / 48 >= 0 && center + j / 48 <= 18) sample(center + j / 48)
    const record = { choice, at, bend, ...trace, ...best }
    rows.push(record)
    console.log(choice, at, bend, trace.hits, best.gap, best.part)
  }
}
if (process.argv.includes('--write'))
  await writeFile(new URL('shell-review.json', import.meta.url), JSON.stringify(rows) + '\n')
