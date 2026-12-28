import { Walk as Rehearsal } from './initial.mjs'
import { Bout } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'

export function runRoute(key, options = {}, choose) {
  const bout = new Bout({
    Legs: Rehearsal,
    landing: 'end',
    practice: key !== 'win' && key !== 'loss',
    ...options,
  })
  const poses = []
  const inputs = []
  const events = []
  const length = key === 'win' || key === 'loss' ? 1000 : 1440
  function state() {
    poses.push({
      frames: bout.frames(),
      actions: [bout.player, bout.enemy].map((a) => [a.action, a.age]),
      live: bout.status === 'fight',
      hold: bout.clock.remaining,
      stance: [bout.player, bout.enemy].map((a) => a.walk.step?.i ?? -1),
      air: bout.frames().map((f) => f.moving),
    })
  }
  state()
  for (let i = 0; i < length; i++) {
    const input = choose
      ? choose(i)
      : key === 'win'
        ? demonstrate(bout)
        : key === 'orbit'
          ? { side: Math.floor(i / 240) % 2 ? 1 : -1, edges: i % 144 === 73 ? ['slip'] : [] }
          : key === 'reverse'
            ? { forward: Math.floor(i / 120) % 2 ? 1 : -1, edges: i % 180 === 74 ? ['slash'] : [] }
            : {}
    inputs.push(input)
    const before = bout.ordinal
    bout.step(input)
    if (bout.ordinal > before) events.push(...bout.events.slice(before - bout.ordinal))
    state()
    if (bout.resultAge > 140) break
  }
  return { key, poses, inputs, events }
}
export const routes = (options = {}) =>
  ['win', 'loss', 'orbit', 'reverse'].map((k) => runRoute(k, options))
// Mixed play for a check outside the authored routes. This generator chooses
// inputs on its own timer, without reading the camera or the enemy.
export function mixRoute(seed, options = {}) {
  let state = seed,
    until = 0,
    axis = 0,
    length = 0,
    next = 50
  const roll = () => (state = (Math.imul(state, 22695477) + 1) >>> 0) / 4294967296
  function nextInput(i) {
    if (i >= until) {
      until = i + Math.floor(18 + roll() * 137)
      axis = roll() * 2 * Math.PI
      length = roll() < 0.2 ? 0 : Math.sqrt(roll())
    }
    const edges = []
    if (i >= next) {
      next = i + Math.floor(33 + 109 * roll())
      edges.push(['ward', 'slip', 'slash', 'slip'][Math.floor(4 * roll())])
    }
    return { edges, forward: Math.cos(axis) * length, side: Math.sin(axis) * length }
  }
  return runRoute('mix-' + seed, options, nextInput)
}
