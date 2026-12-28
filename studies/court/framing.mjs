/** Project independently recovered rig landmarks, including constrained ankles. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3, Quaternion } from 'three'
import { routes, mixRoute } from './routes.mjs'
import { dummy } from './rig-fixture.mjs'
import { handInFrame } from '../../web/court/bout.js'
import { Director } from '../../web/court/lock.js'

const rig = dummy(),
  up = new Vector3(0, 1, 0)
const make = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
function landmarks(f) {
  const q = new Quaternion().setFromAxisAngle(up, f.yaw),
    root = make(f.x, 0, f.z)
  rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const ref = (key, x, y, z) => {
    const i = rig.i[key]
    return make(x, y, z)
      .applyQuaternion(rig.rotations[i])
      .add(rig.targets[i])
      .applyQuaternion(q)
      .add(root)
  }
  return {
    head: [ref('head', 0, 0.266, 0), ref('head', 0, 0.127, 0.12)],
    foot: ['footR', 'footL'].flatMap((k) => [ref(k, 0, -0.104, -0.052), ref(k, 0, -0.104, 0.163)]),
    grip: [ref('sword', 0, 0, 0)],
    tip: [ref('sword', 0, 0.059, 0.926)],
    size: [root, root.clone().addScaledVector(up, 1.7)],
  }
}
function screen(p, c) {
  const q = p.clone().project(c)
  return [0.5 * (1 + q.x), 0.5 * (1 - q.y), q.z]
}
const mm = (x) => Math.round(1000 * x)
function evaluate(route, interval, [w, h]) {
  const dt = interval / 120
  const frames = []
  for (let i = 0; i < route.poses.length; i += interval) frames.push(route.poses[i])
  const modes = ['rehearsal', 'fit', 'steady', 'lead', 'room']
  const rigs = modes.map((mode) => Object.assign(new Director(), { mode }))
  const fields = ['head', 'foot', 'grip', 'tip']
  const empty = () => Object.fromEntries(fields.map((k) => [k, 0]))
  const counts = modes.map((mode) => ({
    mode,
    n: 0,
    miss: empty(),
    outside: 0,
    streak: empty(),
    peak: empty(),
    size: 2,
    travel: 0,
    depth: 0,
    peakChange: 0,
    peakDepth: 0,
    closer: 0,
  }))
  for (const { frames: pose, markers } of frames) {
    for (let j = 0; j < rigs.length; j++) {
      const d = rigs[j],
        c = counts[j],
        old = d.camera.position.clone()
      const cam = d.frame(pose, dt, w / h)
      const eye = cam.position.distanceTo(d.center)
      if (c.n) {
        const change = old.distanceTo(cam.position)
        const depth = Math.abs(eye - c.last)
        c.peakChange = Math.max(c.peakChange, change)
        c.peakDepth = Math.max(c.peakDepth, depth)
        c.travel += change
        c.depth += depth
      }
      c.last = eye
      if (eye < counts[0].last - 1e-6) c.closer++
      c.n++
      c.outside += Number(
        markers.some((m) =>
          m.tip.some((p) => {
            const [x, y] = screen(p, cam)
            return x < 0 || y < 0 || x > 1 || y > 1
          }),
        ),
      )
      for (const k of fields) {
        const missed = markers.some((m) =>
          m[k].some((p) => {
            const [x, y, z] = screen(p, cam)
            return x < 0.04 || x > 0.96 || y < 0.12 || y > 0.86 || Math.abs(z) > 1
          }),
        )
        c.miss[k] += Number(missed)
        c.streak[k] = missed ? c.streak[k] + 1 : 0
        c.peak[k] = Math.max(c.peak[k], c.streak[k])
      }
      for (const m of markers) {
        const pair = m.size.map((p) => screen(p, cam))
        c.size = Math.min(c.size, pair[0][1] - pair[1][1])
      }
    }
  }
  return counts.map((c) => ({
    route: route.key,
    hz: 120 / interval,
    view: w + '/' + h,
    mode: c.mode,
    n: c.n,
    miss: c.miss,
    outside: c.outside,
    longest: c.peak,
    smallest: mm(c.size),
    path: mm(c.travel),
    change: mm(c.peakChange),
    dolly: mm(c.depth),
    jump: mm(c.peakDepth),
    closer: c.closer,
  }))
}
const rows = []
const transfer = process.argv.includes('--transfer')
const trials = transfer ? Array.from({ length: 8 }, (_, i) => mixRoute(79 + 1237 * i)) : routes()
for (const r of trials) {
  for (const p of r.poses) p.markers = p.frames.map(landmarks)
  for (const size of transfer
    ? [
        [21, 9],
        [5, 4],
        [10, 16],
        [9, 21],
      ]
    : [
        [16, 9],
        [4, 3],
        [1, 1],
        [9, 19.5],
      ])
    for (const interval of transfer ? [3, 4] : [2, 5]) rows.push(...evaluate(r, interval, size))
}
export function summary(rows) {
  return ['rehearsal', 'fit', 'steady', 'lead', 'room'].map((mode) => {
    const a = rows.filter((r) => r.mode === mode)
    const sum = (f) => a.reduce((x, r) => x + f(r), 0),
      high = (f) => Math.max(...a.map(f)),
      low = (f) => Math.min(...a.map(f))
    return {
      mode,
      n: sum((r) => r.n),
      ...Object.fromEntries(['head', 'foot', 'grip', 'tip'].map((k) => [k, sum((r) => r.miss[k])])),
      off: sum((r) => r.outside),
      worst: high((r) => (r.longest.tip / r.hz) * 1000).toFixed(1),
      smallest: low((r) => r.smallest),
      path: sum((r) => r.path),
      dolly: sum((r) => r.dolly),
      change: high((r) => r.change),
      jump: high((r) => r.jump),
      closer: sum((r) => r.closer),
    }
  })
}
console.table(summary(rows))
if (process.argv.includes('--screen'))
  for (const v of ['16/9', '4/3', '1/1', '9/19.5'])
    console.table(summary(rows.filter((r) => r.view === v)))
if (process.argv.includes('--detail'))
  for (const name of ['win', 'loss', 'orbit', 'reverse'])
    console.table(summary(rows.filter((r) => r.route === name)))
const path = new URL(transfer ? 'framing-extra.json' : 'framing.json', import.meta.url)
if (process.argv.includes('--write'))
  writeFileSync(path, '[\n' + rows.map((row) => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n')
else if (!process.argv.includes('--inspect')) assert.deepEqual(rows, JSON.parse(readFileSync(path)))
