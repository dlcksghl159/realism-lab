/** The same tab can propose a board. The persistent checkpoint has priority. */
import assert from 'node:assert/strict'
import { openJournal } from '../skills/realism-lab/scripts/checkpoint.mjs'
import { Campaign, acceptable, edition } from '../web/line/campaign.mjs'
import { interruptedBoard, leaveBoard, clearBoard } from '../web/line/draft.mjs'

const disk = new Map()
let raw = null
const slot = {
  read: async () => raw,
  swap: async (base, next) => {
    if (raw !== base) return false
    raw = next
    return true
  },
}
const open = () => openJournal(slot, acceptable)
const key = edition + '-refresh'
const area = () => ({
  getItem: (name) => disk.get(name) ?? null,
  setItem: (name, value) => disk.set(name, value),
  removeItem: (name) => disk.delete(name),
})
const blocked = () => {
  throw new Error('No tab storage')
}
const game = new Campaign()
const fresh = game.capture()
game.go(5)
const board = game.capture()
const journal = await open()
assert.equal(leaveBoard(journal, board, blocked), false)
assert.equal(interruptedBoard(journal, true, blocked), null)
assert.equal(leaveBoard(journal, board, area), true)
assert.deepEqual(interruptedBoard(await open(), true, area), board)
assert.equal(interruptedBoard(await open(), true, area), null)
assert.equal(raw, null)
assert.equal(await journal.put(fresh), 'saved')
const diskOne = raw
assert.equal(leaveBoard(journal, board, area), true)
const good = disk.get(key)
clearBoard(area)
assert.equal(disk.has(key), false)
clearBoard(blocked)
disk.set(key, good)
assert.equal(interruptedBoard(journal, false, area), null)
assert.equal(disk.has(key), false)
for (const bad of [
  '',
  '{',
  'null',
  'x'.repeat(65537),
  JSON.stringify({ generation: 2, prior: fresh, next: board }),
  JSON.stringify({ generation: 1, prior: board, next: board }),
  JSON.stringify({ generation: 1, prior: fresh, next: fresh }),
  JSON.stringify({ generation: 1, prior: fresh, next: { ...board, active: 123 } }),
]) {
  disk.set(key, bad)
  assert.equal(interruptedBoard(journal, true, area), null)
  assert.equal(disk.has(key), false)
}
assert.equal(leaveBoard(journal, { data: ' '.repeat(65536) }, area), false)
assert.equal(disk.has(key), false)
assert.equal(raw, diskOne)
disk.set(key, good)
assert.deepEqual(interruptedBoard(await open(), true, area), board)
assert.equal(raw, diskOne)
const competing = await open()
game.go(9)
assert.equal(await competing.put(game.capture()), 'saved')
const other = raw
disk.set(key, good)
assert.equal(interruptedBoard(await open(), true, area), null)
assert.equal(await journal.put(board), 'conflict')
assert.equal(raw, other)
assert.equal(leaveBoard(journal, board, area), false)
// A prior snapshot matching the old bytes is still stale after a change back.
assert.equal(await competing.put(fresh), 'saved')
disk.set(key, good)
assert.equal(interruptedBoard(await open(), true, area), null)
for (const state of ['unreadable', 'conflict', 'recovered']) {
  const disabled = { status: state, generation: 1, snapshot: () => fresh }
  disk.set(key, good)
  assert.equal(interruptedBoard(disabled, true, area), null)
  assert.equal(leaveBoard(disabled, board, area), false)
}
console.log(
  'Draft offered once on ordinary entry. Rejected blocked, oversized, expired, invalid, read-only and competing saves.',
)
