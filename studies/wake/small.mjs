// Look between the drawing vertices. Keep the test in physical units.
import { sampleStrip, sectionScale } from '../../web/wake/strip.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const output = [
  [
    'set',
    's',
    'cross',
    'width',
    'height',
    'method',
    'depth',
    'frames',
    'vertices',
    'probes',
    'misses',
    'atLimit',
    'unsettled',
    'mm',
    'px',
    'time',
    'x',
    'step',
    'estimateMM',
    'firstLeft',
    'firstRight',
  ],
]
const N = 8 * 360
const current = process.argv.includes('--display')
const path = new URL(current ? 'tiny.tsv' : 'small.tsv', import.meta.url)
const settings = [
  [
    'first',
    90,
    0.37,
    [
      [320, 300],
      [271, 300],
      [216, 300],
      [602, 154],
    ],
  ],
  [
    'repeat',
    89,
    0.73,
    [
      [307, 245],
      [391, 193],
      [511, 133],
      [568, 107],
    ],
  ],
]
for (const [set, s, offset, sizes] of settings)
  for (const angle of [0, 60]) {
    const instance = createTrial({ s, angle, trial: 'water' })
    const shots = Array.from({ length: N }, (_, i) => instance.sample((i + offset) / 360))
    for (const [w, h] of sizes) {
      const { px, mid } = sectionScale(w, h)
      for (const method of current ? ['open'] : ['coarse', 'fixed', 'scale', 'bound']) {
        const rule = method === 'bound' || method === 'coarse' ? method : 'slope'
        const depth =
          method === 'bound' || method === 'open'
            ? 8
            : method === 'coarse'
              ? 0
              : method === 'fixed'
                ? 2
                : Math.min(8, 2 + Math.max(0, Math.ceil(Math.log2(99 / px))))
        let vertices = 0,
          probes = 0,
          miss = 0,
          limit = 0,
          unsettled = 0,
          max = -1,
          detail,
          frames = 0
        for (let i = 0; i < N; i += method === 'bound' ? 24 : 1) {
          const scene = shots[i],
            { sea, t, camera } = scene
          const strip = current ? sampleStrip(scene, w, h) : sampleStrip(scene, w, h, rule, depth)
          frames++
          vertices += strip.calls
          unsettled += strip.failed
          for (let j = 1; j < strip.vertices.length; j++) {
            const [a, ya] = strip.vertices[j - 1],
              [b, yb, cert] = strip.vertices[j]
            const x = (a + b) / 2
            if (Math.abs(x - strip.center) > 0.36 * px) continue
            const sample = (u) => sea.at(camera + (u - mid) / px, 0, t, { steps: 48, tolerance: 1e-13 })
            const q = sample(x)
            assert.ok(q.ok)
            const dy = Math.abs(q.y - (ya + yb) / 2)
            if (rule === 'bound') assert.ok(cert !== null && dy <= cert + 3e-12)
            probes++
            if (dy > 0.001) {
              miss++
              if (b - a === 2 ** (1 - depth)) limit++
            }
            if (dy > max) {
              max = dy
              const end = (u) => sea.at(camera + (u - mid) / px, 0, t, { tolerance: 0.00004 })
              const left = end(a),
                right = end(b),
                width = (b - a) / px
              const m = (yb - ya) / width
              const estimate =
                (Math.max(Math.abs(left.gradient[0] - m), Math.abs(right.gradient[0] - m)) * width) / 4
              detail = [
                (dy * 1000).toFixed(8),
                (dy * px).toFixed(8),
                t.toFixed(12),
                x,
                b - a,
                (estimate * 1000).toFixed(8),
                (1000 * Math.abs(ya - sample(a).y)).toFixed(8),
                (1000 * Math.abs(yb - sample(b).y)).toFixed(8),
              ]
            }
          }
        }
        output.push([
          set,
          s,
          angle,
          w,
          h,
          method,
          depth,
          frames,
          vertices,
          probes,
          miss,
          limit,
          unsettled,
          ...detail,
        ])
      }
    }
    console.log(set, angle, output.length - 1)
  }
const data = output.map((row) => row.join('\t')).join('\n') + '\n'
if (process.argv.includes('--write')) await writeFile(path, data)
else assert.equal(data, await readFile(path, 'utf8'))
