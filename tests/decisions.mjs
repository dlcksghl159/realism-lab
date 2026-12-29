import assert from 'node:assert/strict'
import { auditChoices, readChoice } from '../skills/realism-lab/scripts/decisions.mjs'
import { actions, advance, screen, outcome } from '../studies/tea/service.mjs'

// Three paths end in the same room. The initial clue disappears.
// A solver that forgets history at the final choice can win only two.
const labels = ['red', 'blue']
const worlds = ['red', 'blue', 'red'].map((answer) => ({ answer, step: 0, ok: null }))
const game = {
  worlds,
  horizon: 2,
  policy: true,
  observe: (s) => (s.step ? 'hall' : s.answer),
  actions: (s) => (s.step ? labels : ['walk']),
  advance: (s, a) => ({ ...s, step: s.step + 1, ok: s.step ? a === s.answer : null }),
  outcome: (s) => s.ok,
}
const rows = structuredClone(worlds)
const memorized = auditChoices(game)
assert.deepEqual(worlds, rows)
assert.equal(memorized.wins, 3)
for (const s of worlds) {
  const at = readChoice(memorized.tree, s.answer)
  assert.equal(at.action, 'walk')
  assert.equal(readChoice(at.next, 'hall').action, s.answer)
}
assert.throws(() => readChoice(memorized.tree, 'green'), /absent/)
const hidden = auditChoices({ ...game, observe: (s) => String(s.step) })
assert.equal(hidden.wins, 2)
assert.deepEqual(hidden.tree[0].next[0].scores, [
  { action: 'red', wins: 2 },
  { action: 'blue', wins: 1 },
])
assert.equal(auditChoices({ ...game, policy: false }).tree, null)
assert.equal(auditChoices({ ...game, maxVisits: memorized.visits }).wins, 3)
assert.throws(() => auditChoices({ ...game, maxVisits: memorized.visits - 1 }), /budget/)
assert.throws(() => auditChoices({ ...game, horizon: 1 }), /Unfinished/)
assert.throws(() => auditChoices({ ...game, observe: () => 1 }), /Observation/)
assert.throws(() => auditChoices({ ...game, outcome: () => undefined }), /Outcome/)
assert.throws(() => auditChoices({ ...game, actions: () => ['a', 'a'] }), /distinct/)
assert.throws(() => auditChoices({ ...game, actions: () => Array(1) }), /distinct/)
assert.throws(() => auditChoices({ ...game, worlds: [] }), /at least/)
assert.throws(
  () => auditChoices({ ...game, observe: () => '-', actions: (s) => [s.answer] }),
  /different actions/,
)
assert.equal(auditChoices({ ...game, horizon: 0, outcome: () => true }).wins, 3)
const stuck = auditChoices({ ...game, actions: () => [] })
assert.equal(stuck.wins, 0)
assert.equal(stuck.tree[0].action, null)

// A voluntary loss must stay an option if every visible move fails.
const lose = auditChoices({ ...game, outcome: (s) => (s.step === 2 ? false : null) })
assert.equal(lose.wins, 0)
assert.equal(lose.tree[0].next[0].action, 'red')

// A pair where the two visible requests and all single-bin totals agree.
const two = {
  worlds: ['AC', 'BC'].map((last) => ({ stock: [2, 1, 1], queue: ['AB', 'A', 'C', last] })),
  horizon: 4,
  actions,
  advance,
  outcome,
}
for (const mode of ['Now', 'Next', 'Singles', 'Next + singles', 'Ledger', 'Full'])
  assert.equal(
    auditChoices({ ...two, observe: screen(mode) }).wins,
    ['Ledger', 'Full'].includes(mode) ? 2 : 1,
  )

// Compare against exhaustive policies in 64 different two-stage decision problems.
// Each decision sees only the side of the corridor. Testing both branches of a
// stationary policy would miss the dependence on its first action in a larger tree.
for (let matrix = 0; matrix < 64; matrix++) {
  const trials = [0, 1, 2, 3, 4, 5].map((i) => ({ i, route: -1, ok: null }))
  const cue = (i, route) => (i + route * (i >> 1)) % 2
  const correct = (i, route, choice) => (((matrix >> i) & 1) ^ (route & (i >> 2))) === choice
  let best = 0
  for (let route = 0; route < 2; route++)
    for (let mask = 0; mask < 4; mask++) {
      let n = 0
      for (let i = 0; i < 6; i++) if (correct(i, route, (mask >> cue(i, route)) & 1)) n++
      best = Math.max(n, best)
    }
  const score = auditChoices({
    worlds: trials,
    horizon: 2,
    actions: () => ['0', '1'],
    observe: ({ i, route }) => (route < 0 ? 'door' : String(cue(i, route))),
    outcome: (s) => s.ok,
    advance: ({ i, route }, a) =>
      route < 0 ? { i, route: Number(a), ok: null } : { ok: correct(i, route, Number(a)) },
  })
  assert.equal(score.wins, best)
}
console.log(
  'Perfect recall, hidden actions, all losses, exact budgets, 64 policy matrices and the tea witness passed',
)
