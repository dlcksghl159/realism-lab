// Project the actual output positions and both edges of the flag before encoding.
import { scores, cue, width, pane as h, probes, shutter, cuts, hold, fps } from './timeline.mjs'
import { tagPosition } from './titles.mjs'
import { pennant } from '../../../web/wake/buoy.mjs'
import { lens, norm, sub, xyz } from '../../../web/wake/space.mjs'
import { sectionScale } from '../../../web/wake/strip.mjs'
import { writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const table = scores()
const w = width / 2
function project(scene, q) {
  if (q.type === '3d') return lens(w, h, scene.camera, q.lens).project
  const { mid, horizon, px } = sectionScale(w, h)
  return ([x, y]) => [mid + px * (x - scene.camera), horizon - px * y]
}
const output = [
  'test\tconfiguration\tside\timages\tposes\tmoving\theld\tprobeMinPx\tmeshPosesClipped\tmeshMinPx\ttime\tnowMM\trmsMM\tx\ty\tu\tv\ttagX\ttagY',
]
const pixel = ([x, y]) => Math.min(x, y, w - x, h - y)
const f = (x) => x.toFixed(4)
for (const [i, entry] of table.entries())
  for (const legacy of entry.name === 'cloth' ? [true, false] : [false])
    for (let k = 0; k < 2; k++) {
      const start = cuts[i + 1],
        end = cuts[i + 2],
        pause = start + hold * fps
      let worst = Infinity,
        border = Infinity,
        bad = 0,
        poses = 0,
        peak
      for (let t = start; t < end; t++) {
        const n = t >= pause || entry.name === 'camera' ? 1 : 5
        for (let j = 0; j < n; j++) {
          const q = cue(shutter(t, j, n, start, end), table)
          if (legacy) q.lens = { ...q.lens, distance: 2.39, offset: 0.419, height: 1.265 }
          const scene = q.deck.frame(q.time, !!k)
          const to = project(scene, q)
          const pair = probes(scene)
          assert.ok(Math.abs(norm(sub(...pair)) - scene.errors[k]) < 1e-10)
          const [a, b] = pair.map(to)
          worst = Math.min(worst, pixel(a), pixel(b))
          poses++
          if (q.type === '3d') {
            const v = pennant(scene.ribbon, scene.t).vertices
            let d = Infinity
            for (let i = 0; i < v.length; i += 12)
              d = Math.min(d, pixel(to([v[i], v[i + 1], v[i + 2]])))
            border = Math.min(border, d)
            if (d < 0) bad++
          }
          if (t >= pause) {
            const [x, y] = a,
              [u, v] = b
            const tag = tagPosition(q, w * k, x, y)
            const values = [
              f(scene.t),
              f(scene.errors[k] * 1e3),
              f(q.deck.rms[k] * 1e3),
              x + w * k,
              y,
              u + w * k,
              v,
              tag.cx,
              tag.cy,
            ].map((v, i) => (i >= 3 ? Math.round(v) : v))
            if (peak) assert.deepEqual(values, peak)
            else peak = values
            assert.ok(Math.abs(scene.errors[0] - q.deck.maxima[0]) < 1e-9)
          }
        }
      }
      if (!legacy) {
        assert.ok(worst >= 30, entry.name + ' ' + worst)
        assert.equal(bad, 0)
      }
      output.push(
        [
          entry.name,
          legacy ? 'first' : 'print',
          k ? 'B' : 'A',
          end - start,
          poses,
          pause - start,
          end - pause,
          f(worst),
          Number.isFinite(border) ? bad : '-',
          Number.isFinite(border) ? f(border) : '-',
          ...peak,
        ].join('\t'),
      )
    }
const file = new URL('framing.tsv', import.meta.url)
const text = output.join('\n') + '\n'
console.log(text)
if (process.argv.includes('--write')) await writeFile(file, text)
else assert.equal(await readFile(file, 'utf8'), text)
