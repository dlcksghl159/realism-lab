import { Campaign, acceptable, keep } from '../web/line/campaign.mjs'
import { readFile } from 'node:fs/promises'
import { jobs } from '../web/line/jobs.mjs'
import { choices, position, solved, transfer, inverse, code, valid, decode } from '../web/line/yard.mjs'
import { distanceField } from '../web/line/solve.mjs'
import assert from 'node:assert/strict'
const rows = JSON.parse(await readFile(new URL('../studies/line/jobs.json', import.meta.url))).data
assert.equal(rows.length, jobs.length)
const depart = new Campaign()
const clone = (obj) => JSON.parse(JSON.stringify(obj))
let transitions = 0
function replay(game) {
  const packet = clone(game.capture())
  assert(acceptable(packet))
  const back = new Campaign(packet)
  assert.deepEqual(game.capture(), back.capture())
  assert.deepEqual(back.state, game.state)
  assert.equal(back.index, game.index)
  return back
}
for (const [i, job] of jobs.entries()) {
  const rec = rows[i]
  if (i) assert(depart.go(i))
  assert(!depart.won && valid(depart.state.rows, job))
  assert.equal(depart.best, null)
  assert.equal(depart.move('undo'), null)
  assert.equal(depart.move('redo'), null)
  assert.equal(depart.move('restart'), null)
  const solver = distanceField(job)
  const hint = solver.route(job.start)
  assert.deepEqual(rec.route, hint)
  assert.deepEqual(rec.first, solver.first(job.start))
  for (const command of hint) {
    const stamp = depart.revision
    const before = depart.state
    const available = choices(before.rows)
    assert(available.includes(command))
    for (let j = -1; j < 20; j++) {
      const r = transfer(before.rows, j)
      if (available.includes(j)) {
        assert(valid(r, job))
        assert.deepEqual(transfer(r, inverse(j)), before.rows)
      } else assert.equal(depart.move(j), null)
    }
    const result = depart.move(command, stamp)
    assert.equal(depart.move(command, stamp), null)
    assert.deepEqual(result.before, before)
    const committed = depart.state
    assert.equal(committed.turns, before.turns + 1)
    assert.equal(solver.distance(committed.rows), hint.length - committed.turns)
    const recovered = replay(depart)
    assert.deepEqual(recovered.move('undo').after, before)
    const branch = replay(recovered)
    assert.equal(branch.move(code(0, 0, 1)), null)
    assert.deepEqual(branch.move('redo').after, committed)
    assert.equal(branch.move('redo'), null)
    const other = choices(before.rows).find((m) => m !== command)
    if (other !== undefined) {
      assert(recovered.move(other))
      assert.equal(recovered.move('redo'), null)
      assert.deepEqual(recovered.move('undo').after, before)
      assert.deepEqual(replay(recovered).move('redo').after.rows, transfer(before.rows, other))
    }
    const reset = branch.move('restart')
    assert.equal(reset.after.turns, 0)
    assert.deepEqual(reset.after.rows, job.start)
    assert.deepEqual(replay(branch).move('undo').after, committed)
    transitions++
  }
  assert(depart.won)
  assert.equal(depart.completed, i + 1)
  assert.equal(depart.move(hint[0]), null)
  assert.equal(depart.best, rec.minimum)
  const last = depart.move('undo')
  assert(!depart.won)
  assert.equal(depart.completed, i + 1)
  assert.equal(depart.best, rec.minimum)
  assert.deepEqual(depart.move('redo').after, last.before)
  const slower = replay(depart)
  slower.move('restart')
  for (const move of rec.singles) {
    assert.equal(decode(move).n, 1)
    assert(slower.move(move))
  }
  assert(solved(slower.state.rows, job))
  assert.equal(slower.best, rec.minimum)
}
assert.equal(depart.completed, 12)
assert.equal(replay(depart).completed, 12)
for (const mutate of [
  (b) => (b.version = 'unknown'),
  (b) => b.saved.pop(),
  (b) => (b.active = -1),
  (b) => (b.saved[0].best = 0),
  (b) => (b.saved[0].turns.tip.turns = 5),
  (b) => (b.saved[1].turns.rules = 'orchard-v1/dawn'),
  (b) => (b.saved[0].turns.base.rows[1] = 'm'),
  (b) => (b.saved[0].turns.current.rows[1] = 'm'),
  (b) => b.saved[0].turns.events.push(5),
  (b) => (b.saved[0].turns.events[0] = null),
]) {
  const data = clone(depart.capture())
  mutate(data)
  assert(!acceptable(data))
}
assert.equal(code(0, 1, 3), null)
assert.equal(code(-1, 1, 2), null)
assert.equal(transfer(jobs[0].start, '6'), null)
assert(!valid(['a', , 'm'], jobs[0]))
assert(!valid(['a', 'a', 'm'], jobs[0]))
const many = new Campaign()
for (let i = 0; i < keep + 8; i++) assert(many.move(i % 2 ? code(2, 0, 1) : code(0, 2, 1)))
assert.equal(replay(many).log.undoCount, keep)
for (let i = 0; i < keep; i++) assert(many.move('undo'))
assert.equal(many.state.turns, 8)
assert.equal(position(many.state.rows), position(jobs[0].start))
assert.equal(replay(many).log.redoCount, keep)
console.log(
  'All jobs, both solutions, restart, replay, medal, invalid save and branch at',
  transitions,
  'turns',
)
