// Run through check.py. The reference arrives on stdin from Python's ray intersections.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  rail, transmission, blend, decodeSRGB, encodeSRGB, projectX, makeBands
} from './bands.mjs'

const ref = JSON.parse(readFileSync(0, 'utf8'))
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-14, a + ' differs from ' + b)

assert.deepEqual(
  [rail.width, rail.height, rail.fps, rail.focalPx, rail.speed, rail.depths,
    rail.density, rail.fog, rail.levels],
  [960, 540, 60, 480, 4, [4, 8, 16], 0.08, 0.25, [0.13, 0.37]]
)
assert.ok([rail, rail.depths, rail.levels].every(Object.isFrozen))
for (const [byte, y] of ref.decoded.entries()) {
  close(decodeSRGB(byte), y)
  assert.equal(encodeSRGB(y), byte)
}
close(rail.uniform, ref.pairs.uniform[4][0])
close(transmission('depth', 0), 1)
close(transmission('depth', 12.5), 1 / Math.E)
close(blend(0.2, 0.6, 0.8), 0.44)
assert.equal(projectX(0, 8, 0), 480)
assert.equal(projectX(2, 4, 1), 240)
assert.equal(projectX(2, 4, 1, -3), 1080)

const defaults = makeBands()
assert.ok([defaults, defaults.bands, ...defaults.bands].every(Object.isFrozen))
assert.deepEqual(defaults.bands, makeBands({mode: 'depth', pitch: 'screen',
  order: [4, 8, 16], phase: 0, speed: 4}).bands)
assert.equal(defaults.sample(29, 179, 0), 112)
assert.equal(defaults.sample(30, 179, 0), 157)
assert.equal(defaults.sample(29, 180, 0), 120)
assert.equal(defaults.sample(29, 360, 0), 128)
assert.equal(defaults.sample(22, 0, 1), 157)
const reverse = makeBands({ speed: -4 })
assert.deepEqual(reverse.row(0, 1), defaults.row(0, 14))
const held = makeBands({ speed: 0 })
assert.deepEqual(held.row(1, 75), held.row(1, 0))
for (const args of [
  { mode: 'missing' }, { pitch: 'typo' }, { order: [4, 8, 4] }, { order: [4, 8] },
  { speed: Infinity }, { phase: NaN }, { phase: 1 }, { phase: -1 }, { framePhase: 1 }, { typo: 5 }
]) assert.throws(() => makeBands(args))
for (const call of [
  () => transmission('permuted', 12), () => transmission('depth', -4),
  () => encodeSRGB(2), () => decodeSRGB(256), () => decodeSRGB(1.5),
  () => blend(0, -1), () => projectX(0, 0, 0), () => defaults.sample(960, 0, 0),
  () => defaults.sample(0, 540, 0), () => defaults.sample(0, 0, 1.5),
  () => defaults.row(3, 0), () => defaults.row(0, -1), () => defaults.row(0, 0, new Uint8Array(1))
]) assert.throws(call, RangeError)

// Check every pixel in each distinct row. Sample both sides of horizontal
// seams and every column over the 61 frame sequence via the point lookup too.
const row = new Uint8ClampedArray(960)
let sequences = 0
let pixels = 0
for (const { pitch, speed, strips } of ref.runs) {
  for (const [mode, colors] of Object.entries(ref.pairs)) {
    for (const [k, [phase, framePhase]] of ref.phases.entries()) {
      for (const order of ref.orders) {
        const scene = makeBands({ mode, speed, pitch, phase, framePhase, order })
        sequences++
        for (const [i, z] of order.entries()) {
          const { period, step, offsets } = strips[z]
          const [t, lo, hi] = colors[z]
          const b = scene.bands[i]
          close(b.t, t)
          assert.deepEqual([b.z, b.y, b.height, b.periodPx, b.leftPx, b.dark, b.light],
                           [z, i * 180, 180, period, step, lo, hi])
          assert.equal(projectX(0, z, 1 / 60, speed), 480 - step)
          assert.equal(offsets[k].length, 61)
          for (const [n, start] of offsets[k].entries()) {
            assert.equal(scene.row(i, n, row), row)
            let expected = start
            for (let x = 0; x < 960; ++x) {
              if (row[x] !== (expected < period / 2 ? lo : hi)) {
                const fields = { mode, pitch, speed, phase, framePhase, order, z, n, x }
                throw new Error('Byte mismatch ' + JSON.stringify(fields))
              }
              if (++expected === period) expected = 0
            }
            pixels += row.length
            for (let x = n % 60; x < 960; x += 60) {
              assert.equal(scene.sample(x, i * 180, n), row[x])
              assert.equal(scene.sample(x, i * 180 + 179, n), row[x])
            }
          }
        }
      }
    }
  }
}
assert.equal(sequences, 1536)
assert.equal(pixels, sequences * 61 * 3 * 960)
console.log('Verified ' + sequences + ' sequences and ' + pixels + ' row bytes in bands.mjs.')
