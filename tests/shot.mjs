/** Physical bookkeeping and reset behavior. No network, engine or GPU needed. */
import { strict as assert } from 'node:assert'
import {
  Shot,
  Meter,
  cutoff,
  emitted,
  flux,
  speed,
  gravity,
  rise,
  volume,
  fall,
  flight,
  drop,
  transit,
  wait,
  maximum,
  recipes,
  shotState,
  flowAt,
} from '../web/bar/shot.js'

function near(a, b, tol = 1e-7) {
  assert(Math.abs(a - b) < tol, 'Expected ' + a + ' and ' + b + ' within ' + tol)
}
for (let i = 0; i <= 500; i++) {
  const dist = (i * drop) / 500
  near(fall(flight(dist)), dist)
  const t = i / 40 + 0.01
  near((emitted(t + 1e-6) - emitted(t - 1e-6)) / 2e-6, flux(t), 0.00001)
  const hit = flowAt(dist, t)
  near(Math.PI * hit.r ** 2 * (speed + gravity * hit.age), flux(t - hit.age))
  near(volume(rise((i * maximum) / 500)), (i * maximum) / 500)
}
near(emitted(cutoff - wait), maximum)
assert.equal(shotState(wait - 0.01).jet, false)
assert(shotState(wait + 0.01).jet)
assert.equal(shotState(wait + transit - 0.001).amount, 0)
assert(shotState(wait + transit + 0.001).amount > 0)
let reports = 0
for (const end of [0.2, 0.64, 0.641, 0.706, 2, 8.04, 10.51, 12.98, cutoff - 0.001, cutoff + 0.1, 35]) {
  let amount = 0
  for (let i = 0; i <= 3300; i++) {
    const s = shotState(i / 200, end)
    assert(s.sent >= s.amount - 0.000001 && s.amount >= amount - 0.000001 && s.sent <= maximum + 0.00001)
    assert(s.h >= 0 && s.level > 0)
    if (s.touching && s.amount > 0 && s.amount < s.sent) {
      near(s.delivered + flight(s.level), s.t, 0.0000001)
    }
    if (s.phase === 'done') {
      near(s.sent, s.amount)
      assert(!s.jet)
      near(s.bar, 0)
    }
    amount = s.amount
    reports++
  }
  near(amount, emitted(Math.max(0, Math.min(end, cutoff) - wait)))
}
const game = new Shot()
game.update(20)
assert.equal(game.state.phase, 'ready')
assert.throws(() => game.update(-1))
assert.throws(() => game.update(Infinity))
game.action()
game.update(0.16)
game.action()
game.action()
assert.equal(game.state.phase, 'settling')
game.update(1)
assert.equal(game.state.phase, 'done')
assert.equal(game.pass, false)
game.action()
assert.equal(game.state.amount, 0)
for (const [i, stop] of [8.04, 10.51, 12.98].entries()) {
  assert.equal(game.recipe, i)
  assert.equal(game.goal, recipes[i])
  game.action()
  game.update(stop)
  game.action()
  const suspended = game.state.sent - game.state.amount
  assert(suspended > 0)
  game.update(1.1)
  assert(game.pass)
  near(game.state.sent, game.state.amount)
  game.action()
  assert.equal(game.state.phase, 'ready')
}
assert.equal(game.recipe, 0)
game.action()
game.update(40)
assert.equal(game.state.auto, true)
assert(!game.pass)
for (const hz of [24, 30, 60, 90, 120, 144]) {
  const m = new Meter()
  m.press(100, 104)
  for (let t = 105; t < 8400; t += 1000 / hz) m.frame(t)
  m.press(8140, 8400)
  m.frame(9700)
  assert(m.shot.pass)
  near(m.shot.state.amount, 11993.14894817619)
}
console.log(
  'Flow and volume,',
  reports,
  'sampled states, all three orders, early stop, timeout, replay and retry passed',
)
