/** Every setting in the interactive replay against independent times and saved traces. */
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { frame } from '../web/impact/frame.js'
import { schedules } from '../web/impact/stroke.js'
import { choices, layout, setup, probe, reference, v2 } from '../web/impact/replay.js'

const folder = new URL('../studies/impact/', import.meta.url)
const data = JSON.parse(gunzipSync(readFileSync(new URL('arc-runs.json.gz', folder))))
const times = JSON.parse(
  execFileSync(
    process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    [
      '-B',
      '-S',
      '-c',
      'import arc_score as a, json; print(json.dumps([a.entry_ns(*row[:5]) for row in a.cases()]))',
    ],
    { cwd: fileURLToPath(folder) },
  ),
)
assert.equal(layout.length, 9882)
assert.equal(data.length, layout.length)
assert.equal(times.length, layout.length)

const views = [
  [290, 284],
  [346, 339],
  [360, 305],
  [381, 317],
  [398, 331],
  [447, 290],
  [560, 377],
  [750, 487],
  [870, 565],
  [1048, 682],
]
let misses = 0,
  extra = 0,
  probes = 0,
  poses = 0,
  frames = 0,
  rounding = 0,
  wrong = 0
const examples = []
for (const row of layout) {
  const { id } = row
  const band = reference(row)
  assert.equal(band ? Math.round(band[0] * row.seconds * 1e9) : null, times[id], 'Reference at ' + id)
  const demo = { goal: v2(row.d, row.angle), row }
  if (id < 3294)
    for (const [width, height] of views)
      for (const tilt of [true, false])
        for (const zoom of [true, false]) {
          const { project, s } = frame(width, height, demo, 0.5, { tilt, zoom })
          const r = s * row.radius
          const [x, y] = project(demo.goal, row.y + 0.18),
            b = project(demo.goal, row.y - 0.18)[1]
          const fit = x >= r && x <= width - r && y >= r && b <= height - r && s > 0
          if (!fit && examples.length < 6) examples.push({ id, width, height, tilt, zoom, x, y, b, r })
          if (!fit) wrong++
          frames++
        }
  for (const [i, { hz, phase }] of schedules.entries()) {
    const saved = data[id][i]
    for (const [j, choice] of choices.entries()) {
      const e = setup(id, hz, phase, choice)
      assert.equal(e.stats[6], 0)
      assert.equal(e.actual == null ? null : Math.round(e.actual * 1e6), times[id])
      const expected = saved[j === 4 ? 5 : j]
      if (e.marked != null) {
        assert.ok(Math.abs(e.marked * 1e6 - expected) <= 0.500001)
        assert.ok(expected >= 0)
        let t = e.marked / e.total
        const prior = e.times.find((v) => Math.abs(t - v) * e.total < 1e-9)
        if (prior != null) t = prior
        const g = probe(e, t).best.gap
        if (g > 1e-11) {
          rounding++
          if (examples.length < 6) examples.push({ id, hz, phase, choice, t, g })
        }
        probes++
      } else assert.equal(expected, -1)
      if (e.miss) misses++
      if (e.extra) extra++
      if (band && i === 0 && j === 0) for (const t of band) assert.ok(probe(e, t).trueGap < 1e-11)
      poses++
    }
  }
}
console.log({ poses, probes, misses, extra, frames, rounding, wrong, examples })
assert.equal(poses, 988200)
assert.equal(misses, 15414 + 56678 + 8232)
assert.equal(extra, 2154 + 104151)
assert.equal(wrong, 0)
assert.equal(rounding, 0)
