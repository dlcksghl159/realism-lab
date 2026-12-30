/** Compare both game views with direct clipping and the independent research tables. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  plan,
  cut,
  inspect,
  delivery,
  LEADS,
  TO_WIDE,
  LAST_EARLY,
  FIRST_LATE,
  GATE,
} from '../web/glass/motion.mjs'
import { region, sight, rig } from '../web/glass/lens.mjs'

const rows = async (file) => {
  const [head, ...data] = (
    await readFile(new URL('../studies/threshold/' + file, import.meta.url), 'utf8')
  )
    .trim()
    .split(/\r?\n/)
  const keys = head.split('\t')
  return data.map((line) =>
    Object.fromEntries(line.split('\t').map((v, i) => [keys[i], Number.isNaN(+v) ? v : +v])),
  )
}
function same(a, b, eps = 1e-9) {
  assert(Math.abs(a - b) < eps, [a, b, Math.abs(a - b)].join(' '))
}

for (const [i, item] of (await rows('sources/cases.tsv')).entries()) {
  const press = -TO_WIDE - LEADS[i]
  const row = inspect(press)
  same(item.turn_start_s, press)
  same(item.worst_s, row.at)
  same(item.gap, row.gap)
  for (const [label, key] of [
    ['sweep', 'hit'],
    ['center', 'center'],
    ['box', 'box'],
  ])
    assert.equal(row[key], item[label] === 'hit')
}
for (const press of [LAST_EARLY, FIRST_LATE]) {
  const r = inspect(press)
  same(r.gap, 0)
  assert(r.hit)
  for (const dir of [-1, 1])
    assert.equal(inspect(press + dir * 1e-7).hit, (press === LAST_EARLY) === dir > 0)
}
assert.deepEqual(
  [35, 36, 37, 38].map((n) => inspect(-n / 60).hit),
  [true, true, true, false],
)
assert.deepEqual(
  [35, 36, 37, 38].map((n) => !!inspect(-n / 60).ticks),
  [false, true, false, false],
)
for (const [press, turn, strict, reason] of [
  [null, false, true, 'done'],
  [-1, true, true, 'done'],
  [-1 + 1e-7, true, true, 'late'],
  [-0.65, true, false, 'done'],
  [-0.65, false, true, 'extraTurn'],
  [null, true, false, 'noTurn'],
  [-0.5, true, true, 'contact'],
  [-0.56, true, false, 'contact'],
  [0.2, true, false, 'late'],
])
  assert.equal(delivery(press, turn, strict).reason, reason)

function edgeHit(points) {
  const xx = []
  for (let i = 0; i < 4; i++) {
    const [x, z] = points[i],
      [u, v] = points[(i + 1) % 4]
    if (Math.abs(z) < 2e-14) xx.push(x)
    if (z * v < 0) xx.push(x + (u - x) * (-z / (v - z)))
  }
  return xx.length ? [Math.min(...xx), Math.max(...xx)] : null
}
// Identify the endpoint in actual space. A positive time does not
// imply that the right post produced the minimum.
function witness(press) {
  const r = inspect(press)
  const ends = edgeHit(plan(r.at, press))
  assert(ends)
  const [l, h] = ends
  same(GATE - Math.max(-l, h), r.gap)
  const side = Math.abs(l + h) < 2e-12 ? 0 : Math.sign(l + h)
  assert.equal(r.side, side, 'witness for ' + press)
  if (side === 0) same(-l, h)
  else same(GATE - (r.side === 1 ? h : -l), r.gap)
}
for (const t of [0, FIRST_LATE - 0.0005, FIRST_LATE, FIRST_LATE + 0.0005, -TO_WIDE, LAST_EARLY, null])
  witness(t)
let cuts = 0
for (let i = -250; i <= 300; i++) {
  const press = i / 100
  witness(press)
  const row = inspect(press)
  assert.equal(row.hit, LAST_EARLY <= press && press <= FIRST_LATE)
  same(cut(row.at, press).gap, row.gap)
  let minGap = Infinity,
    boxed = false
  for (let j = -800; j <= 800; j++) {
    const t = j / 1200
    const p = plan(t, press)
    const xs = p.map((a) => a[0]),
      zs = p.map((a) => a[1])
    const env = Math.min(...zs) <= 0 && Math.max(...zs) >= 0 && Math.max(...xs) >= GATE
    boxed ||= env
    const span = edgeHit(p),
      section = cut(t, press)
    if (span) {
      same(section.l, span[0])
      same(section.r, span[1])
      minGap = Math.min(minGap, GATE - Math.max(...span.map(Math.abs)))
      assert(section.gap >= row.gap - 2e-12)
    } else assert.equal(section, null)
    cuts++
  }
  assert(minGap <= row.gap + 0.003, [press, minGap, row.gap].join(' '))
  assert.equal(row.box, boxed)
}
let windows = 0,
  poses = 0
for (const narrow of [false, true]) {
  for (const rec of await rows((narrow ? 'narrow' : 'wide') + '.tsv')) {
    const lens = narrow
      ? Math.round(
          (Math.atan((Math.tan((rec.horizontal_deg * Math.PI) / 360) * 4) / 3) * 360) / Math.PI,
        )
      : rec.horizontal_deg
    const setup = { view: 'lens', offset: rec.offset, near: rec.near, narrow, lens }
    const side = Math.sign(rec.sign_x)
    for (const [radius, tag] of [
      [0.09, 'full'],
      [0, 'center'],
    ]) {
      const span = sight(setup, side, radius)
      same(span.first, rec[tag + '_in'])
      same(span.last, rec[tag + '_out'])
      same(span.free, Math.min(rec.left, rec.right, rec.floor, rec.lintel))
      for (let i = -300; i <= 360; i++) {
        const t = i / 120
        const expected = (t > span.first || side === 0) && t <= span.last
        assert.equal(
          region(rig(setup, t), side, radius).full,
          expected,
          JSON.stringify({ setup, side, t, span }),
        )
        poses++
      }
      windows++
    }
  }
}
console.log({ cuts, windows, poses })
