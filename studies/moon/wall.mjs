/** Held trajectories against a release line and a flat wall after collision response. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { approachXZ } from '../../skills/realism-lab/scripts/stride.mjs'
import { legs } from './tripod.mjs'
import { makeWalker, steer } from '../../web/moon/drive.js'

const shapes = JSON.parse(readFileSync(new URL('../../.local/moon/plane.json', import.meta.url)))
const fixed = Object.entries(shapes.fixed)
const rates = [60, 90, 120, 240]
const brakes = [270, 540, 0]
const radii = [2.8, 3.2, 3.5, 3.8, 4.1, 4.4, 4.7]
const q = (n) => Math.round(n * 1e6) / 1e6
const obstacle = [{ min: [0, 0, -120], max: [1, 10, 120] }]
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const plane = (a, x, z) => {
  let best = -Infinity
  for (const p of a) best = Math.max(best, x * p[0] + z * p[1])
  return best
}
function strut(vertices, a, b, side) {
  // First row of the basis whose columns are Y cross Z, Y and the hinge axis Z.
  const u = b[0] - a[0],
    v = b[1] - a[1],
    w = b[2] - a[2]
  const inv = 1 / Math.hypot(u, v, w)
  const x = v * side[1] * inv,
    y = u * inv,
    z = side[0]
  let best = -Infinity
  for (const p of vertices) best = Math.max(best, p[0] * x + p[1] * y + p[2] * z)
  return a[0] + best
}

function extent(root, feet) {
  let max = -Infinity,
    who = ''
  function take(name, x) {
    if (x > max) {
      max = x
      who = name
    }
  }
  const c = Math.cos(root.yaw),
    s = Math.sin(root.yaw)
  for (const [k, p] of fixed) take(k, root.x + plane(p, c, s))
  for (let j = 0; j < 6; j++) {
    const { hip, knee, foot, yaw } = feet[j]
    const name = legs[j].name
    const m = shapes.legs[j]
    const x = foot[0] - hip[0],
      z = foot[2] - hip[2]
    const w = Math.hypot(x, z)
    if (w < 1e-8) throw Error('Singular bend')
    const axis = [-z / w, x / w]
    take('Femur' + name, strut(m.Femur, hip, knee, axis))
    take('Shin' + name, strut(m.Shin, knee, foot, axis))
    take('Foot' + name, foot[0] + plane(m.Foot, Math.cos(yaw), Math.sin(yaw)))
  }
  return { max, who }
}

function commands(kind, t, speed) {
  function angle(degrees) {
    const u = (degrees * Math.PI) / 180
    return [speed * Math.cos(u), speed * Math.sin(u)]
  }
  if (t >= 3.5) return [0, 0]
  switch (kind) {
    case 'square':
      return t < 2 ? [speed, 0] : t < 2.5 ? [0, 0] : [-speed, 0]
    case 'slide':
      return t < 2 ? angle(30) : t < 2.5 ? [0, speed] : angle(135)
    case 'zigzag':
      return t < 2.5 ? angle(Math.floor(t * 4) % 2 ? 25 : -25) : [-speed, 0]
    default:
      throw Error(kind)
  }
}

function inside(root, feet, bank) {
  const points = feet.filter((_, i) => legs[i].phase === bank).map((f) => f.foot)
  const signs = points.map((a, i) => {
    const b = points[(i + 1) % 3]
    return (a[0] - root.x) * (b[2] - root.z) - (a[2] - root.z) * (b[0] - root.x)
  })
  return Math.min(...signs) >= -1e-9 || Math.max(...signs) <= 1e-9
}
function local(r, v) {
  const x = v[0] - r.x,
    z = v[2] - r.z
  const c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  return [c * x - s * z, v[1], s * x + c * z]
}

function run(kind, hz, speed, brake, facing, turn, first) {
  const root = { x: -12.8, z: 0, yaw: (facing - 1) * Math.PI * 0.5, v: [0, 0] }
  const walk = makeWalker(legs, root, { hz, first })
  let lastKnee = walk.feet.map((f) => local(root, f.knee))
  let lastFoot = walk.feet.map((f) => f.foot)
  let top = -Infinity,
    at = '',
    ti = 0,
    settled = null,
    limited = 0,
    outside = 0,
    stuck = 0
  let toe = 0,
    knee = 0,
    still = false
  const firstHit = radii.map(() => null)
  for (let i = 1; i <= 4 * hz; i++) {
    const request = commands(kind, (i - 0.5) / hz, speed)
    const m = steer(root, request, 1 / hz, obstacle, { turn, radius: 3.8, brake: brake || Infinity })
    if (m.exhausted || m.blocked) stuck++
    const bank = walk.phase
    const feet = walk.step(root)
    const p = extent(root, feet)
    if (p.max > top) {
      top = p.max
      at = p.who
      ti = i
    }
    for (let j = 0; j < radii.length; j++) {
      if (!firstHit[j] && p.max + 3.8 - radii[j] > 0.01) firstHit[j] = [i, p.who]
    }
    if (kind === 'square' && i === Math.round(hz * 2.5)) {
      settled = -p.max
      still = walk.left === 0 && walk.elapsed === 0
    }
    const contact = feet.every((f) => f.planted)
    if (!inside(root, feet, 1 - bank) && !(contact && inside(root, feet, bank))) outside++
    for (let j = 0; j < 6; j++) {
      const f = feet[j]
      if (f.planted && f.limited) limited++
      const u = local(root, f.knee)
      knee = Math.max(knee, hz * len(u, lastKnee[j]))
      if (legs[j].phase === bank && (!f.planted || walk.landed === bank)) {
        toe = Math.max(toe, hz * len(f.foot, lastFoot[j]))
      }
      lastKnee[j] = u
      lastFoot[j] = f.foot
    }
  }
  return {
    kind,
    hz,
    speed,
    brake,
    facing,
    turn,
    first,
    limited,
    outside,
    stuck,
    knee: q(knee),
    toe: q(toe),
    top: q(top * 10),
    at,
    ti,
    settled: settled === null ? null : q(settled * 10),
    still,
    firstHit,
  }
}

const lines = [],
  wall = []
for (const hz of rates)
  for (const speed of [6, 12, 18])
    for (const brake of brakes) {
      for (const age of [0, 0.25, 0.5, 0.75]) {
        let velocity = speed
        let travel = (age * velocity) / hz
        for (let i = 0; i < hz; i++) {
          velocity = brake ? approachXZ([velocity, 0], [0, 0], brake / hz)[0] : 0
          travel += velocity / hz
          if (velocity === 0) break
        }
        lines.push({ hz, speed, brake, age, mm: q(travel * 10) })
      }
      for (const kind of ['square', 'slide', 'zigzag'])
        for (const facing of [0, 1, 2])
          for (const turn of [5, 8])
            for (const first of [0, 1]) {
              wall.push(run(kind, hz, speed, brake, facing, turn, first))
            }
      if (!brake) console.log(hz, speed, wall.length)
    }
const out = Buffer.from(JSON.stringify({ lines, wall }) + '\n')
const dest = new URL('wall-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(dest, gzipSync(out, { level: 9 }))
else if (!gunzipSync(readFileSync(dest)).equals(out)) throw Error('Wall replay changed')
