/** Scan every initial evasion with hit reactions disabled. No guard or other cancels. */
import { readFile, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { Bout } from '../../web/court/bout.js'
import { actions } from '../../web/court/motion.js'
import { scan } from './armour.mjs'
import { evasions } from './live-armour.mjs'
const { first } = JSON.parse(await readFile(new URL('inset-release.json', import.meta.url)))
const count = 48
const rows = []
for (const [move, choice, at, prev, now] of first) {
  if (choice === 'ward') continue
  const [side, forward] = evasions[choice]
  const g = new Bout({ pattern: [move], target: 'inset', bend: true, grasp: true, resist: 'firm' })
  const m = actions[move]
  const tape = []
  g.contact = () => null
  let sent = false
  while (g.clock.wall < 320 && tape.length <= m.end - m.start) {
    const f = g.enemy
    if (!sent && f.action === move && f.age === at) {
      sent = true
      g.step({ side, forward, edges: ['slip'] })
    } else g.step()
    if (f.action === move && f.age >= m.start && f.age <= m.end) tape.push(g.frames().reverse())
  }
  assert.equal(tape.length, m.end - m.start + 1)
  const { hits, span, begin } = scan(tape, count)
  rows.push([move, choice, at, prev[0], now[0], hits, span, begin])
  if (rows.length % 300 === 0) console.log(rows.length)
}
const data = { count, rows }
const path = new URL('inset-grid.json', import.meta.url)
if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(data) + '\n')
else assert.deepEqual(JSON.parse(await readFile(path)), data)
for (const act of ['cross', 'high']) {
  const list = rows.filter(([k]) => k === act)
  const errors = list.filter((r) => (r[4] === 'hit') !== !!r[5])
  console.log(act, list.length, errors.length, errors.slice(0, 6))
}
