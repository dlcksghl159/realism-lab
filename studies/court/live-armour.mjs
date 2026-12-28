/** Command windows against a live opponent. Inputs are issued at the
 * last observed enemy age, before the next simulation tick. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Bout } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'
import { actions } from '../../web/court/motion.js'

const options = ['end', 'rim']
export const evasions = {
  right: [1, 0],
  left: [-1, 0],
  still: [0, 0],
  away: [0, -1],
  toward: [0, 1],
  farRight: [1, -1],
  farLeft: [-1, -1],
  nearRight: [1, 1],
  nearLeft: [-1, 1],
}
export function windowTest({ opts, move, at, choice }) {
  const game = new Bout({ ...opts, pattern: [move] })
  const cmd = choice === 'ward' ? 'ward' : 'slip'
  const [side, forward] = evasions[choice] || [0, 0]
  let sent = false
  while (game.clock.wall < 325) {
    if (!sent && game.enemy.action === move && game.enemy.age === at) {
      sent = true
      game.step({ side, forward, edges: [cmd] })
    } else game.step()
    const key = game.events.at(-1)?.key
    if (['parry', 'miss', 'hit'].includes(key)) break
  }
  assert.equal(game.unsure, 0)
  const result = game.events.find((e) => ['parry', 'miss', 'hit'].includes(e.key))
  assert(result)
  return {
    decision: result.key,
    at: result.wall,
    issued: Number(sent),
    fired: Number(game.events.some((e) => e.key === 'command' && e.cmd === cmd)),
    samples: game.checks,
  }
}
export function playthrough(options, play) {
  const game = new Bout(options)
  const events = []
  const frames = []
  while (game.clock.wall < 1300) {
    game.step(play ? demonstrate(game) : {})
    frames.push(game.frames())
    if (game.touch?.wall === game.clock.wall) events.push(game.touch)
    if (game.resultAge > 65) break
  }
  return { game, frames, events }
}
function exchange(target, wait) {
  const g = new Bout({ target })
  while (!g.touch && g.clock.wall < 241) g.step(demonstrate(g))
  const start = g.touch.wall
  assert.equal(g.touch.key, 'parry')
  while (g.clock.wall < start + 132)
    g.step({ edges: g.clock.wall + 1 === start + wait ? ['slash'] : [] })
  const command = g.events.find((e) => e.key === 'command' && e.cmd !== 'ward')
  const hit = g.events.find((e) => e.key === 'score')
  assert.equal(g.unsure, 0)
  return { fired: command?.cmd || '-', at: command?.wall || -1, hit: hit?.wall || -1 }
}
function exportTable(key, rows) {
  const cols = Object.keys(rows[0])
  const csv = [cols.join(','), ...rows.map((r) => cols.map((k) => r[k]).join(','))].join('\n') + '\n'
  const path = new URL('armour-' + key + '.csv', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(path, csv)
  else assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), csv)
}
if (process.argv[1]?.endsWith('live-armour.mjs')) {
  const rows = [],
    responses = []
  for (const target of options) {
    for (const move of ['cross', 'high']) {
      const m = actions[move]
      for (const choice of ['ward', ...Object.keys(evasions)]) {
        for (let age = m.signal - 32; age <= m.end + 1; age++)
          rows.push({
            target,
            move,
            choice,
            age,
            ...windowTest({ opts: { target }, move, choice, at: age }),
          })
      }
    }
    for (let wait = -6; wait <= 42; wait++) responses.push({ target, wait, ...exchange(target, wait) })
    for (const demo of [true, false]) {
      const { game, events } = playthrough({ target }, demo)
      assert.equal(game.unsure, 0)
      assert.equal(game.status, demo ? 'won' : 'lost')
      console.log(target, game.status, events.map((e) => e.key + '@' + e.wall).join(' '), game.checks)
    }
  }
  exportTable('input', rows)
  exportTable('answer', responses)
  for (const move of ['cross', 'high']) {
    const chosen = rows.filter((r) => r.move === move)
    const [a, b] = options.map((target) => chosen.filter((r) => r.target === target))
    const stats = []
    for (const choice of ['ward', ...Object.keys(evasions)]) {
      const changed = a.filter((r, i) => r.choice === choice && r.decision !== b[i].decision)
      const sample = rows.filter(
        (r) => r.move === move && r.choice === choice && r.target === 'rim' && r.decision !== 'hit',
      )
      stats.push({
        move,
        choice,
        changed: changed.length,
        saved: changed.filter((r) => r.decision === 'hit').length,
        avoids: sample.length,
        first: sample[0]?.age,
        last: sample.at(-1)?.age,
      })
    }
    console.table(stats)
  }
  for (const target of options) {
    const list = responses.filter((r) => r.target === target && r.fired === 'counter')
    console.log(
      target,
      list.length,
      list[0].wait,
      list.at(-1).wait,
      list.filter((r) => r.hit !== -1).length,
    )
  }
}
