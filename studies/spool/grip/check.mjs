import assert from 'node:assert/strict'
import { Pickup, travelWindow } from '../../../skills/realism-lab/scripts/pickup.mjs'
import { hit, methods, radii } from './trips.mjs'

const p = new Pickup()
assert.equal(p.begin(hit(84)), false)
assert.ok(p.begin(hit(0)))
assert.equal(p.move(5, 80, 0), null)
assert.equal(p.cancel(5), false)
assert.equal(p.move(0, 6, 0), 'press')
assert.equal(p.move(0, 6 + 1e-7, 0), 'drag')
assert.equal(p.move(0, 0, 0), 'drag')
assert.equal(p.dragging, 'spool')
assert.equal(p.finish(hit(84, 0, 28)).action, 'cancel')
assert.equal(p.selected, null)
assert.ok(p.begin(hit(0)))
assert.equal(p.finish(hit(2)).action, 'select')
assert.equal(p.begin(hit(84, 3, 32)), false)
assert.equal(p.selected, null)
assert.ok(p.begin(hit(0)))
assert.equal(p.move(0, NaN, 0), 'cancel')
assert.equal(p.owner, null)
assert.equal(p.finish(hit(84)), null)
assert.ok(p.begin(hit(0)))
assert.equal(p.finish({ ...hit(84), drop: null }).action, 'cancel')
assert.ok(p.begin(hit(0)))
assert.deepEqual(p.finish({ ...hit(84), drop: 0, site: null }), {
  action: 'drop',
  method: 'drag',
  site: 0,
  item: 'spool',
  revision: 27,
})
assert.ok(p.begin({ ...hit(0), item: 0 }))
assert.deepEqual(p.finish({ ...hit(1), item: 0 }), { action: 'select', item: 0 })
assert.ok(p.begin(hit(84)))
assert.equal(p.finish({ ...hit(84), site: 'changed' }).action, 'cancel')
assert.equal(p.selected, null)
assert.ok(p.begin(hit(0)))
assert.equal(p.finish(hit(0)).action, 'select')
assert.ok(p.begin({ ...hit(0), item: 1 }))
assert.equal(p.finish({ ...hit(0), item: 1 }).item, 1)
assert.ok(p.begin(hit(84, 2)))
assert.equal(p.cancel(), true)
assert.equal(p.finish(hit(84, 2)), null)
assert.equal(p.begin(hit(84, 1)), false)

assert.throws(() => new Pickup({ method: 'hold' }))
assert.throws(() => new Pickup({ travel: -1 }))
assert.throws(() => p.begin(hit(0, null)))
assert.throws(() => p.begin({ ...hit(0), item: {} }))
assert.throws(() => p.begin(hit(NaN, 0, NaN)))
assert.throws(() => p.begin({ ...hit(0), x: Infinity }))
assert.throws(() => travelWindow([{ method: 'tap', points: [[0, 0]] }]))
assert.throws(() =>
  travelWindow([
    {
      method: 'tap',
      points: [
        [0, 0],
        [0, '1'],
      ],
    },
  ]),
)
assert.throws(() =>
  travelWindow([
    {
      method: 'drag',
      points: [
        [-1e308, 0],
        [1e308, 0],
      ],
    },
  ]),
)
assert.throws(() =>
  travelWindow([
    {
      method: 'hold',
      points: [
        [0, 0],
        [1, 1],
      ],
    },
  ]),
)

// Sweep a fixed reach across two thresholds. Derive the expectation without Tap.
let checked = 0
for (const method of methods)
  for (const travel of radii)
    for (const through of [0, 1, 2, 5, 6, 7, 9, 12, 20, 84, 104])
      for (const end of [-13, -12, 0, 2, 12, 13, 45, 71, 72, 84, 96, 97])
        for (const interrupt of ['none', 'change', 'loss', 'blur']) {
          const c = new Pickup({ method, travel })
          assert.ok(c.begin(hit(0)))
          assert.equal(c.begin(hit(0, 8)), false)
          c.move(0, through, 0)
          assert.equal(c.finish(hit(84, 8)), null)
          if (interrupt === 'loss') c.cancel(0)
          if (interrupt === 'blur') c.cancel()
          const outcome = c.finish(hit(end, 0, interrupt === 'change' ? 91 : 27))
          const fit = end >= 72 && end <= 96
          const left = through > travel || Math.abs(end) > travel
          const drag = interrupt === 'none' && method !== 'tap' && left && fit
          const tap = interrupt === 'none' && method !== 'drag' && !left && Math.abs(end) <= 12
          assert.equal(outcome?.action === 'drop', drag)
          assert.equal(outcome?.action === 'select', tap)
          assert.equal(c.selected === 'spool', tap)
          assert.equal(c.owner, null)
          assert.equal(c.finish(hit(84)), null)
          assert.equal(c.cancel(0), false)
          assert.equal(c.begin(hit(84, 4)), tap)
          assert.equal(c.finish(hit(84, 4))?.action === 'drop', tap)
          assert.equal(c.selected, null)
          checked++
        }
console.log(checked, 'interleaved trips with independent expected actions')

let bounds = 0
const scale = [0, 1e-11, 1e-9, 1.1e-9, 2e-9, 5, 5 + Number.EPSILON * 4, 5 + 1e-8, 6, 8, 12, 1e100]
for (const lo of scale)
  for (const hi of scale) {
    const pair = [
      {
        method: 'tap',
        points: [
          [0, 0],
          [lo, 0],
        ],
      },
      {
        method: 'drag',
        points: [
          [0, 0],
          [hi, 0],
        ],
      },
    ]
    const { sample } = travelWindow(pair)
    if (lo >= hi || hi <= 1e-9) assert.equal(sample, null)
    else {
      assert.ok(Number.isFinite(sample))
      const t = new Pickup({ travel: sample })
      assert.ok(t.begin(hit(0)))
      assert.equal(t.move(0, lo, 0), 'press')
      assert.equal(t.move(0, hi, 0), 'drag')
    }
    bounds++
  }
console.log(bounds, 'threshold pairs, including subpixel and extreme scales')
