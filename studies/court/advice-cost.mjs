/** Local CPU cost of a prompt check on a moving, idle player. No rendering. */
import assert from 'node:assert/strict'
import { Bout } from '../../web/court/bout.js'
import { decision, room, directed } from '../../web/court/coach.js'

const inputs = []
for (let i = 0; i < 40; i++) {
  const g = new Bout({ target: 'rim', resist: 'firm', pattern: ['high'] })
  const phi = i * 2.39
  const axes = { side: i % 5 ? 0.83 * Math.cos(phi) : 0, forward: i % 5 ? 0.83 * Math.sin(phi) : 0 }
  while (g.clock.wall < 212) {
    g.step(g.clock.wall >= 96 + ((i * 5) % 91) ? axes : {})
    if (g.enemy.action === 'high' && g.enemy.age >= 56 && g.enemy.age <= 115) {
      inputs.push({
        g: { ...g, player: { ...g.player }, enemy: { ...g.enemy }, clock: { ...g.clock } },
        axes,
      })
    }
  }
}
assert.equal(inputs.length, 2400)
const states = inputs.map(({ g, axes }) => [g, decision(g, axes)])
const samples = { direction: [], room: [] }
const methods = { direction: (_, p) => directed(p), room }
function run(f) {
  let hits = 0
  for (const [g, p] of states) if (f(g, p)) hits++
  return hits
}
const before = JSON.stringify(states.filter((_, i) => i % 37 === 0))
for (let i = 0; i < 17; i++) {
  for (const key of i % 2 ? ['direction', 'room'] : ['room', 'direction']) {
    const t = performance.now()
    const count = run(methods[key])
    const avg = ((performance.now() - t) * 1e3) / states.length
    if (i >= 5) samples[key].push(avg)
    if (i === 0) console.log(key, count, 'advised')
  }
}
assert.equal(JSON.stringify(states.filter((_, i) => i % 37 === 0)), before)
for (const [key, arr] of Object.entries(samples)) {
  const a = arr.sort((a, b) => a - b)
  console.log(
    key,
    states.length,
    a.length,
    'median us/sample',
    ((a[5] + a[6]) / 2).toFixed(3),
    'range',
    a[0].toFixed(3),
    a.at(-1).toFixed(3),
  )
}
