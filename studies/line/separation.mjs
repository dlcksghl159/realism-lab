import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { makePicker, resolvePick } from '../../skills/realism-lab/scripts/selection.mjs'
import { jobs } from '../../web/line/jobs.mjs'
import { table } from '../../web/line/table.mjs'
import { distanceField } from '../../web/line/solve.mjs'
import { choices, transfer, solved, decode, position, room } from '../../web/line/yard.mjs'

const fields = [
  [308, 219],
  [352, 285],
  [375, 420],
  [394, 540],
  [402, 480],
  [412, 316],
  [532, 289],
  [642, 251],
  [682, 560],
  [799, 680],
  [912, 374],
  [1024, 292],
  [1184, 572],
  [1440, 686],
]
const edges = new Set()
const trials = []
function trial(row, m) {
  return position(row) + ':' + m
}
for (const job of jobs) {
  let rows = job.start
  for (const m of distanceField(job).route(rows)) {
    edges.add(trial(rows, m))
    rows = transfer(rows, m)
  }
}
const counts = []
for (const [i, job] of jobs.entries()) {
  let n = 0
  const queue = [job.start],
    seen = new Set([position(job.start)])
  collect: for (const rows of queue) {
    if (solved(rows, job)) continue
    for (const m of choices(rows)) {
      const tag = trial(rows, m)
      if (!edges.has(tag)) {
        edges.add(tag)
        trials.push({ job: i + 1, rows, ...decode(m) })
        if (++n === 24) break collect
      }
      const next = transfer(rows, m)
      if (!seen.has(position(next))) {
        seen.add(position(next))
        queue.push(next)
      }
    }
  }
  counts.push(n)
}
const offsets = [[0, 0]]
for (const r of [5, 11, 19, 27, 35, 43])
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) * Math.PI) / 8
    offsets.push([r * Math.cos(a), r * Math.sin(a)])
  }
function variant(w, h, diagram) {
  const layout = table(w, h, diagram)
  const { rows, gap } = layout
  const choose = (inset) => {
    const height = Math.min(Math.max(44, Math.min(gap * 0.908, gap - inset)), 133)
    const shapes = rows.map(({ box: [l, , r], y }, id) => ({
      id,
      box: [l, y - height / 2, r, y + height / 2, Math.min(11, height / 3)],
    }))
    const picker = makePicker(shapes)
    return (x, y) => resolvePick(picker(x, y))
  }
  return { rows, old: choose(0), more: choose(16), name: diagram ? 'map' : 'model' }
}
function aims({ rows }, i, j, n) {
  const { x, y, pieces } = rows[i],
    a = pieces[j]
  const out = [
    [x, y],
    [a.x, a.y],
    [a.x - 0.3 * a.span, a.y],
  ]
  if (n === 2) out.push([pieces[j + 1].x, pieces[j + 1].y])
  return out
}
const stats = () => ({ hit: 0, wrong: 0, miss: 0 })
const report = { fields, counts, trials: trials.length, dropped: 0, groups: {}, cases: {} }
for (const k of ['map', 'model'])
  for (const drift of [0, 6])
    report.groups[k + drift] = { total: 0, old: stats(), more: stats(), newWrong: 0 }
const round = (x) => Math.round(x * 1000) / 1000
for (const [w, h] of fields) {
  const views = [variant(w, h, true), variant(w, h, false)]
  for (const entry of trials) {
    const { from, to, n, rows } = entry
    for (const source of [true, false]) {
      const id = source ? from : to
      const j = 4 - rows[id].length - (source ? 0 : n)
      const active = rows.map((v, i) => (source ? v.length >= n : i === from || v.length + n <= room))
      const anchors = views.map((v) => aims(v, id, j, n))
      for (let k = 0; k < anchors[0].length; k++)
        for (const drift of [0, 6])
          for (const [dx, dy] of offsets) {
            const a = anchors[0][k],
              b = anchors[1][k]
            if (
              [a, b].some(
                ([x, y]) => x + dx < 0 || x + dx >= w || y + drift + dy < 0 || y + drift + dy >= h,
              )
            ) {
              report.dropped++
              continue
            }
            for (let v = 0; v < 2; v++) {
              const view = views[v],
                key = view.name + drift
              const s = report.groups[key]
              const x = anchors[v][k][0] + dx,
                y = anchors[v][k][1] + drift + dy
              const classify = (q) => (q === id ? 'hit' : active[q] ? 'wrong' : 'miss')
              const l = classify(view.old(x, y)),
                r = classify(view.more(x, y))
              if (!dx && !dy && !drift) assert.ok(l === 'hit' && r === 'hit')
              s.total++
              s.old[l]++
              s.more[r]++
              if (l !== 'wrong' && r === 'wrong') s.newWrong++
              if (l !== r) {
                const group = l + '-' + r
                report.cases[group] ??= { ...entry, source, w, h, key, xy: [round(x), round(y)] }
              }
            }
          }
    }
  }
}
const cost = (a, k) => a.miss + k * a.wrong
report.keepCandidate = true
for (const [k, q] of Object.entries(report.groups)) {
  assert.equal(q.newWrong, 0)
  if (cost(q.old, 4) <= cost(q.more, 4) || q.old.hit - q.more.hit > 0.02 * q.total)
    report.keepCandidate = false
  console.log(
    k,
    q.total,
    'hit/wrong/miss',
    ...Object.values(q.old),
    '=>',
    ...Object.values(q.more),
    'cost 4',
    cost(q.old, 4),
    cost(q.more, 4),
    'cost 16',
    cost(q.old, 16),
    cost(q.more, 16),
  )
}
console.log(report.trials, 'moves. Adopt?', report.keepCandidate)
const file = new URL('separation.json', import.meta.url)
if (process.argv.includes('--write')) await writeFile(file, JSON.stringify(report, null, 2) + '\n')
else assert.deepEqual(report, JSON.parse(await readFile(file)))
