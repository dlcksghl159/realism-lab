import assert from 'node:assert/strict'
import {
  begin,
  days,
  shuffle,
  paths,
  choose,
  serve,
  next,
  undo,
  current,
  step,
  ticket,
} from '../web/tea/orders.mjs'
import { save, restore } from '../web/tea/bookmark.mjs'
import { letters, file, reply } from '../web/tea/post.mjs'
const { deepEqual: eq, ok } = assert
function serveDay(deal, picks) {
  let s = begin(deal)
  for (const k of picks) s = step(serve(choose(next(s), k)), 4)
  return s
}
const empty = letters()
eq(empty, [null, null, null, null])
for (const picks of [
  [1, 2, 0, 1, 0],
  [],
  [0, '1', 0, 1, 2],
  [0, 1, 0, 1, 0],
  [0, 1],
  [0, 1, 0, 1, 2, 1],
])
  eq(letters([null, null, picks]), empty)
const third = days[2],
  last = days[3]
const echoes = new Map()
let runs = 0
for (const a of paths(third))
  for (const b of paths(last)) {
    const won = serveDay(third, a)
    const fresh = file(won, empty)
    eq(fresh[2], a)
    eq(file(undo(won), empty), empty)
    eq(file(serveDay(shuffle(42), paths(shuffle(42))[0]), empty), empty)
    const recovered = restore(save(begin(last), {}, new Set(), [], fresh), false)
    const prior = letters(recovered.pages)
    for (let i = 0; i < last.queue.length - 1; i++) {
      const q = serveDay(last, b.slice(0, i + 1))
      const who = ticket(q),
        guest = last.guests[current(q)]
      const k = a[third.guests.indexOf(guest)]
      const line = reply(q, prior)
      eq(reply(q, empty), who.reply[q.pick])
      const hasEcho = ['rabbit', 'bird', 'deer'].includes(who.animal)
      eq(line !== reply(q, empty), hasEcho)
      if (hasEcho) {
        const key = [who.name, k].join('/')
        if (echoes.has(key)) eq(echoes.get(key), line)
        echoes.set(key, line)
      }
      eq(reply(undo(q), prior), who.reply[q.pick])
      runs++
    }
    for (const other of paths(third)) {
      const again = serveDay(third, other)
      eq(file(undo(again), prior), prior)
      eq(file(again, prior)[2], other)
    }
  }
eq(echoes.size, 6)
eq(new Set(echoes.values()).size, 6)
ok([...echoes.values()].every((line) => line.length < 85))
console.log(
  runs,
  'replies across the nine pairs of routes. Six contextual lines, skipped chapters, undo and replacement OK.',
)
