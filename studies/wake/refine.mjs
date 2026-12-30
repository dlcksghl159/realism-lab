// Costs and heights for moving independent probes in the contact strip.
import { line, rules } from './trace.mjs'
import { sampleStrip } from '../../web/wake/strip.mjs'
import { mix } from '../../web/wake/space.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { swell, chordBound, slopeEstimate } from '../../skills/realism-lab/scripts/swell.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const current = process.argv.includes('--display')
export const sizes = [
  [304, 277],
  [413, 359],
  [858, 733],
  [1271, 597],
]
function sample({ vertices, px, center }, offset) {
  const x = center + px * offset
  let lo = 0,
    hi = vertices.length - 1
  while (hi - lo > 1) {
    const j = (hi + lo) >> 1
    if (x < vertices[j][0]) hi = j
    else lo = j
  }
  const [a, h] = vertices[lo],
    [b, g, bound] = vertices[hi]
  assert.ok(a <= x && x <= b && b > a)
  return [mix(h, g, (x - a) / (b - a)), bound]
}
const tab = [
  [
    'camera',
    'rate',
    's',
    'cross',
    'w',
    'h',
    'method',
    'frames',
    'calls',
    'forward',
    'unresolved',
    'misses',
    'max_mm',
    'mean_mm',
    'tick',
    'offset_m',
    'signed_mm',
    'usage',
  ],
]
let probes = 0
for (const [rate, fixed] of [
  [12, false],
  [30, true],
])
  for (const s of [5, 57, 81, 87, 90])
    for (const angle of [0, 60]) {
      const run = createTrial({ trial: 'camera', s, angle, rate })
      const N = 8 * rate
      const shots = Array.from({ length: N }, (_, i) => {
        const scene = run.sample(i / rate, fixed)
        const offsets = [
          0,
          ...Array.from(
            { length: 25 },
            (_, j) => 0.72 * ((j + ((i * 137 + 151) % 997) / 997) / 25 - 0.5),
          ),
        ]
        const known = offsets.map((dx) => {
          const q = scene.sea.at(scene.body.p[0] + dx, 0, scene.t, { tolerance: 1e-13, steps: 48 })
          assert.ok(q.ok)
          return [dx, q.y]
        })
        return { scene, known }
      })
      for (const [w, h] of sizes)
        for (const rule of current ? ['slope'] : rules) {
          let calls = 0,
            forward = 0,
            failed = 0,
            miss = 0,
            peak = -1,
            mean = 0,
            tick = 0,
            worst = 0,
            err = 0,
            use = 0
          for (const [i, { scene, known }] of shots.entries()) {
            const result = current ? sampleStrip(scene, w, h) : line(scene, w, h, rule)
            assert.equal(result.vertices.length, result.calls)
            calls += result.calls
            forward += result.evaluations
            failed += result.failed
            for (const [dx, truth] of known) {
              const [v, bound] = sample(result, dx)
              const m = Math.abs(v - truth)
              if (rule === 'bound') {
                assert.ok(bound !== null && m <= bound + 3e-12)
                use = Math.max(use, m / bound)
              }
              if (m > 0.001) miss++
              if (m > peak) {
                peak = m
                tick = i
                worst = dx
                err = v - truth
              }
              mean += m
              probes++
            }
          }
          const mm = (x) => (x * 1000).toFixed(8)
          tab.push([
            fixed ? 'B' : 'A',
            rate,
            s,
            angle,
            w,
            h,
            rule,
            N,
            calls,
            forward,
            failed,
            miss,
            mm(peak),
            mm(mean / (N * 26)),
            tick,
            worst.toFixed(12),
            mm(err),
            rule === 'bound' ? use.toFixed(8) : '-',
          ])
        }
    }
const path = new URL(current ? './display.tsv' : './refine.tsv', import.meta.url)
const text = tab.map((row) => row.join('\t')).join('\n') + '\n'
if (process.argv.includes('--write')) await writeFile(path, text)
else assert.equal(await readFile(path, 'utf8'), text)
const adverse = swell([{ length: 0.02, amplitude: 0.02, steepness: 0 }])
const a = adverse.at(0, 0, 0),
  b = adverse.at(0.02, 0, 0),
  mid = adverse.at(0.01, 0, 0)
const miss = Math.abs((a.y + b.y) / 2 - mid.y)
assert.ok(slopeEstimate(a, b, 0.02) < 1e-12 && miss > 0.0399)
assert.ok(chordBound(adverse, 0, 0.02, a, b) >= miss)
console.log(
  tab.length - 1,
  'refinement conditions,',
  probes,
  'probe readings,',
  miss * 1000,
  'mm missed on the adverse wave',
)
