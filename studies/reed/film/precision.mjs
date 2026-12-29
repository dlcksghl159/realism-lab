import { kingfisher } from '../../../web/reed/actor.mjs'
import { attachments } from '../../../web/reed/beads.mjs'
import { fly, release } from '../../../skills/realism-lab/scripts/release.mjs'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const bird = kingfisher(undefined, 1, false, true)
const pins = attachments(bird)
const rows = []
const mag = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
const held = []
// Offsets in seconds relative to the two heading samples on either side
// of each key. Integer and half-tick values are deliberately included.
for (const pin of pins.filter((p, i) => i % 27 === 0)) {
  for (const key of [0.418, 0.488])
    for (const dir of [-1, 1])
      for (const micro of [-900, -130, -60, -15, -3, 0, 3, 15, 60, 130, 900]) {
        held.push({ ...pin, start: { time: key + dir * 0.001 + micro * 1e-6 } })
      }
}
const km = [1e6, 0, 0]
const f = Math.fround
const modes = {
  double: (p) => p,
  single: (p) => p.map(f),
  far: (p) => p.map((x, i) => f(x + km[i]) - km[i]),
  local: (p, base) => p.map((x, i) => f(x + km[i] - (base[i] + km[i]))),
}
const steps = [1 / 60, 1 / 240, 0.001, 0.00025, 0.0000625, 0.000015625, 0.00000390625, 0.0000009765625]
const round = (n) => +n.toPrecision(9)
function record(set, mode, step, values) {
  const a = values.slice().sort((u, v) => u - v)
  rows.push({
    set,
    mode,
    count: a.length,
    us: round(1e6 * step),
    p50: round(a[Math.floor(a.length * 0.5)]),
    p95: round(a[Math.floor(a.length * 0.95)]),
    worst: round(a.at(-1)),
  })
}
for (const [group, batch] of [
  ['authored', pins],
  ['keys', held],
]) {
  const ref = batch.map((pin) => {
    const t = pin.start.time
    const expected = release(pin.sample, t, { step: 2.5e-7, kick: pin.options.kick })
    const source = (t) => pin.sample(t)
    const compare = (step, mode) => {
      const fn = (t) => mode(source(t), expected.position)
      const s = release(fn, t, { step, kick: pin.options.kick })
      return mag(
        fly({ ...expected, velocity: s.velocity }, t + 0.1, pin.forces).position,
        truth.position,
      )
    }
    const truth = fly(expected, t + 0.1, pin.forces)
    return compare
  })
  const check = ref.map((sample) => sample(1e-6, modes.double))
  assert(Math.max(...check) < 0.01)
  record(group, 'check', 1e-6, check)
  for (const [mode, evaluate] of Object.entries(modes)) {
    for (const step of steps)
      record(
        group,
        mode,
        step,
        ref.map((sample) => sample(step, evaluate)),
      )
  }
}
const csv = [Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.join(',')).join('\n') + '\n'
if (process.argv.includes('--record')) writeFileSync(new URL('precision.csv', import.meta.url), csv)
console.log(
  csv
    .split('\n')
    .filter((x) => /check|,250,|15.625|0.9765625/.test(x))
    .join('\n'),
)
