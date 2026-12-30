/** Compare one independently known path to the optional ball-contact diagnostic. */
import assert from 'node:assert/strict'
import { ballContact } from '../../../skills/realism-lab/scripts/ball-contact.mjs'
const ball = { start: [0, 0], radius: 3 }
const sweep = (h, y) => ({ start: [-h, y], end: [h, y], radius: 2 })
let n = 0,
  brackets = 0,
  convertedMiss = 0
for (const h of [8, 128, 2048]) {
  for (const sign of [-1, 0, 1]) {
    for (let k = sign ? 8 : 0; k <= (sign ? 50 : 0); k++) {
      const y = 5 + sign * 2 ** -k
      const tip = sweep(h, y)
      const hit = ballContact(tip, ball)
      assert.equal(hit.start, 'apart')
      assert.equal(hit.hit, sign <= 0)
      const mirrored = { start: [h, y, 0], end: [-h, y, 0], radius: 2 }
      assert.deepEqual(ballContact({ start: [0, 0, 0], radius: 3 }, mirrored), hit)
      const single = Math.fround(y)
      assert.equal(single === 5, !sign || k >= 22)
      const lowerPrecision = ballContact(sweep(h, single), ball)
      assert.equal(lowerPrecision.hit, single <= 5)
      if (lowerPrecision.hit && !hit.hit) convertedMiss++
      if (hit.hit) {
        const [lo, hi] = hit.bracket
        // All expected entries lie between phases 1/4 and 1/2.
        // Use integer distances on a common 2^-54 grid on the approaching side.
        assert(lo >= 0.25 && hi <= 0.5)
        const u = 2n ** 54n
        function compare(phase) {
          const x = BigInt(h) * (2n * BigInt(phase * 2 ** 54) - u)
          const rise = BigInt(y * 2 ** 54)
          return x * x + rise * rise - 25n * u * u
        }
        if (lo === hi) assert.equal(compare(lo), 0n)
        else {
          assert.equal(hi - lo, 2 ** -54)
          assert(compare(lo) > 0n && compare(hi) < 0n)
        }
        brackets++
      } else assert.equal(hit.bracket, null)
      n++
    }
  }
}
assert.deepEqual([n, brackets, convertedMiss], [261, 132, 87])
// Three flowers. Compare spacings across recorded formats first.
// A design that wants padding can instead change the stated radii.
for (const [y, ids] of [
  [5, [1, 2]],
  [5 + 2 ** -50, [2, 3]],
  [Math.fround(5 + 2 ** -50), [1, 2]],
]) {
  const contacts = [
    [0, 0],
    [100, 5],
    [200, 5],
  ]
    .map((start, i) => ({ id: i + 1, ...ballContact(sweep(2048, y), { start, radius: 3 }) }))
    .filter((row) => row.hit)
    .sort((a, b) => a.bracket[0] - b.bracket[0])
  for (let i = 1; i < contacts.length; i++) assert(contacts[i - 1].bracket[1] < contacts[i].bracket[0])
  assert.deepEqual(
    contacts.slice(0, 2).map((row) => row.id),
    ids,
  )
}
console.log(
  n,
  'paths per dimension,',
  brackets,
  'first entries,',
  convertedMiss,
  'misses changed by binary32 input.',
)
