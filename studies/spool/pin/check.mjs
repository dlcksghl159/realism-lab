import assert from 'node:assert/strict'
import { localGrip, worldGrip, pin } from './pin.mjs'
import { camera, comparison, grip, point, screen, start, turn } from './bench.mjs'

function close(a, b, tolerance = 1e-9) {
  if (!(Math.abs(a - b) <= tolerance)) assert.fail(`Expected ${b}, got ${a}`)
}

function samePoint(a, b) {
  for (const axis of ['x', 'y', 'z']) close(a[axis], b[axis])
}

const layouts = [
  [288, 216, 0, 0], [960, 600, 33.5, -139.28],
  [1920, 720, -517, 31.2], [319, 645, 51, 37]
]
const grips = [grip, { x: 6.44, y: 26.15, z: 0 }, { x: -5.5, y: 12.5, z: 9.2 },
  { x: 0, y: 0, z: 0 }]
const yaws = [-Math.PI * 1.3, -0.04, 0, Math.PI / 2, 4 * Math.PI + 1.8]
const views = [['overhead', 0], ['oblique', 0], ['oblique', 0.58]]
let inside = 0, limited = 0, largest = 0

for (const layout of layouts) for (const [kind, azimuth] of views) {
  const view = camera(kind, ...layout, azimuth)
  for (const local of grips) for (const yaw of yaws) for (const h of [0, 7.35, 20]) {
    for (const x of [-71, -57, 0, 13.31, 57, 68]) for (const z of [-35, -26, -4.8, 0, 26, 31]) {
      const pose = { x, z, h, yaw }
      const hit = point(local, pose)
      samePoint(worldGrip(local, pose), hit)
      samePoint(localGrip(hit, pose), local)
      const pointer = screen(view, pose, local)
      samePoint(view.ray(pointer, hit.y), hit)
      const out = pin(view.project, local, pointer, { h, yaw })
      assert.ok(out)
      assert.equal(out.h, h)
      assert.equal(out.yaw, yaw)
      const expected = {
        x: Math.min(57, Math.max(-57, x)), z: Math.min(26, Math.max(-26, z)), h, yaw
      }
      close(out.x, expected.x)
      close(out.z, expected.z)
      const actual = screen(view, expected, local)
      close(out.u, actual.u)
      close(out.v, actual.v)
      close(out.error, Math.hypot(actual.u - pointer.u, actual.v - pointer.v))
      const stop = x !== expected.x || z !== expected.z
      assert.equal(out.limited, stop)
      if (stop) {
        assert.ok(out.error > 0)
        limited++
      } else {
        largest = Math.max(largest, out.error)
        inside++
      }
    }
  }
}
assert.deepEqual([inside, limited], [11520, 14400])
console.log(`${inside} reachable, ${limited} limited, max reachable gap ${largest.toExponential(3)} px`)

// Drive from screen samples too. Compare with a ray through each new view,
// moving through a stop and back without feeding any previous pose into pin.
for (const kind of ['overhead', 'oblique']) {
  let stops = 0
  for (let i = 0; i <= 256; i++) {
    const angle = Math.PI * 2 * i / 256
    const view = camera(kind, 960, 600, 0, 0, .5 * Math.sin(angle))
    const target = { u: 480 + 380 * Math.sin(angle), v: 270 + 80 * Math.sin(angle * 2) }
    const change = { yaw: 2 * angle, h: 9 * (1 - Math.cos(angle)) }
    const offset = point(grip, { ...change, x: 0, z: 0 })
    const hit = view.ray(target, offset.y)
    const actual = pin(view.project, grip, target, change)
    close(actual.x, Math.max(-57, Math.min(57, hit.x - offset.x)))
    close(actual.z, Math.max(-26, Math.min(26, hit.z - offset.z)))
    if (actual.limited) stops++
    if (i === 0 || i === 256) assert.equal(actual.limited, false)
  }
  assert.ok(stops > 0 && stops < 257)
}

