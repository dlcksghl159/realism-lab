/** Offline on Node. Add --write to refresh only arcs.tsv. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { elbowArcs, elbowPoint } from './local.mjs'
import { armFor } from './try.mjs'

const pi = Math.PI
const rad = pi / 180
const sub = (p, q) => p.map((x, i) => x - q[i])
const add = (p, q, k = 1) => p.map((x, i) => x + k * q[i])
const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0)
const dist = (p, q) => Math.hypot(...sub(p, q))
const contains = (arcs, t) => arcs.some(([l, h]) => t >= l - 1e-12 && t <= h + 1e-12)
const near = (a, b, tol = 1e-10) => assert(Math.abs(a - b) <= tol, [a, b].join(' vs '))

function same(actual, expected, tol) {
  assert.equal(actual.length, expected.length)
  expected.forEach(([lo, hi], i) => {
    near(actual[i][0], lo, tol)
    near(actual[i][1], hi, tol)
  })
}

// Independent nearest point on the finite segment, with the ends included.
function segment(a, b, p) {
  const u = sub(b, a)
  const f = Math.max(0, Math.min(1, dot(u, sub(p, a)) / dot(u, u)))
  return dist(p, add(a, u, f))
}

function gap(input, p) {
  const { shoulder, wrist, balls, upperRadius = 0, lowerRadius = 0, margin = 0 } = input
  return Math.min(...balls.map(({ center, radius }) =>
    Math.min(segment(shoulder, p, center) - upperRadius,
      segment(wrist, p, center) - lowerRadius) - radius - margin))
}

function trial(input, n) {
  const r = elbowArcs(input)
  const { arcs, u, v, axis } = r
  assert.equal(r.state, arcs.length ? 'clear' : 'blocked')
  assert(dot(input.guide, u) > 0)
  near(dot(input.guide, v), 0)
  near(dot(axis, u), 0)
  near(dot(axis, v), 0)
  function test(t, boundary = false) {
    const p = elbowPoint(r, t)
    near(dist(p, input.shoulder), input.upper)
    near(dist(p, input.wrist), input.lower)
    const d = gap(input, p)
    if (Math.abs(d) > 1e-9) assert.equal(contains(arcs, t), d > 0)
    if (boundary && Math.abs(t) < pi - 1e-9) near(d, 0, 2e-9)
  }
  let prev = -pi
  for (const [lo, hi] of arcs) {
    assert(prev <= lo && lo <= hi && hi <= pi)
    test(lo, true)
    test(hi, true)
    test((lo + hi) / 2)
    test((lo + prev) / 2)
    prev = hi
  }
  test((prev + pi) / 2)
  assert.equal(contains(arcs, pi), contains(arcs, -pi))
  for (let k = 0; k < n; ++k) test((2 * k / n - 1) * pi)
  same(elbowArcs({ ...input, balls: [...input.balls].reverse() }).arcs, arcs)
  return r
}

const arm = { shoulder: [0, 0, 0], wrist: [6, 0, 0], guide: [0, 1, 0], upper: 5, lower: 5 }
const ball = (center, radius) => ({ center, radius })
const pose = overrides => elbowArcs({ ...arm, ...overrides })
const full = [[-pi, pi]]
same(pose().arcs, full)
assert.deepEqual(elbowPoint(pose(), 0), [3, 4, 0])
near(dist(elbowPoint(pose(), pi / 2), [3, 0, 4]), 0)
// Just above the guide cutoff, the elbow must still stay in its plane.
const tilted = [0.52287665462, 0.4412305665, -0.72777966]
const sliver = pose({ wrist: tilted, guide: add(tilted, [0, 2e-8, 0]), upper: 1, lower: 1 })
near(dot(sliver.axis, sliver.v), 0, 1e-15)
near(dist(elbowPoint(sliver, pi / 2), arm.shoulder), 1, 1e-15)
for (const [change, state] of [
  [{ guide: [2, 0, 0] }, 'undefined-guide'],
  [{ guide: [0, 0, 0] }, 'undefined-guide'],
  [{ guide: [1, 1e-10, 0] }, 'undefined-guide'],
  [{ wrist: [11, 0, 0] }, 'unreachable'],
  [{ wrist: [1, 0, 0], upper: 3 }, 'unreachable'],
  [{ wrist: [10, 0, 0] }, 'degenerate'],
  [{ wrist: [2, 0, 0], upper: 3 }, 'degenerate'],
  [{ wrist: [0, 0, 0] }, 'degenerate'],
]) {
  const r = pose(change)
  assert.deepEqual(r, { state, arcs: [] })
  assert.throws(() => elbowPoint(r, 0))
}
for (const change of [
  { upperRadius: -1 }, { lowerRadius: NaN }, { margin: Infinity }, { upper: 0 },
  { lower: -1 }, { shoulder: [1, 0] }, { guide: [0, NaN, 1] }, { wrist: [NaN, 0, 1] },
  { balls: {} }, { balls: [null] }, { balls: [ball([Infinity, 0, 1], 1)] },
  { balls: [ball(arm.wrist, -1)] }, { balls: [ball(arm.shoulder, 1), ball(arm.wrist, NaN)] },
]) assert.throws(() => pose(change))
assert.throws(() => elbowPoint(pose(), Infinity))

// Constant constraints, fixed endpoint, tangent at the other end and isolated seam images.
same(pose({ balls: [ball([3, 0, 0], 2.4)] }).arcs, full)
same(pose({ balls: [ball([3, 0, 0], 2.401)] }).arcs, [])
same(pose({ balls: [ball(arm.shoulder, 0)] }).arcs, full)
same(pose({ balls: [ball(arm.wrist, 0)], lowerRadius: 0.1 }).arcs, [])
same(pose({ balls: [ball([3, 5, 0], 1)] }).arcs, full)
const cap = Math.acos(37 / 40)
same(pose({ balls: [ball([3, 5, 0], 2)] }).arcs, [[-pi, -cap], [cap, pi]])
const south = ball([0, 0, -1], 1)
const north = ball([0, 0, 1], 1)
same(pose({ balls: [north, south] }).arcs, [[-pi, -pi], [0, 0], [pi, pi]])
const fixed = { ...arm, balls: [ball([0, 1, 0], 1)] }
same(trial(fixed, 90).arcs, [[-pi, -pi / 2], [pi / 2, pi]])
assert.equal(elbowArcs({ ...fixed, margin: 1e-8 }).state, 'blocked')
// A ball on a shaft can be smaller than the angle resolvable by a cosine near one.
for (const [center, width] of [
  [[1.5, 2, 0], 5e-10], [[3, 4, 0], 2.5e-10], [[4.5, 2, 0], 5e-10],
]) {
  const r = pose({ balls: [ball(center, 1e-9)] })
  same(r.arcs, [[-pi, -width], [width, pi]], 1e-14)
}

// Each fixed point and the elbow clear both balls for every angle.
// The shafts leave only half a degree. Distances in this construction are arbitrary units.
function slot(half) {
  const R = Math.sqrt(2.5 ** 2 - ((4.5 + 8 * Math.cos(half * rad)) / 5) ** 2)
  const balls = [[1.5, -90], [4.5, 97]].map(([x, phi]) =>
    ball([x, 2 * Math.cos(phi * rad), 2 * Math.sin(phi * rad)], R - 0.5))
  return { ...arm, balls, upperRadius: 0.5, lowerRadius: 0.5 }
}
const narrow = slot(93.25)
const answer = trial(narrow, 3600)
same(answer.arcs, [[3.25 * rad, 3.75 * rad]])
for (let i = -180; i < 180; ++i) {
  const p = elbowPoint(answer, i * rad)
  for (const pt of [p, arm.shoulder, arm.wrist]) {
    for (const obstacle of narrow.balls) assert(dist(pt, obstacle.center) > 0.5 + obstacle.radius)
  }
  assert(gap(narrow, p) < 0)
}
same(trial(slot(93.5), 360).arcs, [[3.5 * rad, 3.5 * rad]])
assert.equal(trial({ ...narrow, margin: 0.003 }, 360).state, 'blocked')
near(gap(narrow, elbowPoint(answer, 3.5 * rad)), 0.00237298, 1e-8)

function transform(input, scale, mirror) {
  const rotate = ([x, y, z]) => [(3*y+4*z)/5, (3*z-4*y)/5, x * mirror]
  const point = p => add(rotate(p), [0.75, -1.5, 3]).map(x => x * scale)
  const moved = {
    shoulder: point(input.shoulder), wrist: point(input.wrist), guide: rotate(input.guide),
    upper: input.upper * scale, lower: input.lower * scale,
    upperRadius: input.upperRadius * scale, lowerRadius: input.lowerRadius * scale,
    margin: (input.margin ?? 0) * scale,
    balls: input.balls.map(b => ball(point(b.center), b.radius * scale)),
  }
  const before = elbowArcs(input)
  const after = elbowArcs(moved)
  const opposite = before.arcs.map(([a, b]) => [-b, -a]).reverse()
  same(after.arcs, mirror < 0 ? opposite : before.arcs, 1e-9)
  for (const t of [-1.41, 0, 2.7]) {
    near(dist(elbowPoint(after, t * mirror), point(elbowPoint(before, t))) / scale, 0)
  }
}
for (const scale of [1e-90, 0.001, 1, 1e90]) for (const m of [-1, 1]) {
  transform(narrow, scale, m)
  transform({ ...narrow, margin: 0.001 }, scale, m)
}

// Deterministic stress cases include unequal links and rotations about arbitrary reach axes.
let seed = 178
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 2 ** 32
}
const vector = () => [random() - .5, random() - .5, random() - .5]
const choices = new Set()
for (let n = 0; n < 400; ++n) {
  const upper = 1 + 9 * random(), lower = 1 + 9 * random()
  const span = Math.abs(upper - lower) + (0.02 + random() * 1.96) * Math.min(upper, lower)
  const shoulder = vector(), dir = vector()
  const wrist = add(shoulder, dir, span / Math.hypot(...dir))
  const body = { upper, lower, shoulder, wrist, guide: vector(),
    upperRadius: random() / 4, lowerRadius: random() / 4, margin: random() / 8 }
  const circle = elbowArcs(body)
  const balls = Array.from({ length: 1 + n % 6 }, () => {
    const p = elbowPoint(circle, random() * 2 * pi)
    const end = random() < 0.5 ? shoulder : wrist
    return ball(add(add(end, sub(p, end), random()), vector(), 1.5), random() * 0.65)
  })
  choices.add(trial({ ...body, balls }, 180).arcs.length)
}
assert(choices.has(0) && choices.has(1) && choices.has(2) && choices.has(3))

const file = name => new URL(name, import.meta.url)
const read = async name => (await readFile(file(name), 'utf8')).replaceAll('\r\n', '\n')
const data = JSON.parse(await read('markers.json'))
const samples = (await read('surfaces.tsv')).trim().split('\n').slice(1).map(l => l.split('\t'))
const out = [['setup', 'tick', 'model', 'degrees', 'allowed', 'miss', 'reject', 'gap0', 'wristGap']]
const rounded = x => +x.toFixed(7)
for (const p of data.poses) {
  const rows = samples.filter(r => r[0] === p.trial && +r[1] === p.tick)
  assert.equal(rows.length, 36)
  for (const model of ['one', 'four']) {
    const input = armFor(data, p, model)
    const r = trial(input, 720)
    for (const m of [-1, 1]) transform(input, 0.001, m)
    let allowed = 0, miss = 0, reject = 0
    for (const row of rows) {
      const theta = +row[2] * rad
      const pt = row.slice(3, 6).map(Number)
      near(dist(elbowPoint(r, theta), pt), 0, 0.00004)
      const yes = contains(r.arcs, theta)
      assert.equal(yes, gap(input, pt) >= 0)
      allowed += Number(yes)
      miss += Number(yes && row[9] === '1')
      reject += Number(!yes && row[9] === '0')
    }
    if (model === 'four') assert.equal(miss, 0)
    const degrees = JSON.stringify(r.arcs.map(pair => pair.map(v => rounded(v / rad))))
    const fixedGap = Math.min(...input.balls.map(b => dist(p.wrist, b.center) - b.radius - input.lowerRadius))
    out.push([p.trial, p.tick, model, degrees, allowed, miss, reject,
      rounded(gap(input, p.elbow)), rounded(fixedGap)])
  }
}
const text = out.map(row => row.join('\t')).join('\n') + '\n'
if (process.argv.length === 3 && process.argv[2] === '--write') await writeFile(file('arcs.tsv'), text)
else {
  assert.equal(process.argv.length, 2)
  assert.equal(await read('arcs.tsv'), text)
}
console.log('400 arm cases, tangencies, 0.5 degree slot and 16 fitted comparisons verified.')
