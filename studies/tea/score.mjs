import { auditChoices, readChoice } from '../../skills/realism-lab/scripts/decisions.mjs'
import {
  sets,
  displays,
  strings,
  screen,
  actions,
  advance,
  outcome,
  greedy,
  feasible,
} from './service.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Spot two deals in one information set with mutually exclusive resources.
// A missing pair on turn one does not establish a winning policy.
function witness(worlds, observe) {
  const seen = new Map()
  for (const state of worlds) {
    const valid = actions(state).filter((k) => feasible(advance(state, k)))
    if (valid.length !== 1) continue
    const key = observe(state)
    const x = { queue: state.queue, action: valid[0] }
    const old = seen.get(key)
    if (old && old.action !== x.action) return [old, x]
    if (!old) seen.set(key, x)
  }
  return null
}

function score([id, n, stock]) {
  const worlds = Array.from(strings(n), (queue) => ({ queue, stock })).filter(feasible)
  const counts = {},
    witnesses = {}
  const simple = worlds.filter(greedy).length
  for (const display of displays) {
    const observe = screen(display)
    const pair = witness(worlds, observe)
    if (pair) witnesses[display] = pair
    const result = auditChoices({
      worlds,
      horizon: n,
      observe,
      actions,
      advance,
      outcome,
      maxVisits: 8000000,
      policy: id === 'Counter',
    })
    counts[display] = result.wins
    if (result.tree) {
      const replay = worlds.filter((initial) => {
        let state = initial,
          tree = result.tree
        while (state.queue.length) {
          const step = readChoice(tree, observe(state))
          if (step.action === null) return false
          assert(actions(state).includes(step.action))
          state = advance(state, step.action)
          tree = step.next
        }
        return true
      })
      assert.equal(replay.length, result.wins)
    }
    assert(result.wins >= simple && result.wins <= worlds.length)
    if (pair) assert(result.wins < worlds.length)
  }
  assert.equal(counts.Full, worlds.length)
  assert(counts.Now <= Math.min(counts.Next, counts.Singles))
  assert(Math.max(counts.Next, counts.Singles) <= counts['Next + singles'])
  assert(counts.Ledger >= counts.Singles)
  return { id, n, stock, all: 6 ** n, feasible: worlds.length, greedy: simple, counts, witnesses }
}

const small = process.argv.includes('--counter')
const report = (small ? sets.slice(0, 1) : sets).map(score)
if (process.argv.includes('--check')) {
  const stored = JSON.parse(readFileSync(new URL('results.json', import.meta.url)))
  assert.deepEqual(report, small ? stored.slice(0, 1) : stored)
}
if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2))
else {
  console.table(
    report.map(({ id, all, feasible, greedy, counts }) => ({ id, all, feasible, greedy, ...counts })),
  )
  if (small) console.dir(report[0].witnesses, { depth: 5 })
}
