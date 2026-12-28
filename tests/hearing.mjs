/** Check floor boundaries, path direction, observation lifetime and route selection. */
import assert from 'node:assert/strict'
import { hearingFloor, direction, chooseArrival } from '../skills/realism-lab/scripts/hearing.mjs'

for (const bounds of [[0, 0, 0, 1], [0, 0, 1, 1.5], [0, 0, NaN, 2], [0, 1], [-1e8, 0, 2, 2], Array(4)])
  assert.throws(() => hearingFloor(bounds, []))
const bounds = [0, 0, 100, 100]
for (const walls of [
  null,
  [[0, 0, 101, 20]],
  [[0, -1, 90, 80]],
  [
    [0, 0, 10, 10],
    [10, 10, 25, 25],
  ],
  [
    [2, 2, 10, 10],
    [8, 9, 15, 17],
  ],
])
  assert.throws(() => hearingFloor(bounds, walls))

const boxes = [[40, 0, 60, 65]]
const floor = hearingFloor(bounds, boxes)
boxes[0][3] = 1
const source = [80, 50]
const listener = [20, 50]
const ear = floor.listen(listener)
listener[1] = 95
for (const p of [
  [0, 5],
  [4, 100],
  [-1, 2],
  [41, 1],
  [41, 65],
  [60, 65],
  [1, NaN],
  [0.1, 10],
  new Array(2),
]) {
  assert.throws(() => ear.path(p))
  assert.throws(() => floor.listen(p))
}
assert.deepEqual(ear.path(source), {
  length: 70,
  points: [
    [20, 50],
    [40, 65],
    [60, 65],
    [80, 50],
  ],
})
assert.equal(ear.hear(source, 69.99), null)
const cue = ear.hear(source, 70)
assert.deepEqual(cue, { point: [40, 65], direct: false })
cue.point[0] = 2
source[0] = 81
assert.deepEqual(ear.hear([80, 50], 70), { point: [40, 65], direct: false })
assert.equal(ear.path([20, 50]).length, 0)
assert.deepEqual(ear.hear([20, 50], 0), { point: [20, 50], direct: true })
for (const range of [-1, NaN, Infinity, null]) assert.throws(() => ear.hear(source, range))
assert.equal(
  hearingFloor(bounds, [[40, 0, 60, 100]])
    .listen([20, 70])
    .path(source),
  null,
)
assert.equal(floor.listen([10, 65]).hear([90, 65], 80).direct, true)
assert.equal(floor.listen([20, 20]).hear([80, 20], 60), null)
assert.equal(floor.listen([20, 20]).hear([20, 90], 70).direct, true)

const rotated = hearingFloor(bounds, [[35, 40, 100, 60]])
assert.deepEqual(rotated.listen([50, 20]).path([50, 80]), {
  length: 70,
  points: [
    [50, 20],
    [35, 40],
    [35, 60],
    [50, 80],
  ],
})
// A box without attached walls leaves exactly symmetric alternatives.
const floating = [
  [40, 35, 60, 65],
  [5, 4, 10, 12],
]
const pairs = [floating, [...floating].reverse()].map((b) =>
  hearingFloor(bounds, b).listen([20, 50]).path([80, 50]),
)
assert.deepEqual(pairs[0], pairs[1])
assert.equal(pairs[0].length, 70)
assert.deepEqual(direction([1, 0], [0, -1], [2, 0]), { pan: 1, sector: 'right' })
assert.deepEqual(direction([1, 0], [0, -1], [0, 0]), { pan: -1, sector: 'left' })
assert.deepEqual(direction([5, 10], [2, -1], [5, 10]), { pan: 0, sector: 'here' })
assert.equal(direction([5, 5], [0, -1], [5, 10]).sector, 'behind')
assert.equal(direction([5, 5], [0, -1], [10, 0]).sector, 'ahead-right')
for (const value of [[0, 0], [], [NaN, 0], [1, Infinity], null])
  assert.throws(() => direction([0, 0], value, [1, 0]))

const r = { key: 'r', length: 100 },
  l = { key: 'l', length: 100 }
assert.equal(chooseArrival([r, l]), 'l')
assert.equal(chooseArrival([l, r], 'r'), 'r')
assert.equal(chooseArrival([], 'r', 1000), null)
assert.equal(chooseArrival([l], 'r', 1000), 'l')
assert.equal(chooseArrival([{ ...r, length: 151 }, l], 'r', 50), 'l')
assert.equal(chooseArrival([{ ...r, length: 150 }, l], 'r', 50), 'r')
for (const list of [[r, r], [null], [{ key: 'z', length: NaN }], [{ key: '', length: 1 }], null])
  assert.throws(() => chooseArrival(list))
assert.throws(() => chooseArrival([l], 1))
assert.throws(() => chooseArrival([l], null, -1))
console.log('Checked geometry, tangency, rotation, snapshots, eight-way direction and switch margins.')
