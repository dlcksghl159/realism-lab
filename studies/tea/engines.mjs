/** Check the Blender and Godot readbacks in the coordinates used by the game. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { Matrix4, Vector3 } from 'three'
import { arm } from '../../web/tea/poses.js'
import { tube } from '../../web/tea/nozzle.mjs'
import { beat, ritual } from '../../web/tea/ritual.mjs'

const local = new URL('../../.local/tea/play/', import.meta.url)
const scene = JSON.parse(await readFile(new URL('service.json', import.meta.url)))
const glb = await readFile(new URL('../../dist/yuja-house.glb', import.meta.url))
assert.equal(createHash('sha256').update(glb).digest('hex'), scene.sha256)
const file = await readFile(new URL('../../docs/tea/art/service.bin', import.meta.url))
const meta = JSON.parse(file.toString('utf8', 4, 4 + file.readUInt32LE(0)))
const shape = tube(34, 18)
const matrix = new Matrix4(),
  at = arm(meta)
const states = Array.from({ length: 181 }, (_, i) => {
  const time = i / 60
  const lip = new Vector3(...meta.lip).applyMatrix4(at(time, matrix)).toArray()
  const frame = beat(time)
  if (frame.span) shape.update(frame)
  return {
    lip,
    height: frame.height - ritual.to + frame.bob,
    p: frame.span ? shape.g.attributes.position.array.slice() : null,
  }
})
const targets = ['blender', 'godot']
const report = {
  sha256: scene.sha256,
  tickRate: 60,
  samples: states.length,
  flowSamples: states.filter((s) => s.p).length,
  vertices: 612,
  unit: 'mm',
}
const records = []
const rounded = (x) => Number(x.toFixed(6))
for (const engine of targets) {
  const {
    samples,
    flags,
    engine: version,
  } = JSON.parse(await readFile(new URL(engine + '.json', local)))
  assert.deepEqual(flags, [
    ['Pour Bloom', false, false, true, false],
    ['Pour Mint', false, false, false, true],
    ['Pour Yuja', true, true, false, false],
  ])
  const positions = new Float32Array(
    Uint8Array.from(await readFile(new URL(engine + '.bin', local))).buffer,
  )
  assert.equal(samples.length, states.length)
  assert.equal(positions.length, states.length * 612 * 3)
  let count = 0,
    peak = 0,
    squared = 0,
    lift = 0,
    lip = 0
  for (const [i, row] of samples.entries()) {
    const reference = states[i]
    assert.equal(row.weights.length, 8)
    assert(row.weights.every((w) => Number.isFinite(w) && w >= -1e-5 && w < 1.00001))
    lift = Math.max(lift, Math.abs(row.height * 1000 - reference.height))
    lip = Math.max(lip, Math.hypot(...row.lip.map((v, j) => v * 1000 - reference.lip[j])))
    if (!reference.p) continue
    const start = i * 612 * 3
    for (let j = 0; j < reference.p.length; j += 3) {
      let sum = 0
      for (let k = 0; k < 3; k++) sum += (positions[start + j + k] * 1000 - reference.p[j + k]) ** 2
      squared += sum
      peak = Math.max(peak, Math.sqrt(sum))
      count++
    }
  }
  report[engine] = {
    version,
    lip: rounded(lip),
    lift: rounded(lift),
    jetRMS: rounded(Math.sqrt(squared / count)),
    jetMax: rounded(peak),
  }
  records.push(positions)
}
let largest = 0,
  maxAxis = 0
for (let k = 0; k < records[0].length; k += 3) {
  const v = [0, 1, 2].map((j) => Math.abs(records[0][k + j] - records[1][k + j]) * 1000)
  largest = Math.max(largest, Math.hypot(...v))
  maxAxis = Math.max(maxAxis, ...v)
}
report.vertexGap = rounded(largest)
report.componentGap = rounded(maxAxis)
const before = JSON.parse(await readFile(new URL('before.json', local)))
const after = JSON.parse(await readFile(new URL('blender.json', local)))
const raw = new Float32Array(Uint8Array.from(await readFile(new URL('before.bin', local))).buffer)
assert.equal(raw.length, records[0].length)
let positionChange = 0
for (let k = 0; k < raw.length; k += 3) {
  const d = [0, 1, 2].map((j) => (raw[k + j] - records[0][k + j]) * 1000)
  positionChange = Math.max(positionChange, Math.hypot(...d))
}
report.normals = {
  before: before.shading,
  after: after.shading,
  positionChange: rounded(positionChange),
}
console.log(report)
assert.equal(after.shading.inward, 0)
assert.equal(after.shading.tested, 17856)
assert(before.shading.inward > 0)
assert(positionChange < 0.01)
assert(largest < 0.01)
for (const k of targets) {
  assert(report[k].lip < 0.002)
  assert(report[k].lift < 0.002)
  assert(report[k].jetMax < 0.6)
  assert(report[k].jetRMS < 0.2)
}
if (process.argv.includes('--save'))
  await writeFile(new URL('engines.json', import.meta.url), JSON.stringify(report, null, 2) + '\n')
