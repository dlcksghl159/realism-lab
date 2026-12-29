import { kingfisher } from '../../../web/reed/actor.mjs'
import { attachments, bead } from '../../../web/reed/beads.mjs'
import { behavior, RELEASE } from '../../../web/reed/track.mjs'
import { V } from '../../../web/reed/form.mjs'
import { release, fly } from '../../../skills/realism-lab/scripts/release.mjs'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const model = kingfisher(undefined, 1, false, true)
const original = process.argv.includes('--original')
const pins = attachments(model, original ? 0.00025 : undefined)
const mag = (p, q) => Math.hypot(...p.map((x, j) => x - q[j]))
const point = (t) => {
  const { x, y, z } = behavior(RELEASE + t)
  return [x, y, z]
}
const advance = 0.1
const dt = original ? 0.000025 : 0.00000025
const rows = [],
  perPin = []
function reference(pin) {
  const at = pin.start.time
  const fetch = (time) => {
    model.step(RELEASE + time)
    const { position, normal } = pin.mesh.geometry.attributes
    return V()
      .fromBufferAttribute(position, pin.i)
      .addScaledVector(V().fromBufferAttribute(normal, pin.i).normalize(), pin.offset)
      .applyMatrix4(pin.mesh.matrixWorld)
      .toArray()
  }
  const expected = release(fetch, at, { step: dt, kick: pin.options.kick })
  const torso = release(point, at, { step: dt, kick: pin.options.kick })
  const test = fly(expected, at + advance, pin.forces)
  const error = (s) => mag(fly(s, at + advance, pin.forces).position, test.position)
  const e = pin.start
  const fixed = (flash) => {
    const p = V(),
      velocity = V()
    model.step(RELEASE + flash)
    const radius = bead(pin, flash, p, velocity)
    return [radius, ...p.toArray(), ...velocity.toArray()]
  }
  const left = fixed(at - 0.003),
    born = fixed(at),
    right = fixed(at + advance)
  assert(mag(born.slice(1, 4), expected.position) < 0.0000001)
  assert.deepEqual(left, fixed(at - 0.003))
  assert.deepEqual(right, fixed(at + advance))
  perPin.push({
    part: pin.part,
    vertex: pin.i,
    ms: at * 1000,
    initialSpeed: Math.hypot(...expected.velocity),
    anchor: mag(e.position, expected.position),
    rootSpeedError: mag(torso.velocity, expected.velocity),
    sampleSpeedError: mag(e.velocity, expected.velocity),
    rootPathError: error({ ...e, velocity: torso.velocity }),
    samplePathError: error(e),
  })
  return { pin, test, expected }
}
const probes = pins.map(reference)
const stats = (a) => {
  const b = a.slice().sort((a, b) => a - b)
  return [b[Math.floor(a.length * 0.5)], b[Math.floor(a.length * 0.95)], b.at(-1)]
}
for (const k of Object.keys(perPin[0]).slice(3))
  console.log(
    k,
    stats(perPin.map((q) => q[k]))
      .map((x) => x.toFixed(7))
      .join(' '),
  )
function step(start, h, forces) {
  const p = start.position.slice(),
    v = start.velocity.slice()
  let t = 0
  while (t < advance) {
    const n = Math.min(h, advance - t)
    for (let j = 0; j < 3; j++) {
      v[j] += n * (forces.gravity[j] + forces.drag * (forces.wind[j] - v[j]))
      p[j] += n * v[j]
    }
    t += n
  }
  return p
}
for (const speed of [1, 0.25])
  for (const hz of [120, 60, 30, 10]) {
    const h = speed / hz
    const errors = { parent: [], socket: [], backward: [], stepped: [], late: [], lateWithCarry: [] }
    for (const { pin, test, expected } of probes) {
      const { start, forces, options, sample } = pin
      const at = start.time
      const error = (s) => mag(test.position, fly(s, at + advance, forces).position)
      const root = release(point, at, { ...options, step: dt })
      errors.parent.push(error({ ...start, velocity: root.velocity }))
      errors.socket.push(error(start))
      errors.stepped.push(mag(test.position, step(expected, h, forces)))
      errors.backward.push(error(release(sample, at, { ...options, step: h, side: 'past' })))
      for (let i = 0; i < 16; i++) {
        const actual = at + (h * (i + 0.5)) / 16
        const s = release(sample, actual, { ...options, step: h, side: 'past' })
        errors.late.push(error({ ...s, velocity: expected.velocity }))
        errors.lateWithCarry.push(error(s))
      }
    }
    for (const [method, a] of Object.entries(errors)) {
      const [median, p95, max] = stats(a)
      rows.push({ speed, hz, method, count: a.length, median, p95, max })
    }
  }
function csv(name, rows) {
  const out = [
    Object.keys(rows[0]),
    ...rows.map((r) => Object.values(r).map((v) => (typeof v === 'number' ? +v.toFixed(9) : v))),
  ]
  writeFileSync(new URL(name, import.meta.url), out.map((r) => r.join(',')).join('\n') + '\n')
}
if (process.argv.includes('--record')) {
  csv(original ? 'anchors.csv' : 'anchors-final.csv', perPin)
  csv(original ? 'rates.csv' : 'rates-final.csv', rows)
}
for (const r of rows.filter((r) => r.speed === 1 && r.hz === 60))
  console.log(r.method, r.count, ...[r.median, r.p95, r.max].map((n) => n.toFixed(4)))
assert.equal(pins.length, 321)
assert(perPin.every((p) => p.anchor < 1e-7))
if (!original) assert(perPin.every((p) => p.samplePathError < 0.00001))
