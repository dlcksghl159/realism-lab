import assert from 'node:assert/strict'
import { readFile, writeFile, copyFile, mkdtemp, mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { work } from './build.mjs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { execute } from './readers.mjs'
import { linearPeak, thinLinear } from '../../../skills/realism-lab/scripts/linear.mjs'
import { pretty } from './sweep.mjs'

const cases = []
const vec = (x, y = 0, z = 0) => [x, y, z].map(Math.fround)
const append = (group, times, points, limit, pins = [], size = 1) =>
  cases.push({ times, points, limit, pins, group, size })
const dirs = [
  ['straight', 1, 0],
  ['right', 0, -1],
  ['left', 0, 1],
  ['slant', 0.6, 0.8],
  ['return', -1, 0],
]
for (const leg of [1 / 2048, 1 / 256, 1 / 32, 1 / 4, 1, 2]) {
  for (const offset of [0.125, 0.25, 0.5, 0.75, 0.875]) {
    for (const speed of [0.5, 0.98, 1, 1.02, 2]) {
      for (const [name, dx, dy] of dirs) {
        const travel = ((leg * (1 - offset)) / offset) * speed
        const variant = speed === 1 ? name : 'different'
        append(
          variant,
          [0, offset, 1],
          [vec(0), vec(leg), vec(leg + dx * travel, dy * travel)],
          leg * 0.01,
          [],
          leg,
        )
      }
    }
  }
  for (const t of [0.125, 0.25, 0.5, 0.75, 0.875])
    for (const stop of [0, 1]) {
      append('pause', [0, t, 1], [vec(0), vec(stop * leg), vec(leg)], leg * 0.01, [], leg)
    }
}
// Two curved platform routes, two reversals, two complete waits.
// At 128 ticks these keys are also on the denser independent replay grid.
for (const n of [16, 32, 64, 128]) {
  const times = Array.from({ length: n + 1 }, (_, i) => i / n)
  for (const unit of [0.003, 0.125, 2]) {
    for (const fn of [
      (t) => vec(t, 4 * t * (1 - t), Math.sin(2 * Math.PI * t) * 0.13),
      (t) =>
        vec(
          Math.cos(2 * Math.PI * t),
          0.25 * Math.sin(4 * Math.PI * t),
          0.6 * Math.sin(2 * Math.PI * t),
        ),
      (t) => vec(1 - Math.abs(2 * t - 1), 0.25 * t),
      (t) => vec(1 - Math.abs(2 * t - 1), Math.abs(t - 0.375) * 0.5),
      (t) => vec(Math.max(0, Math.min(0.4, t - 0.25)), 0, 0),
      (t) => vec(Math.min(0.3, t) + Math.max(0, t - 0.625), 0.1 * t),
    ])
      for (const pins of [[], [n / 4, n / 2]]) {
        append(
          'route',
          times,
          times.map((t) => fn(t).map((v) => Math.fround(unit * v))),
          unit * 0.01,
          pins,
          unit,
        )
      }
  }
}

function score(cases, result) {
  const report = { build: result.release, methods: {} }
  const map = report.methods
  for (const name of ['intact', 'default', 'strict', 'subset']) {
    const rows = result[name]
    assert.equal(rows.length, cases.length)
    map[name] = {}
    for (const [i, entry] of rows.entries()) {
      const c = cases[i]
      const group = (map[name][c.group] ??= {
        count: 0,
        keys: 0,
        failed: 0,
        missedPins: 0,
        missing: 0,
        peak: 0,
      })
      group.count++
      if (!entry) {
        group.missing++
        continue
      }
      const [times, error, swept] = entry
      const max = Math.max(error, swept)
      group.keys += times.length
      group.peak = Math.max(group.peak, max / c.size)
      if (max > c.limit) group.failed++
      if (c.pins.some((k) => !times.includes(c.times[k]))) group.missedPins++
      if (name === 'subset') {
        const a = { times: c.times, values: c.points }
        const b = thinLinear(a, c.limit, c.pins)
        assert.equal(times.length, b.keep.length)
        const peak = linearPeak(a, b)
        assert(peak.error <= c.limit)
        assert(Math.abs(peak.error - error) < 1e-5 * c.size)
      }
    }
  }
  return report
}
function summary(groups) {
  const sums = { n: 0, failed: 0, missing: 0, missedPins: 0, keys: 0 }
  for (const g of Object.values(groups)) {
    sums.n += g.count
    for (const k of ['failed', 'missing', 'missedPins', 'keys']) sums[k] += g[k]
  }
  return sums
}
await mkdir(work, { recursive: true })
const dir = await mkdtemp(join(fileURLToPath(work), 'turns-'))
const args = process.argv.slice(2),
  paths = args.filter((x) => x !== '--write')
assert(paths.length, 'Pass the Godot executable as an argument')
await writeFile(join(dir, 'paths.json'), JSON.stringify(cases))
await writeFile(
  join(dir, 'project.godot'),
  'config_version=5\n[application]\nconfig/name="Turn trials"\n',
)
await copyFile(new URL('triad.gd', import.meta.url), join(dir, 'run.gd'))
await copyFile(
  new URL('../../../skills/realism-lab/scripts/linear_track.gd', import.meta.url),
  join(dir, 'linear_track.gd'),
)
const index = { readers: [], groups: {} }
for (const exe of paths) {
  await rm(join(dir, 'turns.json'), { force: true })
  const log = execute(exe, ['--headless', '--path', dir, '--script', 'run.gd', '--quit-after', '4'])
  const result = JSON.parse(await readFile(join(dir, 'turns.json')))
  const { build, methods } = score(cases, result)
  const id = createHash('sha256').update(pretty(methods)).digest('hex').slice(0, 12)
  index.readers.push({ build, version: log.split('\n')[0].trim().split(' - ')[0], id })
  index.groups[id] = methods
  console.log(build, id)
}
for (const methods of Object.values(index.groups)) {
  const table = Object.fromEntries(Object.entries(methods).map(([k, v]) => [k, summary(v)]))
  console.table(table)
  for (const k of ['intact', 'subset'])
    for (const field of ['failed', 'missedPins', 'missing']) assert.equal(table[k][field], 0)
}
const snapshot = new URL('paths.json', import.meta.url)
if (args.includes('--write')) await writeFile(snapshot, pretty(index))
else {
  const saved = JSON.parse(await readFile(snapshot, 'utf8'))
  for (const { version, id } of index.readers) {
    const known = saved.readers.find((x) => x.version === version)
    if (known) assert.equal(id, known.id)
    else console.log('Unlisted build', version)
  }
}
