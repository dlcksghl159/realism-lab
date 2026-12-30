import assert from 'node:assert/strict'
import { ballContact } from '../skills/realism-lab/scripts/ball-contact.mjs'

const ball = (start, radius = 0, end, endRadius) => ({ start, radius, end, endRadius })
const point = ball([0, 0])
const unit = ball([0, 0], 1)
const miss = { hit: false, start: 'apart', bracket: null }
const hit = (lo, hi = lo, start = 'apart') => ({ hit: true, start, bracket: [lo, hi] })
const touching = hit(0, 0, 'touching')
const overlap = hit(0, 0, 'overlap')
function check(a, b, expected) {
  assert.deepEqual(ballContact(a, b), expected)
  assert.deepEqual(ballContact(b, a), expected)
}

// Rest, separating at opening, common translation and a point inside a disc.
check(point, point, touching)
check(point, unit, overlap)
check(unit, ball([1, 0], 1, [5, 0]), overlap)
check(unit, ball([2, 0], 1, [5, 0]), touching)
check(unit, ball([3, 0], 1), miss)
check(ball([1, 2], 2, [3, 5]), ball([4, 2], 1, [6, 5]), touching)
check(ball([1, 2], 2, [3, 5]), ball([4, 3], 1, [6, 6]), miss)

// Closed end, endpoint graze, two clear endpoints and an approach cut short.
check(unit, ball([4, 0], 1, [2, 0]), hit(1))
check(unit, ball([4, 2], 1, [0, 2]), hit(1))
check(unit, ball([4, 2], 1, [1, 2]), miss)
check(unit, ball([-4, 0], 1, [4, 0]), hit(0.25))
check(unit, ball([-4, 2], 1, [4, 2]), hit(0.5))
check(point, ball([-1, 0], 0, [2, 0]), hit(1 / 3, 1 / 3 + 2 ** -54))

// A concave quadratic, a linear crossing and a shrinking radius.
check(ball([0, 0], 1, undefined, 4), ball([5, 0], 1, undefined, 2), hit(0.75))
check(point, ball([3, 0], 1, [1, 0], 3), hit(0.5))
check(point, ball([-4, 0], 2, [0, 0], 1), hit(2 / 3, 2 / 3 + 2 ** -53))
check(point, ball([-3, 0], 2, [-2, 0], 0), miss)

// Both centres move. X separation equals combined radius throughout.
// Y separation vanishes only at 1/3. Any Z separation removes the graze.
const growing = ball([3, 2, 10], 1, [5, 5, 11], 2)
check(growing, ball([1, 3, 10], 1, [2, 3, 11]), hit(1 / 3, 1 / 3 + 2 ** -54))
check(growing, ball([1, 3, 11], 1, [2, 3, 12]), miss)

// Split the same recording at 1/2, then exactly at first contact.
const a = (t) => [-12 + 12 * t, 4 * t]
const b = (t) => [4 - 4 * t, 4 * t]
function slice(s, t, expected) {
  check(ball(a(s), 1 + 2 * s, a(t), 1 + 2 * t), ball(b(s), 3 - 2 * s, b(t), 3 - 2 * t), expected)
}
slice(0, 1, hit(0.75))
slice(0, 0.5, miss)
slice(0.5, 1, hit(0.5))
slice(0, 0.75, hit(1))
slice(0.75, 1, touching)

// Independent spatial test. The entry lies on the approaching half.
// Use a common 2^-54 grid for y and both phases in [1/4,1/2].
for (const travel of [8, 2048]) {
  for (const offset of [0, 2 ** 40]) {
    const target = ball([offset, offset], 3)
    const path = (y) => ball([offset - travel, offset + y], 2, [offset + travel, offset + y])
    const step = offset ? 2 ** -12 : 2 ** -50
    check(path(5 + step), target, miss)
    check(path(5), target, hit(0.5))
    const y = 5 - step,
      { bracket } = ballContact(path(y), target)
    const [lo, hi] = bracket
    assert.ok(lo >= 0.25 && hi <= 0.5)
    assert.equal(hi - lo, 2 ** -54)
    const grid = 2n ** 54n
    const scaled = (n) => BigInt(n * Number(grid))
    function inside(t) {
      const x = BigInt(travel) * (grid - 2n * scaled(t))
      return x * x + scaled(y) ** 2n <= (5n * grid) ** 2n
    }
    assert.ok(!inside(lo) && inside(hi))
    check(path(y), target, hit(lo, hi))
  }
}

