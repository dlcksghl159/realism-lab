/** The portable scanner never advances more targets than were actually shown. */
import assert from 'node:assert/strict'
import { scanner } from '../skills/realism-lab/scripts/scan.mjs'
for (const period of [0, NaN, -3, Infinity, '3']) assert.throws(() => scanner({ period }))
assert.throws(() => scanner({ grace: -1 }))
const clock = scanner({ period: 2 })
for (const list of [null, [''], ['a', 'a'], [0]]) assert.throws(() => clock.frame('a', list))
for (const dt of [NaN, -0.01, Infinity]) assert.throws(() => clock.frame('a', [], dt))
const names = ['resume', 'book', 'repeat']
const run = (time = 0) => clock.frame('table', names, time)
assert.equal(run(500).ready, false)
assert.equal(clock.down('keyboard'), null)
assert.equal(run(500).held, true)
clock.up('keyboard')
assert.equal(run().ready, false)
assert.equal(run(0.35).ready, true)
assert.equal(clock.down('keyboard'), 'resume')
assert.equal(clock.down('pad'), null)
assert.equal(clock.down('keyboard'), null)
clock.up('keyboard')
assert.equal(run(500).held, true)
clock.up('pad')
assert.equal(run().target, 'resume')
assert.equal(run(500).target, 'book')
assert.equal(run(500).target, 'repeat')
assert.equal(run(500).target, 'resume')
assert.deepEqual(clock.frame('replace', ['back', 'confirm'], 500), {
  target: 'back',
  ready: false,
  held: false,
})
assert.equal(clock.down('pad'), null)
clock.suspend()
assert.equal(clock.frame('table', names, 0, 'repeat').target, 'repeat')
assert.equal(clock.frame('table', [], 3).target, null)
assert.equal(clock.frame('table', names, 0, 'gone').target, 'resume')
names.shift()
assert.equal(run(30).target, 'book')
assert.equal(run(0).ready, false)
let count = 0
for (const hz of [15, 23, 30, 48, 60, 90, 120, 144, 165, 240]) {
  for (const period of [1, 1.75, 2.5, 4]) {
    const c = scanner({ period, grace: 0 })
    const keys = ['hint', 'book', 'undo', 'pause', 'close']
    let j = 0,
      elapsed = 0
    for (let frame = 0; frame < hz * 120; frame++) {
      const dt = frame === 0 ? 0 : 1 / hz
      elapsed += dt
      if (elapsed + 1e-10 >= period) {
        j = (j + 1) % keys.length
        elapsed = 0
      }
      const state = c.frame('x', keys, dt)
      assert.equal(state.target, keys[j])
      assert.equal(state.ready, true)
      count++
    }
  }
}
console.log(
  count,
  'single-switch samples at ten refresh rates, plus hold, replacement, interruption and stall cases.',
)
