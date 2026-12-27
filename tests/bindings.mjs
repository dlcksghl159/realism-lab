/** Check failure atomicity, conflict reporting and persistence after long edit sequences. */
import assert from 'node:assert/strict'
import { Bindings } from '../skills/realism-lab/scripts/bindings.mjs'
const codes = [...'0123456789']
const initial = {
  move: '0',
  jump: '1',
  pause: '2',
  use: '3',
  retry: '4',
  aim: '5',
  grab: '6',
  throw: '7',
}
const actions = Object.keys(initial)
const map = new Bindings(initial, codes)
assert.throws(() => new Bindings({ move: '0', aim: '0' }, codes))
assert.throws(() => new Bindings({ move: 'e' }, codes))
assert.throws(() => new Bindings({}, codes))
assert.equal(map.code('constructor'), undefined)
for (const bad of [
  null,
  0,
  [],
  ['use'],
  {},
  'x',
  { ...initial, jump: '0' },
  { ...initial, extra: '8' },
  { ...initial, pause: 3 },
  { ...initial, retry: 'q' },
  JSON.parse('{"__proto__":"1"}'),
]) {
  assert.equal(map.restore(bad), false)
  assert.deepEqual(map.snapshot(), initial)
}
assert.deepEqual(map.assign('jump', 'x'), { ok: false, reason: 'unsupported' })
assert.deepEqual(map.assign('exit', '5'), { ok: false, reason: 'unsupported' })
assert.deepEqual(map.assign('jump', '8', 'exit'), {
  ok: false,
  reason: 'stale',
  owner: undefined,
  previous: '1',
})
assert.deepEqual(map.assign('jump', '1'), { ok: true, changed: false })
let seed = 211
const pick = (a) =>
  a[Math.floor(((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32) * a.length)]
let swaps = 0,
  edits = 0
const ref = { ...initial }
for (let i = 0; i < 20000; i++) {
  const action = pick(actions),
    code = pick(codes)
  const owner = actions.find((x) => ref[x] === code),
    previous = ref[action]
  let result = map.assign(action, code)
  if (owner && owner !== action) {
    assert.deepEqual(result, { ok: false, reason: 'occupied', owner, previous })
    assert.deepEqual(map.snapshot(), ref)
    assert.equal(map.assign(action, code, action).ok, false)
    assert.deepEqual(map.snapshot(), ref)
    if (pick([0, 1])) continue
    result = map.assign(action, code, owner)
    ref[owner] = previous
    swaps++
  }
  assert.deepEqual(result, { ok: true, changed: previous !== code })
  if (result.changed) edits++
  ref[action] = code
  assert.equal(new Set(Object.values(ref)).size, actions.length)
  assert.deepEqual(map.snapshot(), ref)
  if (i % 17 === 0) {
    const copy = JSON.parse(JSON.stringify(map.snapshot()))
    map.reset()
    assert.deepEqual(map.snapshot(), initial)
    assert(map.restore(copy))
    copy.jump = 'corrupt'
    assert(!map.restore(copy))
  }
  for (const id of actions) {
    assert.equal(map.code(id), ref[id])
    assert.equal(map.action(ref[id]), id)
  }
}
assert(edits > 9000 && swaps > 6000)
console.log('20,000 binding requests', edits, 'changes,', swaps, 'explicit swaps.')
