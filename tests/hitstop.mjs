import assert from 'node:assert/strict'
import { FightClock, Reply } from '../skills/realism-lab/scripts/hitstop.mjs'

function exchange(policy, at, cut, replace) {
  const time = new FightClock(),
    reply = new Reply(10, policy, 4)
  time.hold(6)
  time.hold(3)
  const log = []
  while (time.wall < 35) {
    const moving = time.advance()
    if (time.wall === at) reply.put(time, 'strike')
    if (time.wall === replace) reply.put(time, 'step')
    if (time.wall === cut) reply.clear()
    const live = moving && time.action >= 10 && time.action < 22
    const event = reply.take(time, live)
    if (event) log.push([time.wall, event.value])
    assert.equal(reply.take(time, live), null)
  }
  return log
}

const strike = [[16, 'strike']]
assert.deepEqual(exchange('wall', 5), [])
assert.deepEqual(exchange('wall', 6), strike)
assert.deepEqual(exchange('action', 1), strike)
assert.deepEqual(exchange('bounded', 1), [])
assert.deepEqual(exchange('bounded', 2), strike)
assert.deepEqual(exchange('bounded', 16), strike)
assert.deepEqual(exchange('bounded', 27), [[27, 'strike']])
assert.deepEqual(exchange('bounded', 28), [])
assert.deepEqual(exchange('discard', 5), [])
assert.deepEqual(exchange('discard', 6), strike)
assert.deepEqual(exchange('bounded', 2, null, 3), [[16, 'step']])
for (let i = 2; i <= 16; i++) assert.deepEqual(exchange('bounded', 2, i), [])
for (let i = 3; i <= 16; i++) assert.deepEqual(exchange('bounded', 2, i, 3), [])
const c = new FightClock(3)
const q = new Reply(1, 'action')
q.put(c, false)
assert.throws(() => q.take(new FightClock(0), true), RangeError)
q.clear()
assert.equal(q.take(new FightClock(0), true), null)
c.hold(3)
c.advance()
c.hold(4)
for (let n = 0; n < 4; n++) {
  assert.equal(c.advance(), false)
  assert.equal(c.action, 3)
}
assert.equal(c.advance(), true)
assert.equal(c.action, 4)
assert.throws(() => new FightClock(0.5), RangeError)
assert.throws(() => new Reply(-1), RangeError)
assert.throws(() => new Reply(2, 'forever'), RangeError)
assert.throws(() => new Reply(1, 'bounded', -1), RangeError)
assert.throws(() => c.hold(Infinity), RangeError)
console.log('Hitstop edges, replacement, overlap, expiry, interruptions and reset passed')
