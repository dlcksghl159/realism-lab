import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { actions, events, edits, sheet, rate, rain } from './cue-sheet.mjs'
import { behavior, RELEASE, BEAT, TOUCH } from '../../../web/reed/track.mjs'
import { crossings, liveCues } from '../../../web/reed/beats.mjs'
import { fps } from './timeline.mjs'

const data = sheet()
const folder = process.argv.find((v) => v.startsWith('--sheet='))?.slice(8)
if (folder) writeFileSync(folder, JSON.stringify(data, null, 2) + '\n')
const csv = (rows) =>
  [Object.keys(rows[0]), ...rows.map(Object.values)].map((row) => row.join(',')).join('\n') + '\n'
const round = (n) => +n.toFixed(6)
const stats = (values) => {
  const a = values.slice().sort((a, b) => a - b)
  return [a[0], a[Math.floor(a.length * 0.5)], a[Math.floor(a.length * 0.95)], a.at(-1)].map(round)
}
const presented = []
for (const [index, clip] of edits.entries()) {
  const { start, end, source } = clip
  const a = Math.round(start * rate),
    b = Math.round(end * rate)
  const lo = source(a / rate),
    hi = source(b / rate)
  for (const event of events) {
    const found = data.events.filter((e) => e.id === event.id && e.edit === index)
    const { at, id } = event
    if (at < lo || at >= hi) {
      assert.equal(found.length, 0)
      continue
    }
    assert.equal(found.length, 1)
    const e = found[0]
    // Locate the first integer sample whose center belongs after the cue.
    let low = a,
      high = b
    while (low < high) {
      const j = Math.floor((low + high) / 2)
      if (source(j / rate) < at) low = j + 1
      else high = j
    }
    const nearest = low === a || source((low - 0.5) / rate) <= at ? low : low - 1
    assert.equal(Math.min(nearest, b - 1), e.sample)
    assert(e.time >= start && e.time < end)
    assert(Math.abs(source(e.time) - at) < 1e-12)
    // A detector reading the center pose can first see it at this frame.
    let frame = Math.round(start * fps)
    while (frame < Math.round(end * fps) && source((frame + 0.5) / fps) < at) frame++
    const visible = frame < Math.round(end * fps)
    const late = (at) => round((at - e.time) * 1000)
    presented.push({
      id,
      edit: index,
      time: round(e.time),
      sample: e.sample,
      errorMS: late(e.sample / rate),
      centerMS: visible ? late((frame + 0.5) / fps) : '',
      limited: +e.limited,
    })
  }
}
assert.equal(presented.length, data.events.length)
for (const [name, f] of [
  ['actors', (r) => !r.id.startsWith('drop')],
  ['drops', (r) => r.id.startsWith('drop')],
  ['all', (r) => true],
]) {
  const rows = presented.filter(f),
    visible = rows.filter((r) => r.centerMS !== '')
  console.log(
    name,
    rows.length,
    'center missing',
    rows.length - visible.length,
    'ms',
    stats(visible.map((q) => q.centerMS)),
    'limited',
    rows.filter((q) => q.limited).length,
    'abs sample ms',
    stats(rows.map((q) => Math.abs(q.errorMS))),
  )
}
const legacy = (from, to) => {
  const a = behavior(from),
    b = behavior(to),
    log = []
  if (a.clock > b.clock || b.clock - a.clock > 0.15) return log
  if (b.spread >= 0.6 && Math.floor(a.pulse) !== Math.floor(b.pulse))
    log.push('wing' + Math.floor(b.pulse))
  for (const [id, t] of [
    ['entry', 0.164],
    ['exit', 0.349],
  ])
    if (a.t < t && t <= b.t) log.push(id)
  return log
}
const expected = new Map(actions.filter((a) => a.id !== 'perch').map((e) => [e.id, e.at]))
const results = []
const group = (speed, name, steps) => {
  const rows = Object.fromEntries(
    ['previous', 'crossed', 'admitted'].map((path) => [
      path,
      {
        speed,
        name,
        path,
        expected: 0,
        matched: 0,
        missing: 0,
        extra: 0,
        early: 0,
        late: 0,
        entry: [],
        exit: [],
        errors: [],
      },
    ]),
  )
  for (let phase = 0; phase < 24; phase++) {
    const seen = { previous: new Set(), crossed: new Set(), admitted: new Set() }
    let from = RELEASE - 0.44 - (((phase + 0.5) / 24) * steps[0] * speed) / 1000
    for (let j = 0; from < RELEASE + TOUCH + 0.34; j++) {
      const to = from + (steps[j % steps.length] * speed) / 1000
      const now = {
        previous: legacy(from, to),
        crossed: crossings(from, to).map((e) => e.id),
        admitted: liveCues(from, to).map((e) => e.id),
      }
      for (const [k, log] of Object.entries(now)) {
        const r = rows[k]
        for (const id of log) {
          if (id === 'perch') continue
          if (!expected.has(id) || seen[k].has(id)) {
            r.extra++
            continue
          }
          seen[k].add(id)
          r.matched++
          const delay = ((to - expected.get(id)) * 1000) / speed
          if (delay < -1e-7) r.early++
          if (delay > steps[j % steps.length] + 1e-7) r.late++
          if (id === 'entry' || id === 'exit') r[id].push(delay)
          r.errors.push(delay)
        }
      }
      from = to
    }
    for (const [k, r] of Object.entries(rows)) {
      r.expected += expected.size
      r.missing += expected.size - seen[k].size
    }
  }
  for (const { entry, exit, errors, ...r } of Object.values(rows)) {
    const [min, median, p95, max] = stats(errors)
    assert.equal(r.missing + r.matched, r.expected)
    if (r.path === 'crossed') assert.equal(r.missing + r.extra + r.early + r.late, 0)
    results.push({
      ...r,
      min,
      median,
      p95,
      max,
      entryMedian: stats(entry)[1],
      exitMedian: stats(exit)[1],
    })
  }
}
for (const speed of [1, 0.25]) {
  for (const h of [120, 60, 30, 20, 10]) group(speed, String(h), [1000 / h])
  group(speed, 'uneven', [16, 16, 17, 50, 9, 100, 17, 28, 22])
}
for (const k of ['previous', 'crossed', 'admitted']) {
  const subset = results.filter((r) => r.path === k)
  const sum = (x) => subset.reduce((a, r) => a + r[x], 0)
  console.log(
    k,
    Object.fromEntries(
      ['expected', 'matched', 'missing', 'extra', 'early', 'late'].map((x) => [x, sum(x)]),
    ),
  )
}
assert.equal(rain.length, 723)
assert.equal(actions.filter((a) => a.id.startsWith('wing')).length, 30)
assert.equal(BEAT, 16)
if (process.argv.includes('--record')) {
  writeFileSync(new URL('live.csv', import.meta.url), csv(results))
  writeFileSync(new URL('edit.csv', import.meta.url), csv(presented))
}
