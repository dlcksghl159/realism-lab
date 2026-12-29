/** Camera transport. Follow only loaded legs. Check an independent projection plus
 * conservative oriented envelopes at 120 Hz and every arrival/departure.
 * Run from repository root with node studies/line/follow.mjs. */
import { PerspectiveCamera, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { table, project, follow } from '../../web/line/table.mjs'
import { journey } from '../../web/line/drive.mjs'
import { code, decode, transfer } from '../../web/line/yard.mjs'
import { laneZ } from '../../web/line/rail.mjs'

const size = [
  [266, 242],
  [320, 214],
  [360, 349],
  [390, 480],
  [430, 600],
  [551, 325],
  [600, 252],
  [768, 810],
  [810, 365],
  [744, 222],
  [888, 411],
  [980, 357],
  [1366, 522],
  [2490, 697],
]
const shapes = size.flatMap(([w, h]) => [table(w, h), table(w, h, true)])
const camera = new PerspectiveCamera()
function reference(frame, w, h) {
  const { at, fov, el, az, width } = frame
  camera.aspect = w / h
  camera.fov = fov
  const r = width / (2 * camera.aspect * Math.tan((fov * Math.PI) / 360))
  camera.position.setFromSphericalCoords(r, Math.PI * 0.5 - el, az).add(new Vector3(...at))
  camera.lookAt(...at)
  camera.near = 1.68
  camera.far = r + 1950
  camera.updateMatrixWorld(true)
  camera.updateProjectionMatrix()
  return (x, y, z) => {
    const pt = new Vector3(x, y, z).project(camera)
    return { x: w * (0.5 + 0.5 * pt.x), y: h * (0.5 - 0.5 * pt.y) }
  }
}
let maximum = 0,
  compared = 0
function crosscheck({ w, h, frame }) {
  const a = reference(frame, w, h),
    b = project(frame, w, h)
  for (let id = 0; id < 3; id++)
    for (let x = -550; x <= 550; x += 4) {
      const y = (x + 550) % 47,
        z = laneZ(id)
      const p = a(x, y, z),
        q = b(x, y, z)
      maximum = Math.max(maximum, Math.hypot(p.x - q.x, p.y - q.y))
      compared++
    }
}
for (const layout of shapes) {
  if (!layout.diagram) crosscheck(layout)
  const { rows, pick, badge, w, h } = layout
  for (const [
    i,
    {
      x,
      y,
      box: [l, t, r, b],
      pieces,
    },
  ] of rows.entries()) {
    assert.ok(l >= 0 && t >= 0 && r <= w && b <= h && b - t >= 44 && badge >= 34)
    assert.equal(pick(x, y), i)
    for (const p of pieces) assert.equal(pick(p.x, p.y), i)
    if (i) assert.equal(pick(x, (rows[i - 1].box[3] + t) / 2), null)
  }
}
assert.ok(maximum < 1e-8)
const runs = []
for (let from = 0; from < 3; from++)
  for (let to = 0; to < 3; to++)
    if (to !== from) {
      for (let n = 1; n <= 2; n++)
        for (let src = n; src <= 4; src++)
          for (let dest = 0; dest + n <= 4; dest++) {
            const a = ['', '', '']
            a[from] = 'ampl'.slice(0, src)
            a[to] = 'bchf'.slice(0, dest)
            const act = code(from, to, n)
            runs.push(
              journey({ before: { rows: a }, after: { rows: transfer(a, act) }, travel: decode(act) }),
            )
          }
    }
assert.equal(runs.length, 150)
function bounds(car, long, wide, height, points) {
  const { x, z, c, s } = car
  for (const u of [-long, long])
    for (const v of [-wide, wide])
      for (const y of [-4, height]) points.push([x + u * c - v * s, y, z + u * s + v * c])
}
function counters() {
  return { frames: 0, cropped: 0, motorOff: 0, missing: 0, worst: Infinity }
}
function measure(counter, data, shot, points) {
  const { diagram, w, h, frame, viewBox } = data
  const scale = w / viewBox[2]
  const f = diagram
    ? (x, y, z) => ({ x: (x - viewBox[0]) * scale, y: (z - viewBox[1]) * scale })
    : project(frame, w, h)
  const margin = (x, y, z) => {
    const a = f(x, y, z)
    return Math.min(a.x, w - a.x, a.y, h - a.y)
  }
  let low = Infinity
  for (const [x, y, z] of points) low = Math.min(low, margin(x, y, z))
  counter.frames++
  if (low < 0) counter.cropped++
  if (margin(shot.motor.x, 14, shot.motor.z) < 0) counter.motorOff++
  if ([...shot.load].some((k) => margin(shot.cars[k].x, 14, shot.cars[k].z) < 0)) counter.missing++
  counter.worst = Math.min(counter.worst, low)
}
const stats = {}
for (const name of ['wideMap', 'wideModel', 'closeMap', 'closeModel']) {
  stats[name] = [counters(), counters()]
}
let handoffs = 0
for (const trip of runs) {
  const { frame, phases, cut } = trip
  const times = new Set()
  for (const p of phases) {
    if (!p.load) continue
    for (let i = 0; i < p.length * 120; i++) times.add(p.at + i / 120)
    times.add(p.at + p.length - 1e-7)
  }
  for (const p of phases.slice(1)) {
    for (const l of shapes) {
      const f = (t) => follow(l, frame(p.at + t), trip).frame.at[0]
      assert.ok(Math.abs(f(1e-6) - f(-1e-6)) < 1e-6)
      handoffs++
    }
  }
  for (const t of times) {
    const shot = frame(t)
    assert.equal(shot.load, cut)
    const points = []
    bounds(shot.motor, 47, 20, 52, points)
    for (const id of cut) bounds(shot.cars[id], 34, 20, 48, points)
    for (const l of shapes) {
      const [a, b] = stats[(l.narrow ? 'close' : 'wide') + (l.diagram ? 'Map' : 'Model')]
      measure(a, l, shot, points)
      measure(b, follow(l, shot, trip), shot, points)
    }
  }
}
console.log(JSON.stringify({ compared, maximum, handoffs, stats }, null, 2))
for (const [a, b] of Object.values(stats)) {
  assert.equal(b.cropped, 0)
  assert.equal(a.frames, b.frames)
}
