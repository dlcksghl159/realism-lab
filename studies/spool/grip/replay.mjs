import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Pickup, travelWindow } from '../../../skills/realism-lab/scripts/pickup.mjs'
import { cases, methods, radii, hit } from './trips.mjs'

const table = ['method\ttravel\ttrace\tgoal\tresult\tselected\thistory']
const token = (e) =>
  !e ? '.' : e.action === 'select' ? 'S' : e.action === 'cancel' ? 'X' : e.method === 'drag' ? 'D' : 'T'

for (const method of methods)
  for (const travel of radii) {
    for (const [name, goal, strokes] of cases) {
      const session = new Pickup({ method, travel })
      const log = []
      const drops = []
      for (const stroke of strokes) {
        session.begin(hit(stroke[0]))
        for (const x of stroke.slice(1, -1)) session.move(0, x, 0)
        const result = session.finish(hit(stroke.at(-1)))
        log.push(token(result))
        if (result?.action === 'drop') {
          assert.equal(result.item, 'spool')
          assert.equal(result.site, 'east')
          assert.equal(result.revision, 27)
          drops.push(result.method)
        }
        assert.equal(session.cancel(0), false) // late loss of capture
        assert.equal(session.finish(hit(84)), null)
        assert.equal(session.owner, null)
      }
      assert.ok(drops.length <= 1)
      table.push(
        [
          method,
          travel,
          name,
          goal,
          drops[0] ?? 'none',
          +(session.selected !== null),
          log.join(''),
        ].join('\t'),
      )
    }
  }

if (process.argv.includes('--table')) process.stdout.write(table.join('\n') + '\n')
else {
  const text = readFileSync(new URL('./trips.tsv', import.meta.url), 'utf8')
  assert.equal(table.join('\n'), text.trim().replaceAll('\r\n', '\n'))
  console.log(table.length - 1, 'trips replayed')
}

function traces(positions, method = 'tap') {
  return positions.map((path) => ({ method, points: path.map((x) => (Array.isArray(x) ? x : [x, 0])) }))
}

const taps = traces([
  [0, 0],
  [0, 2],
  [84, 89],
  [
    [3, 4],
    [0, 0],
  ],
])
const drag = traces(
  [
    [0, 45, 2],
    [0, 9, 2],
    [0, 84],
  ],
  'drag',
)
assert.deepEqual(travelWindow([...taps, ...drag]), { lower: 5, upper: 9, tap: 2, drag: 5, sample: 7 })
const downUp = drag.map(({ method, points }) => ({ method, points: [points[0], points.at(-1)] }))
assert.deepEqual(travelWindow([...taps, ...downUp]), {
  lower: 5,
  upper: 2,
  tap: 2,
  drag: 4,
  sample: null,
})
assert.deepEqual(travelWindow([...traces([[0, 2]]), ...traces([[0, 2]], 'drag')]), {
  lower: 2,
  upper: 2,
  tap: 0,
  drag: 1,
  sample: null,
})