const view = camera('oblique')
const { project } = view
const pointer = screen(view, start)
const result = pin(project, grip, pointer, turn)
close(result.x, -44.97657643259252)
close(result.z, 22.58587008912097)
const stopped = pin(project, grip, pointer, { ...turn, h: 20 })
assert.equal(stopped.z, 26)
close(stopped.error, 28.681720534165102)
const wide = pin(project, grip, pointer, { ...turn, h: 20 }, { maxZ: 40 })
assert.equal(wide.limited, false)
close(wide.error, 0)
close(wide.z, 33.64311681520159)
const threshold = 12 + 8 * (26 - result.z) / (wide.z - result.z)
close(threshold, 14.47014830758992)
for (const delta of [-0.01, 0, 0.01]) {
  const sample = pin(project, grip, pointer, { ...turn, h: threshold + delta })
  assert.equal(sample.limited, delta > 0)
}
const small = pin(project, grip, pointer, { ...turn, h: 23 }, { maxX: 9, maxZ: 7, maxH: 23 })
assert.deepEqual([small.x, small.z, small.limited], [-9, 7, true])

// Same pixel, two points on a ray. Both are valid constraints once supplied.
const deeper = localGrip(view.ray(pointer, 22), start)
const other = pin(project, deeper, pointer, turn)
close(other.error, 0)
assert.ok(Math.hypot(other.x - result.x, other.z - result.z) > 1)

// The camera can move between solves. Freezing the old view leaves a visible gap.
const moved = camera('oblique', 960, 600, 12, -5)
const stale = screen(moved, result)
close(Math.hypot(stale.u - pointer.u, stale.v - pointer.v), 13)
const fresh = pin(moved.project, grip, pointer, turn)
close(fresh.error, 0)
assert.equal(fresh.limited, false)
let calls = 0
const split = (...p) => (++calls <= 4 ? project : moved.project)(...p)
assert.equal(pin(split, grip, pointer, turn), null)
const scratch = {}
const reused = (...p) => Object.assign(scratch, project(...p))
assert.deepEqual(pin(reused, grip, pointer, turn), result)

for (const bad of [null, {}, { ...grip, x: Infinity }, { ...grip, z: NaN }]) {
  assert.equal(pin(project, bad, pointer, turn), null)
  assert.equal(localGrip(bad, start), null)
  assert.equal(worldGrip(bad, start), null)
}
for (const bad of [null, {}, { h: 0, yaw: NaN }, { h: -1, yaw: 0 }, { h: 20.01, yaw: 0 }]) {
  assert.equal(pin(project, grip, pointer, bad), null)
}
for (const bad of [null, { maxX: 0 }, { maxZ: -1 }, { maxH: NaN }, { maxX: Infinity }]) {
  assert.equal(pin(project, grip, pointer, turn, bad), null)
}
for (const bad of [null, {}, { u: 0, v: NaN }, { u: Infinity, v: 10 }]) {
  assert.equal(pin(project, grip, bad, turn), null)
}
for (const bad of [
  null, () => null, () => ({ u: 0, v: 0 }), (x, y) => ({ u: x, v: y }),
  (x, y, z) => ({ u: x, v: z * 1e-13 }),
  (x, y, z) => ({ u: x / (z + 1), v: z / (z + 1) }),
  (x, y, z) => x > 0 ? null : project(x, y, z)
]) assert.equal(pin(bad, grip, pointer, turn), null)
const horizon = 300 - 300 * view.scale * Math.tan(38 * Math.PI / 180)
for (const v of [horizon, horizon - 1]) {
  assert.equal(pin(project, grip, { u: 480, v }, turn), null)
}

for (const kind of ['overhead', 'oblique']) {
  const cam = camera(kind)
  const trials = [
    [{ h: 0, yaw: 0 }, 200, -20], [{ h: 12, yaw: 0 }, 0, 0],
    [turn, 0, 0], [turn, 200, -20]
  ]
  for (const [pose, du, dv] of trials) {
    const { pointer, delta, follow, gap } = comparison(cam, pose, du, dv)
    const exact = pin(cam.project, grip, pointer, pose)
    assert.equal(exact.limited, false)
    close(gap(exact), 0)
    const gaps = [delta, follow, exact].map(p => gap(p).toFixed(2))
    console.log(kind, pose.h, pose.yaw ? 90 : 0, du, dv, ...gaps)
  }
}
