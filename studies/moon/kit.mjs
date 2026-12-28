/** Author four actions with the checked controller. Existing bind mesh stays unchanged. */
import { fileURLToPath } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
import { controller } from '../../web/moon/walker.js'
import { Clockwork, snapshot } from '../../web/moon/clockwork.js'
import { starting } from './fore.mjs'
import { keyframes } from './tracks.mjs'
import { rigidErrors, retainKeys } from '../../skills/realism-lab/scripts/keys.mjs'
import { points, names } from './strip.mjs'
import { legs } from './tripod.mjs'

export const kitLevels = ['Field', 'Table', 'Macro']
export const actions = ['Across', 'Walk', 'Creep', 'Wake']
export const speed = (k) => (k === 'Walk' ? 12 : k === 'Creep' ? 6 : 0)

export function action(name) {
  const s = speed(name)
  const root = { x: 0, z: 0, yaw: 0, v: [0, -s] }
  const { rig, advance } = controller(legs, root, [])
  if (s) {
    for (let i = 0; i < 72; i++) advance([0, -s])
    const first = root.z
    return Array.from({ length: 49 }, (_, i) => {
      if (i) advance([0, -s])
      const p = snapshot(root, rig.feet)
      p.z -= first
      for (const foot of p.feet) for (const k of ['hip', 'knee', 'foot', 'goal']) foot[k][2] -= first
      return p
    })
  }
  if (name === 'Across') {
    const { commands } = starting(0, 20, 0.2)
    const states = [snapshot(root, rig.feet)]
    for (const v of commands) {
      advance(v)
      states.push(snapshot(root, rig.feet))
    }
    return states
  }
  if (name !== 'Wake') throw Error(name)
  return Array.from({ length: 361 }, (_, i) => {
    const time = i / 120
    return {
      ...snapshot(root, rig.feet),
      animation: {
        open: Math.min(time, 3 - time, 1),
        time,
        wind: 4 * time,
        feel: Math.sin((time * Math.PI) / 3) ** 2,
      },
    }
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pivots } = JSON.parse(readFileSync(0))
  const rig = new Clockwork(pivots, legs)
  const out = {}
  for (const k of actions) {
    const states = action(k)
    const { parents, clip } = keyframes(rig, states, 'Chain', 120, k)
    const { seconds, tracks } = clip
    if (speed(k)) {
      // Keep only the animated local pieces for an in-place cycle.
      const moving = new Set(legs.flatMap((leg) => names(leg.name)))
      clip.tracks = tracks.filter((t) => moving.has(t.name))
    }
    const grid = {}
    if (k !== 'Wake')
      for (const leg of legs) {
        const parts = names(leg.name).map((n) => tracks.find((t) => t.name === n))
        const q = seconds.map((t, i) => parts.map((p) => p.rotation[i]))
        const errors = rigidErrors(points(leg, pivots), seconds, q)
        grid[leg.name] = retainKeys(q.length, q.length, errors.markers, [], 0.0075)
      }
    out[k] = { clip, parents, grid }
  }
  writeFileSync(process.argv[2], JSON.stringify(out))
}
