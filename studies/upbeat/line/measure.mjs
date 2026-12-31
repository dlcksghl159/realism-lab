// Run the clock shipped with the skill. No rendering packages are required.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { poseClock, jumpClock } from '../../../skills/realism-lab/scripts/retime.mjs'

const url = (name) => new URL(name, import.meta.url)
const rows = new Map()
const one = (file, fields) => {
  const entries = [fields.split(' ')]
  rows.set(file, entries)
  return (...values) => {
    assert.equal(values.length, entries[0].length)
    entries.push(values)
  }
}
const full = one(
  'aligned',
  'curve take ticks apex attachment all falseClear falseMiss gameTies drawTies sparse sparseClear sparseMiss far farClear farMiss sumPx peakPx',
)
const speed = one('speed', 'curve take ticks depart approach leave land slow fast')
const lag = one(
  'delay',
  'curve take quarter reference all falseClear falseMiss gameTies drawTies sumPx peakPx',
)
const stress = one('stress', 'curve source apex first second accepted')
const witness = one('examples', 'curve take promise tick mark gameHeight drawnHeight')
const close = (a, b, eps = 1e-9) =>
  assert.ok(Number.isFinite(a) && Math.abs(a - b) < eps, [a, b].join(' vs '))
const fixed = (n) => n.toFixed(8)
const height = (u) => 584 * u * (1 - u)
const styles = ['linear', 'cubic', 'rational']
const directions = ['N', 'U', 'D']

function assess(n, reference, picture) {
  let total = 0,
    high = 0,
    low = 0,
    gameTies = 0,
    drawTies = 0
  let sparse = 0,
    sparseHigh = 0,
    sparseLow = 0,
    far = 0,
    farHigh = 0,
    farLow = 0,
    sum = 0,
    peak = 0
  const example = {}
  for (let k = 1; k < n; k++) {
    const a = reference(k),
      b = picture(k)
    assert.ok(a >= 0 && a <= 146 + 1e-9 && b >= 0 && b <= 146 + 1e-9)
    const change = Math.abs(a - b)
    sum += change
    peak = Math.max(peak, change)
    for (let y = 1; y <= 146; y++) {
      const da = a - y,
        db = b - y,
        yes = da >= -1e-9,
        see = db >= -1e-9
      const up = see && !yes,
        down = !see && yes
      total++
      high += up
      low += down
      gameTies += Math.abs(da) < 1e-9
      drawTies += Math.abs(db) < 1e-9
      if (y % 8 === 4) {
        sparse++
        sparseHigh += up
        sparseLow += down
      }
      if (Math.min(Math.abs(da), Math.abs(db)) > 2 + 1e-9) {
        far++
        farHigh += up
        farLow += down
      }
      if (up || down) example[up ? 'clear' : 'miss'] ??= [k, y, fixed(a), fixed(b)]
    }
  }
  return {
    base: [total, high, low, gameTies, drawTies],
    other: [sparse, sparseHigh, sparseLow, far, farHigh, farLow],
    px: [fixed(sum), fixed(peak)],
    example,
  }
}

