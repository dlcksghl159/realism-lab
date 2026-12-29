import { TurnLog } from '../skills/realism-lab/scripts/turns.mjs'
import { openJournal } from '../skills/realism-lab/scripts/checkpoint.mjs'
import assert from 'node:assert/strict'

function newRun(keep = 32) {
  return new TurnLog({
    rules: 'cargo/2',
    initial: { coins: 5, bag: ['first'] },
    keep,
    step: (s, action) => {
      if (action === 'buy' && s.coins > 0) return { bag: [...s.bag, 'item'], coins: s.coins - 1 }
      if (action === 'sell' && s.bag.length > 1) return { bag: s.bag.slice(0, -1), coins: s.coins + 1 }
      if (action === 'restart') return { bag: ['first'], coins: 5 }
      return null
    },
    valid: (s) =>
      s &&
      s.coins >= 0 &&
      s.coins + s.bag.length === 6 &&
      s.bag[0] === 'first' &&
      s.bag.slice(1).every((k) => k === 'item'),
  })
}
const fresh = newRun()
assert.equal(fresh.undo(), false)
assert.throws(() => fresh.current.bag.push('invalid'))
assert.throws(() => fresh.apply(NaN))
assert.throws(() => fresh.apply(new Date()))
assert.throws(() => fresh.apply(undefined))
const circ = {}
circ.ref = circ
assert.throws(() => fresh.apply(circ))
assert.throws(() => fresh.apply([,]))
for (const action of ['buy', 'buy', 'restart', 'buy']) assert(fresh.apply(action))
const old = fresh.revision
fresh.undo()
assert(!fresh.apply('buy', old))
assert(!fresh.apply('sell'))
assert.equal(fresh.redoCount, 1)
const packet = fresh.capture()
assert.throws(() => packet.events.pop())
assert.throws(() => packet.current.bag.pop())
fresh.redo()
const original = fresh.capture()
const clone = (v) => JSON.parse(JSON.stringify(v))
for (const damage of [
  (s) => (s.at = -1),
  (s) => (s.at = 0.5),
  (s) => (s.at = 5),
  (s) => (s.base.bag = []),
  (s) => (s.rules = 'old'),
  (s) => (s.format = 2),
  (s) => s.current.coins++,
  (s) => s.tip.bag.push('bad'),
  (s) => s.events.push('not legal'),
  (s) => (s.events[3] = 'sell'),
  (s) => (s.events[3] = 'restart'),
  (s) => delete s.at,
  (s) => delete s.current,
]) {
  const broken = clone(packet)
  damage(broken)
  const token = fresh.revision
  assert.throws(() => fresh.restore(broken))
  assert.deepEqual(fresh.capture(), original)
  assert.equal(fresh.revision, token)
}
assert(!fresh.restore(packet, old))
assert(fresh.restore(packet))
assert.equal(fresh.redoCount, 1)
assert(fresh.redo())
assert.deepEqual(fresh.capture(), original)

// Compare every event with a past/current/future reference implementation.
let seed = 12091
const rng = (n) => Math.floor(n * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296))
let count = 0
for (const keep of [1, 2, 7, 128]) {
  const log = newRun(keep)
  let past = [],
    here = 5,
    future = []
  for (let i = 0; i < 8192; i++) {
    const cmd = ['buy', 'sell', 'buy', 'sell', 'restart', 'bad', 'back', 'forward', 'reload', 'stale'][
      rng(10)
    ]
    const stamp = log.revision
    let changed = false
    if (cmd === 'reload') {
      changed = log.restore(clone(log.capture()))
      assert(changed)
    } else if (cmd === 'back') {
      if (past.length) {
        future.push(here)
        here = past.pop()
        changed = true
      }
      assert.equal(log.undo(), changed)
    } else if (cmd === 'forward') {
      if (future.length) {
        past.push(here)
        here = future.pop()
        changed = true
      }
      assert.equal(log.redo(), changed)
    } else if (cmd === 'stale') {
      assert(!log.apply('restart', stamp - 1))
      assert(!log.redo(stamp - 1))
      assert(!log.undo(stamp - 1))
    } else {
      if ((cmd === 'sell' && here < 5) || (cmd === 'buy' && here > 0) || cmd === 'restart') {
        past.push(here)
        if (past.length > keep) past.shift()
        here = cmd === 'restart' ? 5 : here + (cmd === 'sell' ? 1 : -1)
        future = []
        changed = true
      }
      assert.equal(log.apply(cmd), changed)
    }
    assert.equal(log.current.coins, here)
    assert.equal(log.revision, stamp + Number(changed))
    assert.equal(log.undoCount, past.length)
    assert.equal(log.redoCount, future.length)
    assert.equal(log.capture().tip.coins, future[0] ?? here)
    count++
  }
}

