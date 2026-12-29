/** Explore each legal and mistaken click, plus replay of pending transactions. */
import assert from 'node:assert/strict'
import {
  begin,
  days,
  shuffle,
  paths,
  forecast,
  advice,
  choose,
  serve,
  blocked,
  remaining,
  step,
  undo,
  next,
  current,
  ticket,
  shortage,
} from '../web/tea/orders.mjs'
import { restore, save } from '../web/tea/bookmark.mjs'
import { gamepad } from '../web/tea/pad.mjs'
import { length } from '../web/tea/ritual.mjs'

const { deepEqual: eq, equal: is } = assert
const display = {
  read: true,
  fixed: true,
  fast: true,
  shortcuts: false,
  clues: 'next',
  sound: true,
  pad: true,
  contrast: true,
  still: false,
}
const visits = new Set([2, 4])
let checked = 0,
  wins = 0,
  shorts = 0,
  invalid = 0,
  bookmarks = 0
function roundTrip(s, want = s) {
  const back = restore(save(s, display, visits), false)
  eq(back.s, want)
  eq(back.opts, { ...display, sound: false, pad: false })
  const saved = new Set(visits)
  if (want.phase === 'won' && days.includes(s.deal)) saved.add(days.indexOf(s.deal) + 1)
  eq(back.stamps, saved)
  bookmarks++
}
function visit(s) {
  const before = structuredClone(s)
  const stock = remaining(s)
  const valid = paths(s.deal, stock, current(s))
  is(s.phase, 'order')
  is(current(s), s.log.length)
  assert.ok(valid.length)
  assert.ok(forecast(s).possible)
  assert.ok(!advice(s).includes('undefined'))
  assert.ok(!blocked(s))
  is(next(s), s)
  for (const i of [-1, 3, 0.25, '0', null]) is(choose(s, i), s)
  roundTrip(s)
  for (let i = 0; i < 3; i++) {
    checked++
    const chosen = choose(s, i)
    roundTrip(chosen)
    const a = serve(chosen)
    eq(remaining(chosen), stock)
    if (!stock[i] || !ticket(s).wants.includes(i)) {
      invalid++
      assert.ok(blocked(chosen))
      is(a, chosen)
      continue
    }
    eq(
      remaining(a),
      stock.map((x, k) => (k === i ? x - 1 : x)),
    )
    eq(a.log, [...s.log, i])
    is(current(a), current(s))
    is(serve(a), a)
    is(choose(a, 0), a)
    is(step(a, NaN), a)
    is(step(a, -1), a)
    const mid = step(a, 0.72)
    const done = next(a)
    roundTrip(mid, done)
    roundTrip(done)
    is(mid.phase, 'pour')
    eq(step(mid, length), done)
    eq(next(mid), done)
    eq(undo(mid), chosen)
    eq(undo(done), chosen)
    eq(undo(a), chosen)
    is(step(done, 10), done)
    is(serve(done), done)
    is(choose(done, 2), done)
    if (!valid.some((v) => v[0] === i)) {
      is(done.phase, 'short')
      is(next(done), done)
      assert.ok(shortage(done).length > 0 && !/undefined|NaN/.test(shortage(done)))
      shorts++
    } else if (a.log.length === s.deal.queue.length) {
      is(done.phase, 'won')
      is(next(done), done)
      eq(remaining(done), [0, 0, 0])
      wins++
    } else {
      is(done.phase, 'thanks')
      const later = next(done)
      eq(undo(later), chosen)
      visit(later)
    }
  }
  eq(before, s)
}

eq(
  days.map((d) => paths(d).length),
  [1, 1, 3, 3],
)
eq(days[0].queue.slice(0, 3), days[1].queue.slice(0, 3))
eq(days[0].stock, days[1].stock)
eq(
  days.slice(0, 2).map((d) => paths(d)[0][0]),
  [0, 1],
)
for (const d of days) visit(begin(d))
for (const seed of [0, -1, 1.1, 1e6, '76', NaN]) assert.throws(() => shuffle(seed), RangeError)
const seeds = new Set([1, 76, 54123, 999999])
for (let i = 0; i < 153; i++) seeds.add(1 + ((i * 65537) % 999999))
for (const n of seeds) {
  const d = shuffle(n)
  eq(d, shuffle(n))
  eq([...d.guests].sort(), [0, 1, 2, 3, 4, 5])
  is(new Set(paths(d).map((r) => r[0])).size, 1)
  const open = begin(d)
  is(undo(open), open)
  visit({ ...open, seenHint: true })
}
const template = JSON.parse(save(begin(), display, visits))
const legacy = { ...template }
delete legacy.shortcuts
is(restore(JSON.stringify(legacy), false).opts.shortcuts, true)
is(restore(JSON.stringify({ ...legacy, shortcuts: 'false' }), false).opts.shortcuts, true)
is(restore(JSON.stringify(template), false).opts.shortcuts, false)
for (const value of [
  null,
  'junk',
  '{}',
  '[]',
  ...[
    { day: 999 },
    { orders: [0, 0, 2, 1, 0] },
    { orders: [2] },
    { orders: [1, 0] },
    { orders: [0, 1] },
    { orders: [0, '0'] },
    { seed: -2 },
    { orders: [null] },
    { orders: [0, 0, 0] },
  ].map((x) => JSON.stringify({ ...template, ...x })),
]) {
  eq(restore(value, true).s, begin())
  is(restore(value, true).opts.fixed, true)
}
is(restore(JSON.stringify({ ...template, clues: 'bad' }), false).opts.clues, 'full')
eq([...restore(JSON.stringify({ ...template, stamps: [4, 4, 7, '2'] }), false).stamps], [4])
console.log({ checked, wins, shorts, invalid, bookmarks })

const pad = gamepad()
const controller = (press = [], axes = [0, 0], index = 0) => ({
  index,
  mapping: 'standard',
  connected: true,
  axes,
  buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: press.includes(i) })),
})
const read = (...args) => pad.poll([null, controller(...args)])
eq(read([0]), [])
eq(read([0]), [])
eq(read([]), [])
for (const [k, cmd] of Object.entries({
  0: 'confirm',
  1: 'cancel',
  2: 'undo',
  3: 'hint',
  4: 'book',
  5: 'sound',
  8: 'camera',
  9: 'start',
  12: 'up',
  13: 'down',
  14: 'left',
  15: 'right',
})) {
  eq(read([+k]), [cmd])
  eq(read([+k]), [])
  eq(read(), [])
}
eq(read([], [0.55, 0]), [])
eq(read([], [0.62, 0]), ['right'])
eq(read([], [0.4, 0]), [])
eq(read([], [0.99, 0]), [])
eq(read([], [0.31, 0]), [])
eq(read([], [-0.8, 0]), ['left'])
eq(read(), [])
eq(read([0, 9]), ['start'])
eq(read([0]), [])
eq(read(), [])
eq(read([0, 3]), [])
eq(read(), [])
eq(read([0, 1]), ['cancel'])
pad.clear()
eq(read([0]), [])
eq(read(), [])
eq(read([0], [0, 0], 1), [])
eq(pad.poll([{ ...controller([0]), mapping: 'other' }]), [])
eq(read([0]), [])
eq(pad.poll([{ ...controller([0]), connected: false }]), [])
eq(read([0]), [])
console.log('Pad commands, stick hysteresis, conflicts and release gates OK')
