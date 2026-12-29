import assert from 'node:assert/strict'
import { distances, inspectPuzzle } from '../skills/realism-lab/scripts/puzzle.mjs'

assert.throws(() => distances([0], (x) => [x + 1], 100), /budget/)
assert.throws(() => distances([], (x) => [], 2))
assert.throws(() => distances([0], (x) => [{}], 2))
assert.throws(() =>
  inspectPuzzle({
    start: 0,
    goals: [1],
    edges: [
      [0, 'go', 1],
      [0, 'go', 2],
    ],
  }),
)
assert.deepEqual(inspectPuzzle({ start: 0, goals: [0], lesson: 'g', edges: [[0, 'foo', 3]] }), {
  reachable: 1,
  unreachable: [3],
  stuckStates: 0,
  trap: null,
  minimum: 0,
  first: [],
  path: [],
  withoutLesson: [],
  lesson: 'optional',
})
assert.equal(inspectPuzzle({ start: 0, goals: [1], lesson: 'g', edges: [] }).lesson, 'unsolved')
assert.deepEqual(
  inspectPuzzle({
    start: 0,
    goals: [1],
    edges: [
      [0, 'ask', 1, ['g']],
      [0, 'turn', 2],
      [2, 'turn', 3],
      [3, 'turn', 2],
      [1, 'out', 9],
    ],
    lesson: 'g',
  }),
  {
    reachable: 4,
    unreachable: [9],
    stuckStates: 2,
    trap: { state: 2, actions: ['turn'] },
    minimum: 1,
    first: ['ask'],
    path: ['ask'],
    withoutLesson: null,
    lesson: 'required',
  },
)
let seed = 99
const number = (m) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 5) % m
const attempts = 2048
const lessons = new Set()
// Independent reference. All pairs, directed, with and without one marked family of edges.
for (let i = 0; i < attempts; i++) {
  const n = number(15) + 2,
    start = number(n),
    goals = Array.from(new Set([number(n), number(n)]))
  const edges = []
  for (let j = 0; j < n; j++) {
    for (let a = 0, m = number(6); a < m; a++)
      edges.push([j, a, number(n), number(3) === 1 ? ['trick'] : []])
  }
  const report = inspectPuzzle({ start, goals, edges, lesson: 'trick' })
  const search = (omit) => {
    const m = Array.from({ length: n }, (_, j) =>
      Array.from({ length: n }, (_, k) => (j === k ? 0 : Infinity)),
    )
    for (const [a, , b, tags] of edges)
      if (a !== b && !goals.includes(a) && !(omit && tags.length)) m[a][b] = 1
    for (let k = 0; k < n; k++)
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++) m[a][b] = Math.min(m[a][b], m[a][k] + m[k][b])
    return { m, cost: Array.from({ length: n }, (_, a) => Math.min(...goals.map((b) => m[a][b]))) }
  }
  const { m, cost } = search(false),
    ablation = search(true).cost
  const solved = Number.isFinite(cost[start])
  assert.equal(report.minimum, solved ? cost[start] : null)
  assert.equal(report.reachable, m[start].filter(Number.isFinite).length)
  const stuck = m[start].flatMap((d, k) => (Number.isFinite(d) && !Number.isFinite(cost[k]) ? [k] : []))
  assert.equal(report.stuckStates, stuck.length)
  const reachableIds = new Set([start, ...goals, ...edges.flatMap((e) => [e[0], e[2]])])
  assert.deepEqual(
    new Set(report.unreachable),
    new Set([...reachableIds].filter((k) => !Number.isFinite(m[start][k]))),
  )
  const trace = (path, omit = false) => {
    let k = start
    for (const a of path) {
      const e = edges.find((r) => r[0] === k && r[1] === a)
      assert(e && !goals.includes(k) && (!omit || !e[3].length))
      k = e[2]
    }
    return k
  }
  if (stuck.length) {
    const { actions, state } = report.trap
    assert(stuck.includes(state))
    assert.equal(trace(actions), state)
    assert.equal(actions.length, Math.min(...stuck.map((k) => m[start][k])))
  } else assert.equal(report.trap, null)
  assert.deepEqual(
    report.first,
    edges.filter(([u, , v]) => u === start && solved && cost[v] === cost[start] - 1).map((r) => r[1]),
  )
  if (solved) {
    assert.equal(report.path.length, cost[start])
    assert(goals.includes(trace(report.path)))
  } else assert.equal(report.path, null)
  if (Number.isFinite(ablation[start])) {
    assert.equal(report.withoutLesson.length, ablation[start])
    assert(goals.includes(trace(report.withoutLesson, true)))
  } else assert.equal(report.withoutLesson, null)
  assert.equal(
    report.lesson,
    !solved
      ? 'unsolved'
      : !Number.isFinite(ablation[start])
        ? 'required'
        : cost[start] === ablation[start]
          ? 'optional'
          : 'shorter',
  )
  lessons.add(report.lesson)
}
assert.equal(lessons.size, 4)
console.log(
  attempts,
  'directed puzzles with multiple goals and optional lessons matched all-pairs checks',
)
