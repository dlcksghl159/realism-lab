/** Choose an equal number of retained keys with three rules, one timeline per leg. */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { retainKeys, rigidErrors } from '../../skills/realism-lab/scripts/keys.mjs'
import { snapshot, Clockwork } from '../../web/moon/clockwork.js'
import { fixture } from './fixture.mjs'
import { keyframes } from './tracks.mjs'
import { walk } from './actor.mjs'
import { schedule } from './paths.mjs'
import { makeWalker } from '../../web/moon/drive.js'
export const variable = process.argv.includes('--limit')
export const thresholds = [30, 50, 75, 100] // micrometres
export const seeds = [0, ...Array.from({ length: variable ? 24 : 12 }, (_, i) => 961 + i)]
export const fractions = [50, 67, 80, 90]
export const rules = ['Uniform', 'Angle', 'Markers']

export function sequence(seed, legs) {
  if (!seed) return fixture(legs)
  const yaw = schedule(seed, 1, 120).yaw
  const root = { x: 0, z: 0, yaw }
  const rig = makeWalker(legs, root, { tuck: 0.14, first: seed % 2 })
  const states = [snapshot(root, rig.feet)]
  walk({ seed, hz: 120, cadence: 15, tuck: 0.14 }, [], (_, r, g) => states.push(snapshot(r, g.feet)))
  return states
}

export function points({ name, heading }, bind) {
  const delta = (k, v) => bind[k + name].map((t, i) => t - bind[v + name][i])
  const a = delta('Shin', 'Femur')
  const b = delta('Foot', 'Shin')
  return [
    { offset: [0, 0, 0], points: [a] },
    { offset: a, points: [b] },
    {
      offset: b,
      points: [
        [0, -0.118, 0],
        [-0.25 * Math.sin(heading), -0.118, -0.25 * Math.cos(heading)],
      ],
    },
  ]
}
export const names = (k) => ['Femur' + k, 'Shin' + k, 'Foot' + k]

function strip({ pivots, legs }, dir, seed) {
  const rig = new Clockwork(pivots, legs)
  const { parents, clip } = keyframes(rig, sequence(seed, legs), 'Chain', 120)
  const n = clip.seconds.length
  const byName = Object.fromEntries(clip.tracks.map((t) => [t.name, t]))
  const grids = {}
  const full = Array.from(clip.seconds.keys())
  const errors = legs.map((leg) => {
    const tracks = names(leg.name).map((k) => byName[k])
    const q = full.map((i) => tracks.map((t) => t.rotation[i]))
    return rigidErrors(points(leg, pivots), clip.seconds, q)
  })
  for (const amount of variable ? [80] : fractions) {
    const limit = 1 + Math.round((amount * (n - 1)) / 100)
    for (const rule of variable ? ['Angle'] : rules) {
      const kept = {}
      for (const [j, leg] of legs.entries()) {
        kept[leg.name] =
          rule === 'Uniform'
            ? Array.from({ length: limit }, (_, i) => Math.round((i * (n - 1)) / (limit - 1)))
            : retainKeys(n, limit, rule === 'Angle' ? errors[j].angle : errors[j].markers)
      }
      grids[rule + amount] = kept
    }
  }
  if (variable)
    for (const microns of thresholds) {
      const kept = {}
      for (const [j, leg] of legs.entries()) {
        kept[leg.name] = retainKeys(n, n, errors[j].markers, [], microns / 10000)
      }
      grids['Limit' + microns] = kept
    }
  writeFileSync(join(dir, 'Set' + seed + '.json'), JSON.stringify({ parents, clip, grids }))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const binding = JSON.parse(readFileSync(0))
  for (const seed of seeds) {
    strip(binding, process.argv[2], seed)
    console.log('Retained', seed)
  }
}