let disk = null,
  fail = false
let begin, done
const began = new Promise((ok) => (begin = ok))
const late = new Promise((ok) => (done = ok))
let writes = 0
const cell = {
  async read() {
    return disk
  },
  async swap(was, next) {
    writes++
    if (writes === 1) {
      begin()
      await late
    }
    if (fail) {
      fail = false
      throw Error('Quota')
    }
    if (disk !== was) return false
    disk = next
    return true
  },
}
function check(v) {
  return v.format === 1 && Number.isInteger(v.turn) && v.turn >= 0
}
const snap = (i) => ({ format: 1, turn: i })
const j = await openJournal(cell, check)
assert.equal(j.status, 'empty')
const different = await openJournal(cell, check)
const a = snap(1)
const results = [j.put(a), j.put(snap(2)), j.put(snap(3))]
a.turn = 99
await began
assert.equal(writes, 1)
assert.equal(j.snapshot(), null)
done()
assert.deepEqual(await Promise.all(results), ['saved', 'saved', 'saved'])
assert.equal(writes, 3)
assert.equal(j.generation, 3)
assert.equal(j.snapshot().turn, 3)
assert.deepEqual(JSON.parse(JSON.parse(disk).previous), snap(2))
assert.equal(await different.put(snap(100)), 'conflict')
assert.equal(await different.put(snap(101)), 'conflict')
assert.equal(different.snapshot(), null)
assert.equal(writes, 4)
const before = disk
fail = true
await assert.rejects(j.put(snap(4)), /Quota/)
assert.equal(disk, before)
assert.equal(j.generation, 3)
assert.equal(await j.put(snap(5)), 'saved')
const good = disk
const two = await Promise.all([openJournal(cell, check), openJournal(cell, check)])
const race = await Promise.all(two.map((k, i) => k.put(snap(10 + i))))
assert.deepEqual(race.sort(), ['conflict', 'saved'])
for (const damage of [
  '{',
  JSON.stringify({ format: 2 }),
  JSON.stringify({ ...JSON.parse(good), head: '{', previous: 'bad' }),
]) {
  disk = damage
  const broken = await openJournal(cell, check)
  assert.equal(broken.status, 'unreadable')
  assert.equal(await broken.put(snap(6)), 'unreadable')
  assert.equal(disk, damage)
  assert(!broken.acceptPrevious())
}
for (const head of [null, '', JSON.stringify({ format: 1, turn: -5 }), '{"format":1']) {
  disk = JSON.stringify({ ...JSON.parse(good), head })
  const j = await openJournal(cell, check)
  assert.equal(j.status, 'recovered')
  assert.deepEqual(j.snapshot(), snap(3))
  const previous = j.put(snap(8))
  assert(j.acceptPrevious())
  assert.equal(await previous, 'recovered')
  assert.equal(await j.put(snap(9)), 'saved')
  assert.deepEqual(JSON.parse(JSON.parse(disk).previous), snap(3))
  const active = await openJournal(cell, check)
  assert.equal(active.generation, 5)
  assert.equal(active.snapshot().turn, 9)
  assert.throws(() => active.put({}), /validation/)
}
console.log(
  count,
  'turn transitions, frozen snapshots, damaged redo, stale completions and checkpoint failures passed',
)