// Common scaling covers subnormal and overflowing squared distances.
for (const e of [-1074, -650, 0, 650, 1020]) {
  const u = 2 ** e
  const target = ball([0, 0, 0], u)
  check(target, ball([0, 0, -4 * u], u, [0, 0, 4 * u]), hit(0.25))
  check(target, ball([2 * u, 0, -4 * u], u, [2 * u, 0, 4 * u]), hit(0.5))
  check(target, ball([2 * u, u, -4 * u], u, [2 * u, u, 4 * u]), miss)
}
const tiny = Number.MIN_VALUE,
  huge = Number.MAX_VALUE
check(point, ball([-huge, 0], 0, [huge, 0]), hit(0.5))
check(ball([-huge, 0], huge), ball([huge, 0], huge), touching)
check(point, ball([huge, tiny], huge), miss)
check(ball([tiny, 0]), ball([0, 0], 0, [1, 0]), hit(tiny))
check(point, ball([-tiny, 0], 0, [huge, 0]), hit(0, tiny))
check(point, ball([-1, 0], 0, [tiny, 0]), hit(1 - 2 ** -53, 1))

// At t = 1/2 the moving centre is 2^-56 past the point.
// The upper bound can be the exact exit or clear. Neither is exact entry.
for (const radius of [2 ** -56, 2 ** -57]) {
  check(ball([0.5, 0]), ball([2 ** -55, 0], radius, [1, 0]), hit(0.5 - 2 ** -54, 0.5))
}

// Independent 1D oracle for 65 × 65 pairs of recorded poses. The facing
// edges meet when their signed gap first reaches zero, even on a full pass.
const poses = []
for (let x = -6; x <= 6; x++) {
  for (let r = 0; r <= 4; r++) poses.push([x, r])
}
for (const [x, r] of poses) {
  for (const [y, s] of poses) {
    const p = ball([x + 32, 5], r / 2, [y - 32, 10], s / 2)
    const q = ball([32, 5], r / 2, [-32, 10], s / 2)
    const result = ballContact(p, q)
    const gap = Math.abs(x) - r,
      end = Math.sign(x) * y - s
    if (gap <= 0) assert.deepEqual(result, gap < 0 ? overlap : touching)
    else if (end > 0) assert.deepEqual(result, miss)
    else {
      // Exact entry is gap/(gap-end) in [1/16,1]. A 2^-60 grid suffices.
      const [lo, hi] = result.bracket
      const residual = (t) => BigInt(t * 2 ** 60) * BigInt(gap - end) - (BigInt(gap) << 60n)
      if (lo === hi) assert.equal(residual(lo), 0n)
      else {
        assert.ok(residual(lo) < 0n && residual(hi) > 0n)
        assert.equal(hi - lo, 2 ** (Math.floor(Math.log2(lo)) - 52))
      }
    }
  }
}

for (const invalid of [
  null,
  {},
  { start: [0, 0] },
  ball([0]),
  ball([0, 0, 0]),
  ball([0, 0, 0, 0]),
  ball([0, 0], 0, [0, 0, 0]),
  ball([0, 0], -tiny),
  ball([0, 0], 0, [0, 0], -1),
  ball([0, 0], Infinity),
  ball([0, 0], 1, undefined, NaN),
  ball([0, undefined]),
  ball(new Array(2)),
  ball([NaN, 0]),
  ball(['0', 0]),
  ball([0, 0], 0, [0, -Infinity])
]) {
  assert.throws(() => ballContact(point, invalid), { name: /^(Type|Range)Error$/ })
}
