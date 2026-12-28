/** Observe the installed receiver in each partition layout. */
import assert from 'node:assert/strict'
import { hearingFloor, direction } from '../../skills/realism-lab/scripts/hearing.mjs'
import { Track } from '../../skills/realism-lab/scripts/track.mjs'

const Z = Array.from({ length: 10 }, (_, i) => 500 + i * 1000)
const partitions = {
  L: [
    [0, 1000],
    [2500, 10000],
  ],
  R: [
    [0, 7500],
    [9000, 10000],
  ],
  W: [
    [0, 2000],
    [8000, 10000],
  ],
  D: [
    [0, 1000],
    [2500, 7500],
    [9000, 10000],
  ],
  X: [[0, 10000]],
}
function make(plan) {
  const boxes = []
  for (let i = 0; i < plan.length; i++) {
    const x = (i + 1) * 4000
    for (const [lo, hi] of partitions[plan[i]]) boxes.push([x - 180, lo, x + 180, hi])
  }
  return hearingFloor([0, 0, (plan.length + 1) * 4000, 10000], boxes)
}
const MAX = 40000
function reaction(listener, point) {
  const track = new Track({ sight: 12, noise: 9 })
  const contact = track.step(0, 0, [{ kind: 'noise', id: 4, at: 0, round: 0, point }])
  assert.equal(contact.mode, 'investigate')
  assert.deepEqual(contact.goal, point)
  const { pan, sector } = direction(listener, [1, 0], contact.goal)
  return [contact.goal, pan, sector]
}
const observations = []
function collect(plan) {
  const floor = make(plan)
  const cuts = plan.length === 2 ? [make('X' + plan[1]), make(plan[0] + 'X')] : []
  const restored = cuts.map(() => make(plan))
  const points = Z.map((z) => [2000 + 4000 * plan.length, z])
  const back = points.map((source) => floor.listen(source))
  const rows = [],
    pairs = [],
    doors = [0, 0, 0, 0]
  for (const z of Z) {
    const listener = [2000, z],
      tree = floor.listen(listener)
    const closed = cuts.map((f) => f.listen(listener))
    const reopened = restored.map((f) => f.listen(listener))
    const same = new Map()
    for (const [i, s] of points.entries()) {
      const a = tree.path(s),
        b = back[i].path(listener)
      const report = tree.hear(s, MAX)
      assert(report && a && b)
      assert.deepEqual(Object.keys(report).sort(), ['direct', 'point'])
      assert.deepEqual(report.point, a.points[1])
      assert.equal(report.direct, a.points.length === 2)
      const bits = [0, 1, 3, 6, 10, 14].reduce(
        (n, m, j) => n + Number(!!tree.hear(s, 4000 * plan.length + 1000 * m)) * (1 << j),
        0,
      )
      rows.push([a.points.slice(1, -1), b.points.slice(1, -1), bits])
      if (!report.direct) {
        const key = report.point.join()
        if (!same.has(key)) same.set(key, [])
        same.get(key).push([s, report.point])
      }
      for (const [k, wall] of closed.entries()) {
        doors[0]++
        doors[1] += Number(!!tree.hear(s, MAX))
        doors[2] += Number(!!wall.hear(s, MAX))
        const returns = reopened[k].hear(s, MAX)
        if (returns) doors[3]++
        assert.deepEqual(returns, report)
      }
    }
    for (const group of same.values())
      if (group.length > 1) {
        const cases = [group[0], group.at(-1)]
        const trial = cases.map(([s, p]) => [s[1], reaction(listener, p), reaction(listener, s)])
        assert.deepEqual(trial[0][1], trial[1][1])
        assert.notDeepEqual(trial[0][2][0], trial[1][2][0])
        pairs.push([z, ...trial])
      }
  }
  observations.push([plan, rows, pairs, doors])
}
function generate(plan, n) {
  if (!n) return collect(plan)
  for (const c of 'LRWD') generate(plan + c, n - 1)
}
for (let n = 1; n <= 4; n++) generate('', n)
process.stdout.write(JSON.stringify(observations) + '\n')
