/** Analytic environments, an independent angular integral and exact storage cases. */
import assert from 'node:assert/strict'
import {
  direction,
  coordinates,
  panorama,
  rgb9e5,
  linearRGB,
} from '../skills/realism-lab/scripts/radiance.mjs'

let seed = 993171
const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const difference = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])))
const check = (a, b, tol = 2e-12) => assert.ok(difference(a, b) < tol, JSON.stringify([a, b]))
for (const [u, v, x, y, z] of [
  [0, 0.5, 0, 0, 1],
  [0.25, 0.5, -1, 0, 0],
  [0.5, 0.5, 0, 0, -1],
  [0.75, 0.5, 1, 0, 0],
  [0, 1, 0, 1, 0],
  [0, 0, 0, -1, 0],
])
  check(direction(u, v), [x, y, z])
for (let i = 0; i < 5000; i++) {
  const a = direction(next() * 9 - 4, next())
  check(direction(...coordinates(a)), a, 1e-9)
}
assert.equal(rgb9e5([0, 0, 0]), 0)
assert.equal(rgb9e5([1, 0.5, 0.25]), (16 * 2 ** 27 + 64 * 2 ** 18 + 128 * 2 ** 9 + 256) >>> 0)
assert.equal(rgb9e5([1e6, 65408, 65409]), 4294967295)
assert.equal(rgb9e5([2 ** -24, 0, 0]), 1)
check(linearRGB(rgb9e5([1 - 1 / 2048, 0, 0])), [1, 0, 0])
for (let i = 0; i < 65536; i++) {
  const e = next() * 41 - 25
  const a = [next(), next(), next()].map((k) => Math.min(65408, k * 2 ** e))
  const word = rgb9e5(a)
  const b = linearRGB(word)
  const quantum = 2 ** ((word >>> 27) - 24)
  assert.ok(difference(a, b) <= quantum * 0.5)
  assert.equal(rgb9e5(b), word)
}
const solid = panorama(
  Float32Array.from({ length: 36 * 18 * 3 }, (_, i) => [1, 16, 0.125][i % 3]),
  36,
  18,
)
assert.equal(solid.levels, 2)
for (let i = 0; i < 120; i++) {
  const f = solid.kernel(i / 120, { samples: i + 1 })
  for (const n of [direction(next(), next()), [0, 1, 0], [0, -1, 0], [0, 0, 1]])
    check(f(n), [1, 16, 0.125])
}
// Cosine t between incoming light and N is integrated directly, with rings
// equally spaced in t. Constant factors cancel. No half vectors or sample PDF.
function first(roughness) {
  let weight = 0,
    value = 0
  const n = 100000
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n
    const w = t / (1 + (roughness ** 4 - 1) * 0.5 * (1 + t)) ** 2
    value += w * t
    weight += w
  }
  return value / weight
}
const w = 256,
  h = w / 2
const light = new Float64Array(w * h * 3)
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const lon = ((x + 0.5) / w - 0.5) * Math.PI * 2,
      lat = ((y + 0.5) / h - 0.5) * Math.PI
    const a = Math.cos(lat)
    const n = [a * Math.sin(lon), Math.sin(lat), -a * Math.cos(lon)]
    light.set(
      n.map((u) => 1 + u),
      (y * w + x) * 3,
    )
  }
const env = panorama(light, w, h)
light.fill(0)
let worst = 0,
  count = 0
for (const r of [0.14, 0.28, 0.45, 0.66, 0.84, 1]) {
  const f = env.kernel(r, { samples: 4096, footprint: false })
  const gain = first(r)
  for (let i = 0; i <= 24; i++) {
    const n = i === 0 ? [0, 1, 0] : i === 1 ? [0, -1, 0] : direction(next(), next())
    const ref = n.map((x) => 1 + x * gain)
    worst = Math.max(worst, difference(f(n), ref))
    count++
  }
}
assert.ok(worst < 0.00065, String(worst))
// The sharpest level must wrap and preserve the two poles.
for (const [u, v] of [
  [0, 0.5],
  [1, 0.5],
  [0.75, 0.99],
  [0.5, 0.45],
  [0.1, 0.03],
]) {
  const p = direction(u, v)
  check(
    env.kernel(0)(p),
    p.map((x) => 1 + x),
    0.00021,
  )
}
for (const fn of [
  () => direction(0, 2),
  () => direction(NaN, 0.2),
  () => env.kernel(-1),
  () => env.kernel(NaN),
  () => env.kernel(0, { samples: 0 }),
  () => env.kernel(0.1)([0, 0, 0]),
  () => coordinates([1, NaN, 0]),
  () => linearRGB(1.1),
  () => rgb9e5([1, 2]),
  () => rgb9e5([-0.01, 0, 0]),
  () => panorama([0, 0, 0], 1, 1),
  () => panorama([1, 1, 1, 0, 0, Infinity], 2, 1),
])
  assert.throws(fn)
console.log({ count, worst, packing: 65536 })
