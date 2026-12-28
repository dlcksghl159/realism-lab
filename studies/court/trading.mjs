/** Independent queue deadlines against the sparring game, including real contact. */
import assert from 'node:assert/strict'
import { Bout, cue, guardActive } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'
import { actions } from '../../web/court/motion.js'

function game(record, options) {
  const g = new Bout(options)
  for (let k = 1; k <= 952 && g.status === 'fight'; k++) {
    g.step(record(g, k))
    if (g.enemy.hit && (g.player.action === 'hurt' || g.player.action === 'bow'))
      assert(!cue(g).endsWith('Now'))
  }
  return g
}
const show = game(demonstrate)
const idle = game(() => ({}))
assert.equal(show.status, 'won')
assert.equal(idle.status, 'lost')
assert.deepEqual([show.touches, show.errors, show.replies], [3, 0, 2])
assert.deepEqual([idle.touches, idle.errors, idle.replies], [0, 3, 0])
for (const g of [show, idle]) {
  assert.equal(g.unsure, 0)
  const events = g.events.filter((e) => ['hit', 'score'].includes(e.key))
  assert.equal(new Set(events.map((e) => e.number)).size, 3)
  for (let i = 0; i < 300; i++) g.step({ edges: ['slash'] })
  assert.equal(g.reply.pending, null)
  assert.equal(g.touches + g.errors, 3)
  assert.equal(cue(g), 'result')
}
const press = (g, cmd) => g.step({ edges: [cmd] })
function ready(options) {
  const g = new Bout(options)
  while (g.clock.wall < 175) g.step(demonstrate(g))
  assert(guardActive(g.player))
  return g
}
const data = []
for (const policy of ['wall', 'action', 'discard', 'bounded']) {
  for (const recovery of [9, 10]) {
    const row = {
      policy,
      recovery,
      replies: 0,
      prior: 0,
      first: Infinity,
      last: -Infinity,
      longest: 0,
      ordinary: 0,
      dropped: 0,
      damaging: 0,
    }
    const hit = show.events.find((e) => e.key === 'parry').wall
    for (let delta = -6; delta <= 35; delta++) {
      const g = ready({ recovery, policy })
      for (let i = g.clock.wall + 1; i <= hit + 103; i++) {
        if (i === hit + delta) press(g, 'slash')
        else g.step()
      }
      assert.equal(g.events.find((e) => e.key === 'parry')?.wall, hit)
      const fired = g.events.filter((e) => e.key === 'command' && e.cmd !== 'ward')
      assert(fired.length <= 1)
      // Presses assigned at contact are processed before the contact is resolved.
      const run = Math.max(6 + recovery, delta)
      const gameAge = run - 6 - (delta <= 0 ? delta : Math.max(delta - 6, 0))
      const wallAge = run - delta
      const live = policy === 'wall' ? wallAge <= 10 : gameAge <= 10
      const drop = policy === 'discard' && delta >= 1 && delta < 6
      const accepted = live && !drop && (policy !== 'bounded' || wallAge <= 14)
      const command = fired[0]
      assert.equal(!!command, accepted)
      assert.equal(g.inputs.at(-1).kept, !drop)
      row.dropped += Number(drop)
      if (accepted) {
        assert.equal(command.wall, hit + run)
        assert.equal(command.actionAge, gameAge)
        assert.equal(command.wait, wallAge)
        assert.equal(command.cmd, run - 6 < 22 ? 'counter' : 'slash')
        if (command.cmd === 'counter') {
          row.replies++
          row.prior += Number(delta <= 0)
          row.damaging += g.touches
          row.first = Math.min(row.first, delta)
          row.last = Math.max(row.last, delta)
          row.longest = Math.max(row.longest, wallAge)
        } else row.ordinary++
      }
      assert.equal(g.unsure, 0)
    }
    data.push(row)
  }
}
const selected = data.find((r) => r.policy === 'bounded' && r.recovery === 9)
assert.deepEqual(
  [selected.first, selected.last, selected.prior, selected.longest, selected.damaging],
  [1, 27, 0, 14, 27],
)
// Interruptions and conflicting commands. An old input must never leak out.
for (const delay of [1, 4, 6, 7, 14]) {
  const g = ready()
  while (!g.replies) g.step()
  for (let k = 1; k < delay; k++) g.step()
  press(g, 'slash')
  assert(g.reply.pending)
  g.interrupt()
  for (let j = 0; j < 55; j++) g.step()
  assert(!g.touches)
  assert.equal(g.events.filter((e) => e.key === 'command').length, 1)
}
const conflict = ready()
while (!conflict.replies) conflict.step()
conflict.step({ edges: ['slash', 'slip'] })
for (let j = 0; j < 65; j++) conflict.step()
assert.deepEqual(
  conflict.events.filter((e) => e.key === 'command').map((e) => e.cmd),
  ['ward', 'slip'],
)
assert.equal(conflict.touches, 0)
assert.equal(actions.ward.start, 6)
console.table(data)
console.log('Scripted duel', show.touch.wall, 'ticks, passive loss', idle.touch.wall)
