import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const out = await run(() => window.benchmark(), null, {
  gpu: process.argv.includes('--d3d11'),
  entry: 'box.mjs',
})
const rank = (v, q) => v.slice().sort((a, b) => a - b)[Math.ceil(v.length * q) - 1]
const stats = (v) => [0.5, 0.95].map((q) => rank(v, q))
console.log(out.adapter, out.engine)
console.log(
  'ms for 1 and 8 taps, P50 and P95',
  stats(out.samples.map((s) => s[0])),
  stats(out.samples.map((s) => s[1])),
)
console.log(
  'paired differences and ratios',
  stats(out.samples.map((s) => s[1] - s[0])),
  stats(out.samples.map((s) => s[1] / s[0])),
)
const path = process.argv.find((s) => s.endsWith('.json'))
if (path) writeFileSync(path, JSON.stringify(out) + '\n')
