// Record Wake's actual camera state and signed image coordinates before drawing.
// Default mode compares files. --write updates only the two captures here.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { buildDeck, rates } from '../../../web/wake/deck.mjs'
import { createTrial, length } from '../../../web/wake/motion.mjs'
import { sectionScale } from '../../../web/wake/section.mjs'
import { lens } from '../../../web/wake/space.mjs'

const write = process.argv[2] === '--write'
assert.deepEqual(process.argv.slice(2), write ? ['--write'] : [])
assert.deepEqual(rates, [12, 24, 30, 60, 120])
assert.equal(length, 8)
const width = 1030,
  height = 726
const tracks = [['hz', 'tick', 'target_m', 'curve_m', 'a_m', 'b_m']]
const screen = [
  [
    'tick_24hz',
    'height_m',
    'side_a_px',
    'side_b_px',
    'perspective_a_px',
    'perspective_b_px',
    'centered_side_a_px',
    'centered_side_b_px',
    'centered_perspective_a_px',
    'centered_perspective_b_px',
  ],
]

function offsets([a, b], centered) {
  const { px, mid } = sectionScale(width, height)
  const side = (frame) =>
    (centered ? 0 : mid - width / 2) + px * (frame.body.p[0] - frame.camera)
  const shot = (frame) => {
    const view = lens(width, height, frame.camera, centered ? { offset: 0 } : {})
    const [x, , depth] = view.project(frame.body.p)
    assert.ok(depth > 0)
    return x - width / 2
  }
  return [side(a), side(b), shot(a), shot(b)]
}

const fixed = (v) => v.toFixed(10)
for (const rate of rates) {
  const opt = { trial: 'camera', rate, s: 65, angle: 0, hz: 30, omega: 16, fixed: true }
  const run = createTrial(opt)
  const deck = buildDeck(opt, [])
  const period = 4 * rate
  const prior = []
  const sums = [0, 0]
  assert.equal(deck.rate, rate)
  assert.equal(deck.curve.length, period * 2)
  for (let tick = 0; tick < period * 2; tick++) {
    const time = tick / rate
    const a = run.sample(time, false)
    const b = run.sample(time, true)
    assert.equal(a.t, time)
    assert.equal(b.t, time)
    assert.deepEqual(a.body.p, b.body.p)
    assert.deepEqual(a.driven, b.driven)
    const { x, ref } = b.driven
    assert.equal(b.body.p[0], x)
    assert.equal(a.camera, a.driven.a)
    assert.equal(b.camera, b.driven.b)
    const errors = [Math.abs(a.camera - ref), Math.abs(b.camera - ref)]
    for (const actual of [a.errors, b.errors, deck.curve[tick]]) assert.deepEqual(actual, errors)
    for (const [j, e] of errors.entries()) sums[j] += e * e
    const positions = [x, ref, a.camera, b.camera]
    if (tick < period) {
      prior.push(positions)
      tracks.push([rate, tick, ...positions.map(fixed)])
    } else assert.deepEqual(positions, prior[tick - period])
    if (rate === 24) {
      const frames = [a, b]
      const values = [b.body.p[1], ...offsets(frames, false), ...offsets(frames, true)]
      screen.push([tick, ...values.map(fixed)])
    }
  }
  for (const [j, sum] of sums.entries()) {
    assert.ok(Math.abs(Math.sqrt(sum / (period * 2)) - deck.rms[j]) < 1e-13)
  }
}

for (const [name, rows] of [
  ['track.tsv', tracks],
  ['screen.tsv', screen],
]) {
  const file = new URL(name, import.meta.url)
  const lines = rows.map((r) => r.join('\t')).join('\n') + '\n'
  if (write) await writeFile(file, lines, 'utf8')
  const saved = (await readFile(file, 'utf8')).replaceAll('\r\n', '\n').split('\n')
  assert.equal(saved.length, rows.length + 1, name)
  for (const [i, line] of lines.split('\n').entries()) {
    assert.equal(saved[i], line, name + ' line ' + (i + 1))
  }
}
console.log('Wake camera verified,', tracks.length - 1, 'camera ticks and', screen.length - 1, 'poses')
