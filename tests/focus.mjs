import assert from 'node:assert/strict'
import { focusMap, MenuStick } from '../skills/realism-lab/scripts/focus.mjs'

const tile = (id, x, y, links) => ({ id, x, y, width: 42, height: 44, links })
const sample = [tile('a', 0, 0), tile('b', 54, 1), tile('c', 0, 60), tile('d', 54, 60)]
let scope = focusMap(sample)
assert.equal(scope.move('a', 'down'), 'c')
assert.equal(scope.move('d', 'up'), 'b')
assert.equal(scope.move('b', 'left'), 'a')
assert.equal(scope.move('d', 'right'), 'd')
assert.equal(scope.move('a', 'previous'), 'd')
assert.equal(scope.move('d', 'next'), 'a')
assert.deepEqual(scope.audit('a'), { unreachable: [], noReturn: [] })
scope = focusMap([
  tile('a', -20, -10, { down: null, right: 'b' }),
  tile('b', 15, 72, { up: null, left: null }),
])
assert.equal(scope.move('a', 'down'), 'a')
assert.equal(scope.move('a', 'right'), 'b')
assert.deepEqual(scope.audit('a'), { unreachable: [], noReturn: ['b'] })
assert.deepEqual(scope.audit('b'), { unreachable: ['a'], noReturn: [] })
assert.deepEqual(scope.audit('b', ['next']), { unreachable: [], noReturn: [] })
for (const invalid of [
  [],
  [sample[0], sample[0]],
  [tile('x', NaN, 3)],
  [tile('x', 0, 0, { left: 'missing' })],
  [{ ...sample[1], width: 0 }],
]) {
  assert.throws(() => focusMap(invalid), RangeError)
}
assert.throws(() => scope.move('a', '__proto__'), RangeError)
assert.throws(() => scope.audit('absent'), RangeError)
const s = new MenuStick()
assert.equal(s.step(1, 0, 1), null)
s.step(0, 0, 2)
assert.equal(s.step(0.5, 0, 3), null)
assert.equal(s.step(0.71, 0, 4), 'right')
assert.equal(s.step(0.52, 0, 393), null)
assert.equal(s.step(0.52, 0, 394), 'right')
assert.equal(s.step(0.71, 0.75, 395), null)
assert.equal(s.step(0.13, 0.8, 396), 'down')
assert.equal(s.step(0, 1, 9706), 'down')
assert.equal(s.step(0, 1, 9707), null)
s.reset()
assert.equal(s.step(0, -1, 9800), null)
assert.equal(s.step(0, 0.1, 9801), null)
assert.equal(s.step(-1, 0, 9802), 'left')
assert.throws(() => s.step(0, NaN, 2))
assert.throws(() => new MenuStick({ interval: 0 }))
console.log('Focus, explicit neighbors, held controls and recovery paths passed')

const main = { id: 'start', x: 10, y: 0, width: 160, height: 46 }
const fork = [main, tile('help', 30, 60), tile('watch', 96, 60)]
const paired = focusMap(fork)
const up = paired.walk('help', 'up')
assert.equal(up.to, 'start')
assert.equal(paired.move('start', 'down'), 'watch')
assert.equal(paired.walk('start', 'down', up).to, 'help')
assert.equal(paired.walk('watch', 'left', up).to, 'help')
assert.equal(paired.walk('start', 'down', { ...up, from: 'removed' }).to, 'watch')
for (const forced of [null, 'watch']) {
  const change = focusMap([{ ...main, links: { down: forced } }, ...fork.slice(1)])
  assert.equal(change.walk('start', 'down', up).to, forced ?? 'start')
}
