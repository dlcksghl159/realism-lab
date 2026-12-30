/** A world-space port and a check on observable groups. No browser or packages required. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { firstTurn, turnRange } from '../../skills/realism-lab/scripts/bearing.mjs'

import { turnRange as square } from './square.mjs'
const rad = (n) => (n * Math.PI) / 180
const from = (n) => [Math.sin(rad(n)), Math.cos(rad(n))]
const steps = (eye, ray, r) => eye.map((v, i) => v + ray[i] * r)
function rows(file) {
  const lines = readFileSync(new URL(file, import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
  const keys = lines.shift().split('\t')
  return lines.map((line) => Object.fromEntries(line.split('\t').map((v, i) => [keys[i], v])))
}

const pivot = [0, 0]
const bearings = []
for (const [x, z] of [
  [3, 4],
  [4, 3],
])
  for (const i of [-1, 1]) for (const j of [-1, 1]) bearings.push([(i * x) / 5, (j * z) / 5])
bearings.push([-1, 0], [1, 0], [0, -1], [0, 1])
let n = 0
for (const r of rows('turns.tsv')) {
  const eye = r.rig === 'right' ? [3, 0] : [0, 0]
  const b = bearings[r.ray]
  const ray = r.rig === 'swivel' ? [b[1], -b[0]] : b
  const target = steps(eye, ray, Number(r.metres))
  const steering = r.task === 'wheel'
  const heading = !steering && r.rig === 'swivel' ? Math.PI / 2 : 0
  const result = firstTurn({ target, pivot: steering ? pivot : eye, heading })
  assert.equal(result.command, r.pivot)
  const range = turnRange({ eye, ray, distances: [2, 8], pivot: steering ? pivot : eye, heading })
  assert(range.commands.includes(r.pivot))
  n++
}
assert.equal(n, 144)
const second = rows('second.tsv')
const eye = [-3, -4]
let both = 0,
  flags = 0,
  forced = 0,
  turnChanges = 0
for (let angle = -180; angle < 180; angle++) {
  const ray = from(angle + 37)
  const contacts = []
  const span = turnRange({ eye, ray, pivot, distances: [1, 16] })
  for (const distance of [1, 2, 4, 8, 16]) {
    const target = steps(eye, ray, distance)
    const intent = firstTurn({ pivot, target })
    assert(span.commands.includes(intent.command))
    const after = [-4, 4].map(
      (v) => firstTurn({ pivot, target, velocity: [v, 0], after: 0.25 }).command,
    )
    if (after[0] !== after[1]) turnChanges++
    contacts.push({ distance, command: intent.command })
  }
  for (const far of [false, true]) {
    const set = contacts.filter((v) => v.distance >= 5 === far)
    const decisions = set.map((v) => v.command)
    if (new Set(decisions).size > 1) {
      both++
      flags += set.length
      forced += set.length - Math.max(...decisions.map((d) => decisions.filter((a) => a === d).length))
    }
  }
}
const split = rows('pairs.tsv').find((v) => v.view === 'all' && v.info === 'bin')
assert.deepEqual(
  [both, flags, forced, turnChanges],
  [+split.mixed_groups, +split.flag_cases, +split.min_mistakes, +second[0].split_delays],
)
const ties = { mast: [0.6, 0.8], aft: [0.6, -0.8], abeam: [1, 0], ahead: [0.28, 0.96] }
for (const r of rows('exact.tsv')) {
  const ray = ties[r.case]
  const t = 3 / ray[0]
  const v = firstTurn({ pivot, target: steps(eye, ray, t + Number(r.delta_m)) })
  assert.equal(v.command, r.command)
  const range = turnRange({ pivot, eye, ray, distances: [t - 0.25, t + 0.25] })
  assert(range.commands.includes(r.command))
  if (!Number(r.delta_m)) assert.equal(range.commands.length, 3)
}
// The superseded component tolerance admits two tiny, extra categories.
const mast = { eye, pivot, ray: [3, 4], distances: [4.75, 5.25] }
for (const unit of [1e-10, 0.01, 0.03]) {
  assert.deepEqual(square({ ...mast, slack: unit }).commands, ['L', 'either', 'here', 'ahead', 'R'])
  assert.deepEqual(turnRange({ ...mast, radius: unit }).commands, ['L', 'here', 'R'])
}
// A straight ray can be tangent to the disk at a single distance.
assert.deepEqual(
  turnRange({ eye: [-1, 2], ray: [1, 0], pivot, radius: 2, distances: [0, 2] }).commands,
  ['L', 'here', 'R'],
)
const opts = { pivot, eye: [3, 0], ray: [-3, 4], distances: [2, 8] }
assert.deepEqual(turnRange(opts).commands, ['R', 'ahead', 'L'])
for (const broken of [
  { eye: null },
  { ray: [0, 0] },
  { ray: [1, NaN] },
  { distances: [1, -1] },
  { heading: Infinity },
  { radius: -1 },
  { align: NaN },
  { align: -1 },
  { align: Math.PI / 2 },
]) {
  assert.throws(() => turnRange({ ...opts, ...broken }))
}
assert.throws(() => firstTurn({ pivot, target: [3, 1], after: -1 }))
console.log(
  'Two axes and three mounts, 1,800 positions, 3,600 delayed commands and twelve boundary checks passed.',
)
