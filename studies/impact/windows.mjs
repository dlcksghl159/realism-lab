/** Clipping and ordering tests. See window-plan.md for the rules and denominators. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { strike } from '../../skills/realism-lab/scripts/strike.mjs'
import { input, instants } from '../../web/impact/stroke.js'
import { layout, reference } from '../../web/impact/replay.js'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'

const schedules = [
  [256, 0],
  [50, 0],
  [50, 13],
  [20, 7],
  [10, 0],
  [10, 5],
  [8, 2],
  [5, 3],
]
const kinds = ['wall', 'parry', 'body']
const treatments = ['callback', 'priority', 'entries', 'parts', 'strike']

function clockTrace(spans, onlyNew) {
  return ({ start, end }) => {
    for (const [first, close] of spans) {
      if (close <= start || first > end || (onlyNew && first < start)) continue
      const at = Math.max(first, start)
      return { state: 'hit', window: [at, at] }
    }
    return { state: 'clear' }
  }
}
function contacts(shapes, entries) {
  return shapes.map(([kind, actor, part, [start, end], spans]) => ({
    kind,
    actor,
    part,
    start,
    end,
    trace: clockTrace(spans, entries),
  }))
}
function clock([start, end, cancel], [period, phase]) {
  const stop = Math.min(end, cancel)
  const intervals = []
  let prev = start
  for (let bound = phase || period; bound < stop; bound += period) {
    if (bound > prev) {
      intervals.push([prev, bound])
      prev = bound
    }
  }
  if (prev < stop) intervals.push([prev, stop])
  return intervals
}
function compare(candidates, slices, mode) {
  const log = [],
    seen = new Set()
  for (const [start, end] of slices) {
    const entries = []
    for (const c of candidates) {
      const lo = Math.max(start, c.start),
        hi = Math.min(end, c.end)
      if (lo >= hi) continue
      const event = c.trace({ start: lo, end: hi })
      if (event.state === 'hit' && event.window[0] < hi)
        entries.push([event.window[0], kinds.indexOf(c.kind), c.actor, c.part])
    }
    if (mode === 'priority')
      entries.sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2] || a[3] - b[3])
    else if (mode !== 'callback')
      entries.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3])
    for (const event of entries) {
      const [, kind, actor, part] = event
      const id = mode === 'parts' ? actor * 16 + part : actor
      if (kind && seen.has(id)) continue
      log.push(event)
      if (kind < 2) return log
      seen.add(id)
    }
  }
  return log
}
function ordered(candidates, slices) {
  let spent = []
  const log = []
  for (const [start, end] of slices) {
    const result = strike({ start, end, spent, candidates })
    for (const e of result.events) log.push([e.at, kinds.indexOf(e.kind), e.actor, e.part])
    if (result.state === 'uncertain') throw Error('Exact integer query unresolved')
    if (result.state === 'stopped') return log
    spent = result.spent
  }
  return log
}
function simulate(row) {
  const candidates = contacts(row[3], false)
  const newOnly = contacts(row[3], true)
  const left = [candidates, candidates.slice().reverse()]
  const right = [newOnly, newOnly.slice().reverse()]
  return schedules.map((schedule) => {
    const spans = clock(row, schedule)
    return treatments.map((mode) =>
      (mode === 'entries' ? right : left).map((list) =>
        mode === 'strike' ? ordered(list, spans) : compare(list, spans, mode),
      ),
    )
  })
}

function gates() {
  const results = []
  for (const row of layout) {
    const band = reference(row)
    const total = row.seconds * 1000
    if (!band || band[0] * total < 1 || (1 - band[0]) * total < 1) continue
    const model = swing(input(row))
    const frameHits = [24, 60, 144].map((hz) =>
      instants(row.seconds, { hz, phase: 0 }).find((t) => model.at(t).gap <= 0),
    )
    for (const offset of [-0.1, 0.1, 0]) {
      const at = band[0] + offset / total
      const samples = frameHits.map((t) => (t == null ? 'clear' : t < at ? 'body' : 'parry'))
      function resolve(tolerance, budget) {
        let work = 0
        const trace = (options) => {
          const out = model.trace({ ...options, tolerance, budget })
          work += out.samples
          return out
        }
        const result = strike({
          start: 0,
          end: 1,
          candidates: [
            { kind: 'body', actor: 1, part: 0, end: at, trace },
            { kind: 'parry', actor: 1, part: 1, start: at, trace },
          ],
        })
        const event = result.events[0]
        return [
          result.issue?.reason || event?.kind || 'clear',
          work,
          event ? Math.round(event.at * total * 1e6) : null,
        ]
      }
      const first = resolve(1e-5, 96)
      const refined = ['body', 'parry', 'clear'].includes(first[0]) ? null : resolve(1e-10, 1024)
      results.push([row.id, Math.round(band[0] * total * 1e6), offset, ...samples, first, refined])
    }
  }
  return results
}
function record(file, value) {
  const data = JSON.stringify(value)
  const name = new URL(file + '.json.gz', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(name, gzipSync(data, { level: 9 }))
  else if (gunzipSync(readFileSync(name)).toString() !== data) throw Error(name + ' changed')
  console.log(file, value.length)
}

const fixtures = JSON.parse(gunzipSync(readFileSync(new URL('window-cases.json.gz', import.meta.url))))
record('window-runs', fixtures.map(simulate))
record('parry-runs', gates())
