// Compare wall time for complete line construction, excluding scene setup.
// Paired batches provide repeat variability on one machine. No browser or GPU.
import { performance } from 'node:perf_hooks'
import { writeFile } from 'node:fs/promises'
import { line as early, rules } from './trace.mjs'
import { sampleStrip } from '../../web/wake/strip.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { random } from '../../web/wake/space.mjs'
import assert from 'node:assert/strict'
const current = process.argv.includes('--display')
const line = current ? sampleStrip : early
const rng = random(current ? 170234 : 942051)
const schedule = []
const sizes = [
  [304, 277],
  [413, 359],
  [858, 733],
  [1271, 597],
]
const jobs = []
for (const [rate, fixed] of [
  [12, false],
  [30, true],
])
  for (const s of [5, 57, 81, 87, 90])
    for (const angle of [0, 60]) jobs.push(createTrial({ trial: 'camera', fixed, rate, s, angle }))
for (let k = 0; k < 4; k++)
  for (const run of jobs) {
    const sec = rng() * 8
    for (const [w, h] of sizes) schedule.push([run.sample(sec), w, h])
  }
const table = [
  [
    'runtime',
    'platform',
    'arch',
    'batch',
    'order',
    'rule',
    'frames',
    'vertices',
    'check_sum',
    'duration_us',
  ],
]
function run(rule) {
  let sum = 0,
    count = 0
  const start = performance.now()
  for (const [scene, w, h] of schedule) {
    const result = line(scene, w, h, rule)
    count += result.vertices.length
    for (const [x, y] of result.vertices) sum += y * x
  }
  const elapsed = Math.round((performance.now() - start) * 1000)
  return [count, sum.toFixed(3), elapsed]
}
for (const rule of rules) run(rule)
for (let i = 0; i < 12; i++) {
  const order = [...rules]
  for (let j = order.length - 1; j > 0; j--) {
    const k = Math.floor(rng() * (j + 1))
    ;[order[j], order[k]] = [order[k], order[j]]
  }
  for (const [j, rule] of order.entries()) {
    table.push([
      process.version,
      process.platform,
      process.arch,
      i,
      j,
      rule,
      schedule.length,
      ...run(rule),
    ])
  }
}
const data = table.map((row) => row.join('\t')).join('\n') + '\n'
const at = process.argv.indexOf('--out')
if (at > 0) {
  const name = process.argv[at + 1]
  assert.ok(/^\.local\/wake\/[a-z0-9-]+\.tsv$/.test(name))
  await writeFile(name, data)
} else process.stdout.write(data)
