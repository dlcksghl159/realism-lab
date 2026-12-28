/** Compare a one-slot interaction with recorded engine rows and artificial replacements. */
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { Interaction } from '../skills/realism-lab/scripts/intent.mjs'

const data = gunzipSync(await readFile(new URL('../studies/docks/edges.jsonl.gz', import.meta.url)))
const rows = data
  .toString('utf8')
  .trim()
  .split('\n')
  .map((l) => JSON.parse(l))
let matched = 0
for (const [name, n, kind, , press, first, accepted, far] of rows) {
  if (!['delay', 'instant'].includes(name)) continue
  assert(['early', 'new'].includes(kind))
  const model = new Interaction(name === 'delay' ? 11 : 0)
  const events = []
  // This grid stays eligible after the first in-range tick through the scheduled press.
  // The model is a check on the time window, not another simulation of the collision.
  for (let t = press; t <= press + 12; t++)
    events.push(
      ...model.step(t, {
        target: 'station-' + n,
        pressed: t === press,
        ready: first >= 0 && t >= first,
      }),
    )
  assert.deepEqual(
    events.map((e) => [e.result, e.tick]),
    [[accepted < 0 ? 'rejected' : 'accepted', accepted < 0 ? far[0] : accepted]],
  )
  matched++
}
assert.equal(matched, 576)
const a = new Interaction(4)
const hit = { target: 'port', pressed: true }
const ready = { target: 'port', ready: true }
assert.deepEqual(a.step(1, hit), [])
assert.deepEqual(
  a.step(3, { ...hit, ...ready }).map((e) => [e.id, e.result]),
  [
    [1, 'replaced'],
    [2, 'accepted'],
  ],
)
assert.deepEqual(a.step(4, ready), [])
a.step(6, hit)
assert.deepEqual(
  a.step(7, { target: 'fuel', ready: true }).map((e) => e.result),
  ['cancelled'],
)
a.step(9, hit)
assert.equal(a.interrupt(9)[0].result, 'cancelled')
assert.deepEqual(a.interrupt(9), [])
assert.deepEqual(a.step(10, ready), [])
a.step(11, hit)
assert.equal(a.step(15, ready)[0].result, 'accepted')
a.step(16, hit)
assert.deepEqual(
  a.step(21, { ...hit, ...ready }).map((e) => e.result),
  ['rejected', 'accepted'],
)
assert.throws(() => a.step(21, ready), RangeError)
assert.throws(() => a.interrupt(19), RangeError)
assert.throws(() => a.step(22, { target: 0 }), TypeError)
assert.throws(() => a.step(22, { ...ready, pressed: 1 }), TypeError)
for (const v of [Infinity, -1, 0.25, Number.MAX_SAFE_INTEGER + 1])
  assert.throws(() => new Interaction(v), RangeError)
console.log(
  'Single-action model matched',
  matched,
  'decisions with the recorded first eligibility ticks',
)
