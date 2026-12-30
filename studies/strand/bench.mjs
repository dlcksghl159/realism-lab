// Local CPU cost in this reference implementation. Use --save for one raw series.
import assert from 'node:assert/strict'
import os from 'node:os'
import { writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { strand } from '../../skills/realism-lab/scripts/strand.mjs'

const variants = [
  [1, 1],
  [1, 3],
  [1, 6],
  [1, 12],
  [2, 3],
  [3, 2],
  [6, 1],
  [6, 2],
]
const trials = 32,
  slots = 16,
  frames = 120
const names = variants.map(([s, p]) => 's' + s + 'p' + p)

function setup() {
  const points = Array.from({ length: 13 }, (_, i) => [0, -0.06 * i, 0])
  const masses = Array(12).fill(0.01)
  masses[11] += 0.025
  return strand(points, masses, 0.004)
}

function bench([substeps, passes]) {
  const cords = Array.from({ length: slots }, setup)
  const config = { substeps, passes, drag: 1.7 }
  const gravity = [0, -9.81, 0]
  const before = performance.now()
  for (let k = 0; k < frames; k++) {
    const pin = (u) => {
      const a = 2 * Math.PI * Math.min(1, (k + u) / 60 / 1.2)
      return [
        0.22 * (1 - Math.cos(a)),
        0.028 * (1 - Math.cos(2 * a)),
        0.105 * Math.sin(a) * (1 - Math.cos(a)),
      ]
    }
    for (const s of cords) s.step(1 / 60, pin, gravity, config)
  }
  const elapsed = performance.now() - before
  const check = cords.reduce((sum, c) => sum + c.pos[12][0] + c.vel[12][1], 0)
  assert(Number.isFinite(check))
  return { ms: Number(elapsed.toFixed(6)), check }
}

const rows = []
const checks = []
// Latin-square rotations, reversed in alternate blocks to balance work order.
for (let i = -8; i < trials; i++) {
  const order = variants.map((_, j) => (i + j + variants.length) % variants.length)
  if (Math.floor(i / variants.length) % 2) order.reverse()
  const row = { order: order.map((j) => names[j]) }
  for (const j of order) {
    const { ms, check } = bench(variants[j])
    if (i === -8) checks[j] = check
    else assert.equal(checks[j], check)
    row[names[j]] = ms
  }
  if (i >= 0) rows.push(row)
}

const config = {
  cpu: os.cpus()[0].model.trim(),
  engine: process.version,
  os: process.platform,
  arch: process.arch,
  trials,
  slots,
  frames,
}
console.log(config)
const stats = {}
for (const k of names) {
  const sorted = rows.map((r) => (r[k] * 1000) / (frames * slots)).sort((a, b) => a - b)
  stats[k] = [sorted[3], (sorted[15] + sorted[16]) / 2, sorted[28]].map((v) => Number(v.toFixed(4)))
}
console.table(stats)
if (process.argv.includes('--save'))
  writeFileSync(
    new URL('./cost.json', import.meta.url),
    JSON.stringify({ config, stats, rows }, null, 2) + '\n',
  )
