/** Test world-space contact on real cart vertices and small analytic sections. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { rolling } from '../skills/realism-lab/scripts/rolling.mjs'
import { cart } from '../web/glass/cart.mjs'

const turn = 2 * Math.PI, count = 4096
function close(a, b, scale = 1) {
  assert.ok(Math.abs(a - b) <= 1e-9 * scale, `${a} vs ${b}`)
}

// Apply the actual right-handed rotation. Retain the lowest material point.
function bottom(points, rotation) {
  const c = Math.cos(rotation), s = Math.sin(rotation)
  let low = Infinity, index
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const y = p[0] * c - p[1] * s
    if (y < low) {
      low = y
      index = i
    }
  }
  const p = points[index]
  return { low, index, z: p[0] * s + p[1] * c }
}

function trace(points, wheel) {
  const P = wheel.perimeter
  let prev, fixed = 0, gap = 0, drift = 0
  for (let i = -count; i <= count; i++) {
    const distance = P * i / count
    const { height, rotation } = wheel.at(distance)
    assert.ok(height > 0 && (!prev || rotation < prev.rotation))
    const { low, index, z } = bottom(points, rotation)
    gap = Math.max(gap, Math.abs(height + low))
    const world = z - distance
    if (prev?.index === index) {
      drift = Math.max(drift, Math.abs(world - prev.world))
      fixed++
    }
    prev = { index, world, rotation }
  }
  assert.ok(fixed > count)
  close(gap, 0, P)
  close(drift, 0, P)
  return { fixed, gap, drift }
}

const square = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
const block = rolling(square)
assert.equal(block.perimeter, 8)
for (let i = -16; i <= 16; i++) {
  const pose = block.at(i)
  close(pose.rotation, -i * Math.PI / 4)
  close(pose.height, i % 2 ? Math.SQRT2 : 1)
}
assert.deepEqual(block.at(0), { height: 1, rotation: 0 })
assert.ok(block.at(-1e-15).rotation > 0 && block.at(1e-15).rotation < 0)
trace(square, block)

const rectangle = [[-1, -2], [-1, 1.5], [2, 1.5], [2, -2]]
const extra = [...rectangle, [-1, 0], ...rectangle, [0, 0], [1, 0]]
const copy = structuredClone(extra)
const offset = rolling(extra)
assert.deepEqual(extra, copy)
close(offset.perimeter, 13)
for (const [s, h, quarters] of [[-2.5, 1.5, -1], [0, 1, 0], [3, 2, 1], [7, 2, 2]]) {
  const pose = offset.at(s)
  close(pose.height, h)
  close(pose.rotation, -quarters * Math.PI / 2)
}
trace(rectangle, offset)
for (const invalid of [[], [[0, 0]], [[1, 0], [0, 0], [-1, 0]],
  [[0, 0], [0, 1], [1, 1]], [[-1, 0], [1, 0], [0, 1]], [[2, 1], [2, -1], [3, 0]]])
  assert.throws(() => rolling(invalid), RangeError)
for (const invalid of [null, [1, 2, 3], [...square, [0, NaN]], [...square, [0, 1, 2]]])
  assert.throws(() => rolling(invalid), TypeError)
for (const bad of [NaN, Infinity, -Infinity, '1']) assert.throws(() => block.at(bad), TypeError)

function rows(file) {
  const url = new URL('../studies/rolling/' + file + '.tsv', import.meta.url)
  return readFileSync(url, 'utf8').trim().split(/\r?\n/).slice(1)
    .map((line) => line.split('\t').map(Number))
}

// The packed reference contains only exposed positions. Check every original
// vertex against every edge so a narrow unsampled protrusion cannot hide.
const attribute = cart().root.children[2].geometry.getAttribute('position')
const cloud = Array.from({ length: attribute.count }, (_, i) => [attribute.getY(i), attribute.getZ(i)])
const unique = [...new Map(cloud.map((p) => [p.join(','), p])).values()]
const exposed = new Set()
for (let i = 0; i < count; i++)
  exposed.add(unique[bottom(unique, -turn * (i + 0.5) / count).index])
const section = [...exposed]
assert.deepEqual(section, rows('section'))
assert.equal(section.length, 46)
let length = 0
for (const [i, [y, z]] of section.entries()) {
  const [v, w] = section[(i + 1) % section.length]
  length += Math.hypot(v - y, w - z)
  for (const [a, b] of unique) assert.ok((v - y) * (b - z) >= (w - z) * (a - y))
}
const wheel = rolling(cloud)
close(wheel.perimeter, length)
for (const [s, h, a] of rows('poses')) {
  const pose = wheel.at(s)
  close(pose.height, h)
  close(pose.rotation, a)
}
const result = trace(unique, wheel)
console.log('Cart', { positions: attribute.count, distinct: unique.length, corners: section.length,
  perimeter: wheel.perimeter, ...result })

for (const phase of [0, 0.5]) {
  const samples = Array.from({ length: 23 }, (_, k) => wheel.at((k + phase) * length / 23).height)
  assert.ok(Math.max(...samples) - Math.min(...samples) < 2e-8)
}
for (const sides of [8, 32]) {
  const polygon = rolling(Array.from({ length: sides }, (_, k) => {
    const a = k * turn / sides
    return [-0.174 * Math.cos(a), -0.174 * Math.sin(a)]
  }))
  close(polygon.at(0).height, 0.174)
  close(polygon.at(polygon.perimeter / (2 * sides)).height, 0.174 * Math.cos(Math.PI / sides))
}

// The cylinder laws rotate at 1/r per unit travel. Raising the axle with
// the support only changes the vertical component of velocity.
for (const radius of [0.174, length / turn]) {
  let min = Infinity, max = -Infinity, speed = 0, air = 0
  for (let i = 0; i < count; i++) {
    const { low } = bottom(unique, -turn * i / count)
    const gap = radius + low
    if (gap > 0) air++
    min = Math.min(min, gap)
    max = Math.max(max, gap)
    speed = Math.max(speed, Math.abs(1 + low / radius))
  }
  assert.ok(min < 0 && max > 0 && speed > 0.003)
  console.log('Uniform rotation', { radius, min, max, air, speed })
}

// Held back through the square, offset and cart checks. A second wheel
// authored at an intermediate pose must trace the same path from there.
function rotate(point, angle) {
  const [y, z] = point, c = Math.cos(angle), s = Math.sin(angle)
  return [y * c - z * s, y * s + z * c]
}
const held = [[-0.63, -0.25], [-0.27, -1.03], [0.41, -0.72], [1.04, 0.10],
  [0.19, 0.73], [-0.48, 0.55], [0, 0], [-0.63, -0.25]].map((p) => rotate(p, 0.31))
const unit = rolling(held)
for (const scale of [0.0001, 1, 10000]) {
  const points = held.map(([y, z]) => [scale * y, scale * z]).reverse()
  const curve = rolling(points)
  close(curve.perimeter, scale * unit.perimeter, scale)
  const first = curve.at(0.35 * scale)
  const shifted = rolling(points.map((p) => rotate(p, first.rotation)))
  for (const x of [-12.25, -2, -0.35, 0, 0.01, 1.75, 17.9]) {
    const pose = shifted.at(x * scale)
    const direct = unit.at(x + 0.35)
    close(pose.height, scale * direct.height, scale)
    close(pose.rotation + first.rotation, direct.rotation)
  }
  const stats = trace(points, curve)
  console.log('Asymmetric section', { scale, ...stats })
}
for (const n of [-100000, -1, 1, 100000]) {
  const pose = unit.at(n * unit.perimeter + 0.13)
  close(pose.height, unit.at(0.13).height)
  close(pose.rotation + n * turn, unit.at(0.13).rotation)
}
