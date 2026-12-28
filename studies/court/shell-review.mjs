/** Inspect the first change in defence and the remaining disagreements in the denser audit. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Bout, blendFrame } from '../../web/court/bout.js'
import { actions } from '../../web/court/motion.js'
import { scan, predict } from './armour.mjs'
import { evasions } from './live-armour.mjs'
const audit = process.argv.includes('--inset')
import { articulated } from './separation.mjs'
const data = JSON.parse(await readFile(new URL('elbow-release.json', import.meta.url)))
if (audit) {
  const { rows } = JSON.parse(await readFile(new URL('inset-grid.json', import.meta.url)))
  data.first = rows.filter(
    ([move, choice, at, prev, now, hits]) =>
      (now === 'hit') !== !!hits ||
      prev !== now ||
      (move === 'cross' && choice === 'right' && [68, 69].includes(at)),
  )
}
const rows = []
for (const [move, choice, at, a, b] of data.first) {
  if (!audit && a[0] === b[0]) continue
  const [side, forward] = evasions[choice]
  const end = actions[move].end - actions[move].start
  for (const bend of audit ? [true] : [false, true]) {
    const g = new Bout({
      pattern: [move],
      target: audit ? 'inset' : bend ? 'lift' : 'rim',
      bend,
      grasp: true,
      resist: 'firm',
    })
    g.contact = () => null
    const tape = []
    for (let i = 0; i < 240 && tape.length <= end; i++) {
      const f = g.enemy
      if (f.action === move && f.age === at) g.step({ side, forward, edges: ['slip'] })
      else g.step()
      if (f.action === move && f.age >= actions[move].start && f.age <= actions[move].end)
        tape.push(g.frames().reverse())
    }
    assert.equal(tape.length, end + 1)
    const trace = scan(tape, audit ? 240 : 48)
    if (audit) {
      const a = predict(tape, 'inset', true)
      assert.equal(a.tick >= 0, b === 'hit')
      Object.assign(trace, { move, tick: a.tick, registered: a.gap })
    }
    let best = { gap: Infinity }
    const sample = (t) => {
      const i = Math.floor(t)
      const pair = tape[i].map((f, j) => (t === i ? f : blendFrame(f, tape[i + 1][j], t - i)))
      const d = articulated(...pair, true)
      if (d.gap < best.gap) best = { ...d, time: t }
    }
    for (let j = 0; j <= end * 4; j++) sample(j / 4)
    const center = best.time
    for (let j = -12; j <= 12; j++)
      if (center + j / 48 >= 0 && center + j / 48 <= end) sample(center + j / 48)
    const record = { choice, at, bend, ...trace, ...best }
    rows.push(record)
    console.log(choice, at, bend, trace.hits, best.gap, best.part)
  }
}
if (process.argv.includes('--write'))
  await writeFile(
    new URL(audit ? 'inset-review.json' : 'shell-review.json', import.meta.url),
    JSON.stringify(rows) + '\n',
  )
