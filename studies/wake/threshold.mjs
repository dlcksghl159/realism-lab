import { sampleStrip, sectionScale } from '../../web/wake/strip.mjs'
import { water, createTrial } from '../../web/wake/motion.mjs'
import { random } from '../../web/wake/space.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const path = new URL('threshold.tsv', import.meta.url)
const widths = [
  302, 303, 304, 305, 306, 307, 310, 315, 318, 319, 320, 321, 150, 151, 152, 153, 154, 155, 74, 75, 76,
  77, 78,
]
const n = 864
const trip = createTrial({ s: 90, angle: 60, trial: 'water' })
const times = Array.from({ length: n }, (_, i) => trip.sample(2.75 + (i + 0.29) / 720))
const tasks = widths.map((w) => [String(w), times.map((scene) => [w, 300, scene])])
const u = random(947122)
// For the independent cases the water test has the camera and subject at zero.
assert.ok(times.every((s) => s.camera === 0 && s.body.p[0] === 0))
tasks.push([
  'scatter',
  Array.from({ length: 1024 }, () => {
    const w = 70 + Math.floor(u() * 591),
      h = 77 + Math.floor(u() * 315),
      s = Math.floor(1 + 90 * u()) / 100
    return [w, h, { t: u() * 8, sea: water(s, u() < 0.5 ? 0 : 60), body: { p: [0] }, camera: 0 }]
  }),
])
const rows = [
  [
    'set',
    'method',
    'poses',
    'coarse',
    'vertices',
    'maxDepth',
    'unsettled',
    'quarters',
    'missQ',
    'peakQ',
    'common',
    'missC',
    'peakC',
    'atTime',
    'w',
    'h',
    'cell',
    'ratio',
    'depth',
  ],
]
for (const [key, shots] of tasks) {
  for (const method of ['scale', 'open', 'bound']) {
    let coarse = 0,
      vertices = 0,
      maxDepth = 0,
      unsettled = 0,
      quarters = 0,
      common = 0,
      missQ = 0,
      missC = 0,
      peakQ = 0,
      peakC = 0,
      loc
    for (const [w, h, scene] of shots) {
      const { px, mid } = sectionScale(w, h)
      const cap = method === 'scale' ? Math.min(8, 2 + Math.max(0, Math.ceil(Math.log2(99 / px)))) : 8
      const {
        vertices: line,
        center,
        failed,
      } = sampleStrip(scene, w, h, method === 'bound' ? 'bound' : 'slope', cap)
      coarse += 2 + Math.floor(w / 2)
      vertices += line.length
      unsettled += failed
      function probe(at, a, b, measured) {
        const x = (at - mid) / px
        if (Math.abs(x) > 0.3600000001) return
        const q = scene.sea.at(x, 0, scene.t, { steps: 48, tolerance: 1e-13 })
        const r = (at - a[0]) / (b[0] - a[0])
        const gap = Math.abs(q.y - a[1] - (b[1] - a[1]) * r)
        assert.ok(q.ok && r >= 0 && r <= 1)
        if (method === 'bound') assert.ok(b[2] !== null && gap <= b[2] + 3e-12)
        if (gap > Math.max(peakC, peakQ))
          loc = [scene.t.toFixed(12), w, h, a[0], r.toFixed(8), Math.log2(2 / (b[0] - a[0]))]
        if (measured) {
          quarters++
          peakQ = Math.max(peakQ, gap)
          if (gap > 0.001) missQ++
        } else {
          common++
          peakC = Math.max(peakC, gap)
          if (gap > 0.001) missC++
        }
      }
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1],
          b = line[i]
        maxDepth = Math.max(maxDepth, Math.log2(2 / (b[0] - a[0])))
        if (b[0] < center - 0.36 * px || a[0] > center + 0.36 * px) continue
        for (let j = 1; j <= 3; j++) probe(a[0] + ((b[0] - a[0]) * j) / 4, a, b, true)
      }
      let i = 1
      for (let j = 0; j < 43; j++) {
        const at = center + (px * 0.36 * (j - 21)) / 21
        while (i < line.length - 1 && line[i][0] < at) i++
        probe(at, line[i - 1], line[i], false)
      }
    }
    assert.equal(common, 43 * shots.length)
    rows.push([
      key,
      method,
      shots.length,
      coarse,
      vertices,
      maxDepth,
      unsettled,
      quarters,
      missQ,
      (peakQ * 1000).toFixed(8),
      common,
      missC,
      (peakC * 1000).toFixed(8),
      ...loc,
    ])
  }
  console.log(...rows.at(-3).slice(0, 10))
}
const s = rows.map((r) => r.join('\t')).join('\n') + '\n'
if (process.argv.includes('--write')) await writeFile(path, s)
else assert.equal(s, await readFile(path, 'utf8'))
