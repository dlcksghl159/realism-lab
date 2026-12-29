/** Authoring checks. --tables sends every state to the separate Python reader. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { jobs } from '../../web/line/jobs.mjs'
import {
  room,
  valid,
  solved,
  read,
  position,
  choices,
  transfer,
  inverse,
  matches,
  code,
  decode,
} from '../../web/line/yard.mjs'
import { distanceField } from '../../web/line/solve.mjs'
import { inspectPuzzle } from '../../skills/realism-lab/scripts/puzzle.mjs'
const tables = process.argv.includes('--tables')
const data = []
let locations = 0,
  edges = 0
const mask = (actions) => actions.reduce((v, a) => v | (1 << a), 0)
const ids = new Set()
for (const job of jobs) {
  const { start, order, track, id } = job
  assert(valid(start, job) && !solved(start, job))
  assert(!ids.has(id))
  ids.add(id)
  const pair = distanceField(job),
    single = distanceField(job, 1)
  const d = pair.distance(start),
    best = pair.first(start),
    route = pair.route(start),
    singles = single.route(start)
  let reversed = 0,
    walk = start
  for (const action of route) {
    const next = transfer(walk, action)
    assert(valid(next, job))
    assert.deepEqual(transfer(next, inverse(action)), walk)
    walk = next
  }
  assert(solved(walk, job))
  const graph = [],
    goals = [],
    table = {},
    histogram = [],
    traps = []
  let shortcut = 0,
    required = 0
  for (const [key, count] of pair.field) {
    const rows = read(key)
    const won = solved(rows, job)
    assert.equal(won, count === 0)
    if (won) goals.push(key)
    const options = choices(rows)
    const fastest = pair.first(rows)
    assert(won || fastest.length > 0)
    const suffix = matches(rows, job),
      potential = []
    const one = single.distance(rows)
    if (!Number.isFinite(one)) required++
    else if (count < one) shortcut++
    for (const move of options) {
      const to = transfer(rows, move),
        k = position(to)
      assert.deepEqual(transfer(to, inverse(move)), rows)
      assert(pair.field.has(k))
      const { from, to: dest, n } = decode(move)
      assert.equal(code(from, dest, n), move)
      potential.push(matches(to, job))
      if (!tables) graph.push([key, move, k, n === 2 ? ['pair'] : []])
      reversed++
    }
    const max = Math.max(...potential)
    if (!won && max > suffix && fastest.every((m) => matches(transfer(rows, m), job) < max))
      traps.push(key)
    table[key] = [
      count,
      mask(options),
      mask(fastest),
      Number.isFinite(one) ? one : -1,
      mask(single.first(rows)),
    ]
    histogram[count] = (histogram[count] ?? 0) + 1
  }
  if (tables) {
    console.log(JSON.stringify({ start, order, track, id, table }))
    continue
  }
  const report = inspectPuzzle({
    start: position(start.map((row) => [...row].map((k) => (order.includes(k) ? k : '.')).join(''))),
    goals,
    edges: graph,
    lesson: 'pair',
  })
  assert.equal(report.stuckStates, 0)
  assert.equal(report.minimum, d)
  assert.deepEqual(report.first, best)
  assert.equal(report.withoutLesson?.length ?? null, singles?.length ?? null)
  const opening = choices(start).map((move) => ({
    move,
    suffix: matches(transfer(start, move), job),
    remaining: pair.distance(transfer(start, move)),
  }))
  const result = {
    id,
    start,
    order,
    track,
    minimum: d,
    first: best,
    route,
    singles,
    pair: report.lesson,
    opening,
    projected: pair.field.size,
    reachableBeforeFinish: report.reachable,
    edges: reversed,
    histogram,
    shortcut,
    required,
    traps,
  }
  locations += pair.field.size
  edges += reversed
  data.push(result)
  console.log(
    id,
    'moves',
    route.length,
    singles?.length ?? 'unavailable',
    report.lesson,
    'first',
    best,
    'shortcuts',
    shortcut,
    'required',
    required,
    'greedy failures',
    traps.length,
  )
}
if (!tables) {
  const path = new URL('jobs.json', import.meta.url)
  const result = { room, locations, edges, data }
  if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(result, null, 2) + '\n')
  else assert.deepEqual(JSON.parse(await readFile(path)), result)
  console.log(data.length, 'jobs', locations, 'states', edges, 'moves checked in both directions')
}
