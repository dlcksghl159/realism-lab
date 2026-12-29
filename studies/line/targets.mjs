/** One trace, four policies, two orders, two views. See target-plan.md. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { makePicker, resolvePick } from '../../skills/realism-lab/scripts/selection.mjs'
import { jobs } from '../../web/line/jobs.mjs'
import { distanceField } from '../../web/line/solve.mjs'
import { decode, transfer, room } from '../../web/line/yard.mjs'
import { firstX, laneZ } from '../../web/line/rail.mjs'
import { table } from '../../web/line/table.mjs'

const sizes = [
  [266, 242],
  [320, 214],
  [360, 349],
  [390, 480],
  [430, 600],
  [551, 325],
  [600, 252],
  [768, 810],
  [810, 365],
  [744, 222],
  [888, 411],
  [980, 357],
  [1366, 522],
  [2490, 697],
]
const within = (x, y, [l, t, r, b, s = 0]) => {
  if (x < l || y < t || x > r || y > b) return false
  const dx = Math.max(l + s - x, 0, x - r + s),
    dy = Math.max(t + s - y, 0, y - b + s)
  return dx * dx + dy * dy <= s * s + 1e-9
}
const reach = (x, y, [l, t, r, b]) => {
  const dx = Math.max(l - x, 0, x - r),
    dy = Math.max(t - y, 0, y - b)
  return dx * dx + dy * dy <= 256 + 1e-9
}
function candidate(layout, i, j, active) {
  const { x, y, k } = layout.rows[i].pieces[j]
  let box = [x - 31 * k, y - 23 * k, x + 31 * k, y + 23 * k]
  if (!layout.diagram) {
    const px = [],
      py = []
    for (const u of [-29, 29])
      for (const v of [-16, 16]) {
        const p = layout.point(firstX(4 - j) + u, 14, laneZ(i) + v)
        px.push(p.x)
        py.push(p.y)
      }
    box = [Math.min(...px), Math.min(...py), Math.max(...px), Math.max(...py)]
  }
  return { x, y, box, id: active ? i : null, i, j }
}
function model(layout, rows, travel, source) {
  const { from, to, n } = travel
  const intended = source ? from : to
  const parts = [],
    ids = []
  for (const [i, row] of rows.entries()) {
    const take = source || i === from
    const usable = take ? row.length >= n : row.length + n <= room
    ids.push(usable ? i : null)
    const slot = usable ? 4 - row.length - (take ? 0 : n) : Math.min(3, 4 - row.length)
    for (let a = 0; a < (usable ? n : 1); a++) parts.push(candidate(layout, i, slot + a, usable))
  }
  const measure = makePicker(parts)
  const inverse = parts.slice().reverse()
  const byTrack = parts.filter((p) => p.id === intended)
  assert.equal(byTrack.length, n)
  function classify(x, y) {
    const proxy = measure(x, y)
    const exact = resolvePick(proxy)
    const first = (parts) => parts.find((p) => p.id !== null && reach(x, y, p.box))?.id ?? null
    const blocked = parts.some((p) => p.id === null && within(x, y, p.box))
    const old = blocked ? null : first(parts),
      reverse = blocked ? null : first(inverse)
    const row = layout.pick(x, y)
    const test = layout.rows.findIndex((r) => within(x, y, r.box))
    assert.equal(row, test < 0 ? null : test)
    const track = ids[row] ?? null
    return [exact, old, reverse, resolvePick(proxy, 16, 8), track]
  }
  const blank = []
  function gap(i, j, top) {
    const a = layout.rows[i],
      b = layout.rows[i + 1]
    if (top !== null) {
      const q = layout.rows[top ? 0 : 2]
      return [q.pieces[j].x, q.box[top ? 1 : 3] + (top ? -3 : 3)]
    }
    return [(a.pieces[j].x + b.pieces[j].x) * 0.5, (a.box[3] + b.box[1]) * 0.5]
  }
  for (let j = 0; j < 4; j++) {
    for (const i of [0, 1]) blank.push(gap(i, j, null))
    for (const top of [true, false]) blank.push(gap(0, j, top))
  }
  const inside = []
  for (const [i, r] of layout.rows.entries()) {
    if (ids[i] === null) continue
    const start = r.x + layout.badge / 2,
      stop = r.pieces[3].x
    const shapes = parts.filter((p) => p.i === i)
    const groups = [
      [start, shapes[0].box[0] - 16],
      [shapes.at(-1).box[2] + 16, stop],
    ]
    groups.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))
    const [l, h] = groups[0]
    if (h > l + 1e-8) inside.push([(l + h) / 2, r.y])
  }
  return { classify, byTrack, intended, inside, blank }
}
const policies = ['exact', 'first', 'reverse', 'lead', 'track']
function measure() {
  return { correct: 0, wrong: 0, miss: 0, gaps: 0, rail: 0 }
}
const report = { sizes, steps: 0, omitted: 0, cases: {}, examples: {} }
for (const variant of ['map', 'model'])
  for (const stage of ['source', 'destination']) {
    const stats = Object.fromEntries(policies.map((k) => [k, measure()]))
    report.cases[variant + '-' + stage] = {
      targets: 0,
      gaps: 0,
      rail: 0,
      changedByOrder: 0,
      directChanges: 0,
      stats,
    }
  }
const offsets = [[0, 0]]
for (const radius of [4, 8, 12, 16, 24, 32, 48])
  for (let j = 0; j < 16; j++)
    offsets.push([radius * Math.cos((Math.PI * j) / 8), radius * Math.sin((Math.PI * j) / 8)])
for (const [index, job] of jobs.entries()) {
  let rows = job.start
  for (const code of distanceField(job).route(rows)) {
    report.steps++
    const travel = decode(code)
    for (const [w, h] of sizes)
      for (const stage of ['source', 'destination']) {
        const views = ['map', 'model'].map((name) => {
          const layout = table(w, h, name === 'map')
          const test = model(layout, rows, travel, stage === 'source')
          const result = report.cases[name + '-' + stage]
          for (const [tag, list] of [
            ['gaps', test.blank],
            ['rail', test.inside],
          ]) {
            for (const [x, y] of list) {
              result[tag]++
              const answers = test.classify(x, y)
              for (const [i, key] of policies.entries())
                result.stats[key][tag] += Number(answers[i] !== null)
              if (tag === 'gaps') assert.equal(layout.pick(x, y), null)
              else {
                assert.equal(answers[0], null)
                assert.equal(answers[3], null)
                assert.notEqual(answers[4], null)
              }
            }
          }
          return { name, layout, test, result }
        })
        for (let j = 0; j < travel.n; j++)
          for (const u of [0, 0.8])
            for (const [x, y] of offsets) {
              const aim = views.map(({ test }) => {
                const p = test.byTrack[j]
                return [p.x + u * (p.box[0] - p.x) + x, p.y + y]
              })
              if (aim.some(([x, y]) => x < 0 || y < 0 || x >= w || y >= h)) {
                report.omitted++
                continue
              }
              for (const [v, { test, result, name }] of views.entries()) {
                const [a, b] = aim[v],
                  expected = test.intended
                const choices = test.classify(a, b)
                result.targets++
                for (const [i, k] of policies.entries()) {
                  const answer = choices[i]
                  result.stats[k][answer === expected ? 'correct' : answer === null ? 'miss' : 'wrong']++
                }
                const [exact, old, reverse, lead, actual] = choices
                if (old !== reverse) result.changedByOrder++
                if (exact !== null && exact !== old) result.directChanges++
                if (x === 0 && y === 0) {
                  assert.equal(exact, expected)
                  assert.equal(actual, expected)
                }
                const trace = {
                  job: index + 1,
                  rows,
                  stage,
                  name,
                  travel,
                  w,
                  h,
                  x: Math.round(a * 1e5) / 1e5,
                  y: Math.round(b * 1e5) / 1e5,
                  expected,
                  choices,
                }
                if (actual === expected && lead !== expected) report.examples.track ??= trace
                if (actual !== expected && lead === expected) report.examples.lead ??= trace
                if (actual !== null && actual !== expected && lead === null)
                  report.examples.wrong ??= trace
              }
            }
      }
    rows = transfer(rows, code)
  }
}
assert.equal(report.steps, 61)
const file = new URL('targets.json', import.meta.url)
if (process.argv.includes('--write')) await writeFile(file, JSON.stringify(report, null, 2) + '\n')
else assert.deepEqual(report, JSON.parse(await readFile(file)))
console.log(report.steps, 'moves', report.omitted, 'paired omissions')
for (const [k, v] of Object.entries(report.cases)) {
  console.log(
    k,
    v.targets,
    'aims',
    v.gaps,
    'gap tests',
    v.rail,
    'rail tests',
    v.changedByOrder,
    'order changes',
  )
  for (const key of policies) console.log(key, ...Object.values(v.stats[key]))
}