for (const curve of styles)
  for (const take of directions)
    for (let n = 12; n <= 120; n += 2) {
      const clock = jumpClock(n, take, curve)
      const reverse = jumpClock(n, take === 'N' ? 'N' : take === 'U' ? 'D' : 'U', curve)
      const s = clock.apex / n
      assert.equal(clock.at(s), 0.5)
      assert.equal(clock.at(0), 0)
      assert.equal(clock.at(1), 1)
      let previous = -1
      for (let j = 0; j <= 512; j++) {
        const u = j / 512,
          v = clock.at(u)
        if (take === 'N') assert.equal(v, u)
        assert.ok(v > previous)
        previous = v
        close(1 - reverse.at(1 - u), v)
        const rate = clock.speed(u)
        assert.ok(rate > 0 && clock.minSpeed <= rate + 1e-9 && clock.maxSpeed >= rate - 1e-9)
        if (j > 0 && j < 512 && Math.abs(u - s) > 1e-5)
          close((clock.at(u + 1e-6) - clock.at(u - 1e-6)) / 2e-6, rate, 1e-7)
      }
      const endpoints = [
        clock.speed(0),
        clock.speed(s, 'left'),
        clock.speed(s, 'right'),
        clock.speed(1),
      ]
      const probes = [...endpoints, clock.speed(s / 2), clock.speed((1 + s) / 2)]
      close(Math.min(...probes), clock.minSpeed)
      close(Math.max(...probes), clock.maxSpeed)
      speed(curve, take, n, ...[...endpoints, clock.minSpeed, clock.maxSpeed].map(fixed))
      for (const attachment of ['pose', 'body']) {
        const at = (k) => height(k / n)
        const seen = attachment === 'pose' ? at : (k) => height(clock.at(k / n))
        const r = assess(n, at, seen)
        full(curve, take, n, clock.apex, attachment, ...r.base, ...r.other, ...r.px)
        if (n !== 60 || attachment === 'pose') continue
        for (const [answer, record] of Object.entries(r.example))
          witness(curve, take, answer, ...record)
        for (let q = 0; q < 4; q++)
          for (const ref of ['line', 'delayed']) {
            const t = assess(
              n,
              (k) => at(k + (ref === 'line' ? 0 : q / 4)),
              (k) => seen(k + q / 4),
            )
            lag(curve, take, q, ref, ...t.base, ...t.px)
          }
      }
    }

for (const curve of styles)
  for (const b of [10, 20, 30])
    for (let k = 1; k < 60; k++) {
      const classify = (y, x) =>
        curve !== 'cubic' || 3 * y > x ? 'forward' : 3 * y === x ? 'stall' : 'reverse'
      const l = classify(b, k),
        r = classify(60 - b, 60 - k)
      const valid = l === 'forward' && r === 'forward'
      const build = () =>
        poseClock(
          [
            [0, 0],
            [k / 60, b / 60],
            [1, 1],
          ],
          curve,
        )
      if (!valid) assert.throws(build, /stall/)
      else {
        const c = build()
        assert.equal(c.at(k / 60), b / 60)
        let old = -1
        for (let j = 0; j <= 600; j++) {
          const v = c.at(j / 600)
          assert.ok(v > old && c.speed(j / 600) > 0)
          old = v
        }
      }
      stress(curve, b, k, l, r, +valid)
    }

for (const [name, record] of rows) {
  const out = record.map((fields) => fields.join('\t')).join('\n') + '\n'
  if (process.argv.includes('--write')) writeFileSync(url(name + '.tsv'), out)
  assert.equal(readFileSync(url(name + '.tsv'), 'utf8'), out)
  console.log(name, record.length - 1)
}

// Reject invalid inputs and copy the caller's timing anchors.
for (const points of [
  null,
  [],
  [[0, 0]],
  [
    [0, 0],
    [1, 0.5],
  ],
  [
    [0, 0],
    [0, 0.9],
    [1, 1],
  ],
  [
    [0, 0],
    [0.4, 0.4],
    [0.6, 0.3],
    [1, 1],
  ],
  [
    [0, 0],
    [0.1, null],
    [1, 1],
  ],
])
  assert.throws(() => poseClock(points), RangeError)
for (const x of [1, 3, Infinity, 1e8, null]) assert.throws(() => jumpClock(x), RangeError)
for (const x of [-1, 1.001, NaN, Infinity, '0.5']) assert.throws(() => jumpClock(60).at(x), RangeError)
assert.throws(() => jumpClock(60, 'Q'), RangeError)
assert.throws(() => jumpClock(60, 'U', 'other'), RangeError)
assert.throws(() => jumpClock(60).speed(0, 'above'), RangeError)

const points = [
  [0, 0],
  [0.15, 0.2],
  [0.33, 0.5],
  [0.8, 0.6],
  [1, 1],
]
const general = poseClock(points, 'rational')
points[2][0] = 0.5
assert.equal(general.at(0.33), 0.5)
for (let i = 0; i < 10000; i++) assert.ok(general.at(i / 1e4) < general.at((i + 1) / 1e4))
