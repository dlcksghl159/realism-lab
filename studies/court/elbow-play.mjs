/** Same commands across a moving piece of damage geometry. */
import { Bout } from '../../web/court/bout.js'
import { actions } from '../../web/court/motion.js'
import { demonstrate } from '../../web/court/demo.js'
import { windowTest } from './live-armour.mjs'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
const setup = { target: 'rim', resist: 'firm', grasp: true }
const release = process.argv.includes('--release')
const inset = process.argv.includes('--inset')
const lip = process.argv.includes('--lip')
const shape = (bend) =>
  inset && bend ? 'inset' : lip && bend ? 'lip' : release && bend ? 'lift' : 'rim'
const choices = 'ward right left still away toward farRight farLeft nearRight nearLeft'.split(' ')
export function play(id, bend, each, target = setup.target) {
  const losing = id < 0
  const g = new Bout({
    ...setup,
    target,
    bend,
    practice: !losing,
    pattern: losing ? undefined : id % 3 === 0 ? ['high'] : id % 3 === 1 ? ['cross'] : undefined,
  })
  const events = []
  let state = Math.imul(id + 7, 33914299) >>> 0
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  let next = 60 + ((id * 3) % 72)
  let side = 0,
    forward = 0
  const end = losing ? 970 : 1100
  const add = () => {
    if (g.touch?.wall === g.clock.wall)
      events.push({
        key: g.touch.key,
        wall: g.touch.wall,
        phase: g.touch.phase,
        part: g.touch.part,
        at: g.touch.at,
      })
    each?.(g)
  }
  add()
  for (let i = 0; i < end; i++) {
    const edges = []
    if (!losing) {
      if (i % (59 + ((id * 7) % 89)) === 0) {
        const a = rand() * Math.PI * 2
        side = Math.cos(a)
        forward = rand() < 0.63 ? Math.abs(Math.sin(a)) : Math.sin(a)
      }
      if (i === next) {
        const p = rand()
        edges.push(p < 0.42 ? 'slash' : p < 0.67 ? 'ward' : 'slip')
        next += 15 + Math.floor(rand() * 75)
      }
      if (i % 211 === (id * 19) % 211) g.interrupt()
    }
    g.step({ side, forward, edges })
    add()
    if (g.resultAge > 95) break
  }
  assert.equal(g.unsure, 0)
  return events
}
function answer(wait, bend) {
  const g = new Bout({ ...setup, bend, target: shape(bend) })
  while (!g.touch && g.clock.wall < 224) g.step(demonstrate(g))
  assert.equal(g.touch.key, 'parry')
  const start = g.touch.wall
  while (g.clock.wall < start + 132)
    g.step({ edges: g.clock.wall + 1 === start + wait ? ['slash'] : [] })
  const command = g.events.find((e) => e.key === 'command' && e.cmd !== 'ward')
  const hit = g.events.find((e) => e.key === 'score')
  assert.equal(g.unsure, 0)
  return [command?.cmd || '-', command?.wall ?? -1, hit?.wall ?? -1]
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = { first: [], counter: [], practice: [] }
  const both = (fn) => [false, true].map(fn)
  for (const move of ['cross', 'high']) {
    const action = actions[move]
    for (const choice of choices) {
      for (let at = action.signal - 32; at <= action.end + 1; at++) {
        const pair = both((bend) => {
          const {
            decision,
            at: tick,
            issued,
            fired,
          } = windowTest({ opts: { ...setup, bend, target: shape(bend) }, move, choice, at })
          return [decision, tick, issued, fired]
        })
        data.first.push([move, choice, at, ...pair])
      }
    }
    console.log(move, data.first.length)
  }
  for (let wait = -6; wait <= 42; wait++) data.counter.push([wait, ...both((b) => answer(wait, b))])
  for (let id = -1; id < 48; id++)
    data.practice.push([id, ...both((b) => play(id, b, undefined, shape(b)))])
  for (const [name, list] of Object.entries(data)) {
    const changes = list.filter((r) => JSON.stringify(r.at(-2)) !== JSON.stringify(r.at(-1)))
    console.log(name, list.length, changes.length)
  }
  if (process.argv.includes('--write'))
    await writeFile(
      new URL(
        inset
          ? 'inset-release.json'
          : lip
            ? 'lip-release.json'
            : release
              ? 'elbow-release.json'
              : 'elbow-play.json',
        import.meta.url,
      ),
      JSON.stringify(data) + '\n',
    )
}
