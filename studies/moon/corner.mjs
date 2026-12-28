/** Unfamiliar commands. Test solved shoes against solids after movement and IK. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { makeWalker, steer } from '../../web/moon/drive.js'
import { schedule } from './paths.mjs'
import { legs } from './tripod.mjs'

const hull = JSON.parse(readFileSync(new URL('../../.local/moon/plane.json', import.meta.url)))
const toe = Math.max(...hull.legs.flatMap((p) => p.Foot.map(([x, z]) => Math.hypot(x, z)))) + 0.01
const rigidRadius = Math.max(
  ...Object.values(hull.fixed)
    .flat()
    .map(([x, z]) => Math.hypot(x, z)),
)
const cases = [
  [-16, -13, -15, 13],
  [15, -13, 16, 13],
  [-16, -13, 16, -12],
  [-16, 12, 16, 13],
  [-8, -4, -4, 1],
  [4, -1, 8, 4],
].map(([a, b, c, d]) => ({ min: [a, 0, b], max: [c, 5, d] }))
const radius = 3.8
const round = (x) => Math.round(x * 1e6) / 1e6
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

function local(root, point) {
  const dx = point[0] - root.x,
    dz = point[2] - root.z,
    c = Math.cos(root.yaw),
    s = Math.sin(root.yaw)
  return [c * dx - s * dz, point[1], s * dx + c * dz]
}

function edge(a, b, side, piece, root) {
  // The hinge axis is the third column of the orientation. Only X and Z matter here.
  const d = distance(a, b)
  const u = (b[0] - a[0]) / d,
    v = (b[1] - a[1]) / d,
    w = (b[2] - a[2]) / d
  const x = a[0] - root.x,
    z = a[2] - root.z
  const sx = side[0],
    sz = side[1]
  if (Math.max(Math.hypot(x, z), Math.hypot(b[0] - root.x, b[2] - root.z)) + piece.pad <= radius)
    return false
  for (const [i, j, k] of piece) {
    const px = x + i * v * sz + j * u + k * sx
    const pz = z - i * v * sx + j * w + k * sz
    if (px * px + pz * pz > radius ** 2) return true
  }
  return false
}

for (const [i, p] of hull.legs.entries()) {
  for (const [j, k] of ['Femur', 'Shin'].entries()) {
    p[k].pad = Math.max(
      ...p[k].map(([x, y, z]) => Math.hypot(x, z, Math.max(-y, 0, y - legs[i].lengths[j]))),
    )
  }
}

function outsideDisk(f, j, root) {
  if (rigidRadius > radius) return true
  const { hip, knee, foot } = f
  const dx = foot[0] - hip[0],
    dz = foot[2] - hip[2],
    len = Math.hypot(dx, dz)
  if (len < 1e-9) throw Error('Singular bend')
  const side = [-dz / len, dx / len]
  return (
    edge(hip, knee, side, hull.legs[j].Femur, root) || edge(knee, foot, side, hull.legs[j].Shin, root)
  )
}

function overlap(f, index) {
  const x = f.foot[0],
    z = f.foot[2]
  const c = Math.cos(f.yaw),
    s = Math.sin(f.yaw)
  let depth = 0,
    over = false
  for (const { min: a, max: b } of cases) {
    const u = x - Math.min(b[0], Math.max(x, a[0])),
      v = z - Math.min(b[2], Math.max(z, a[2]))
    if (u * u + v * v >= (toe - 1e-9) ** 2) continue
    over = true
    for (const [i, j] of hull.legs[index].Foot) {
      const tx = x + i * c + j * s,
        tz = z - i * s + j * c
      depth = Math.max(depth, Math.min(tx - a[0], b[0] - tx, tz - a[2], b[2] - tz))
    }
  }
  return { depth, over }
}

export function replay(config, path, baseline, observe = null) {
  const { hz, seed, rule } = config
  const root = { x: 0, z: 0, yaw: path.yaw, v: [0, 0] }
  const walk = makeWalker(legs, root, { hz, first: seed % 2 })
  const lastKnee = walk.feet.map((f) => local(root, f.knee))
  const lastFoot = walk.feet.map((f) => f.foot)
  let wall = 0,
    bad = 0,
    failed = 0,
    adjusted = 0,
    knee = 0,
    swing = 0,
    clipped = 0,
    outer = 0,
    inside = 0,
    near = 0,
    depth = 0,
    which = ''
  function clear(point) {
    const m = slideDisk(point[0], point[2], 0, 0, toe, cases)
    if (m.blocked || m.exhausted) failed++
    if (m.x !== point[0] || m.z !== point[2]) adjusted++
    return [m.x, point[1], m.z]
  }
  const filters = { landing: rule > 0 ? clear : null, path: rule > 1 ? clear : null }
  for (let i = 0; i < path.commands.length; i++) {
    const m = steer(root, path.commands[i], 1 / hz, cases, { radius, turn: 5, brake: Infinity })
    wall += Number(m.hits.length > 0)
    bad += Number(m.blocked || m.exhausted)
    if (rule === 0) baseline.push([root.x, root.z, root.yaw])
    else if (root.x !== baseline[i][0] || root.z !== baseline[i][1] || root.yaw !== baseline[i][2])
      throw Error('Animation touched the controller')
    const bank = walk.phase
    const feet = walk.step(root, filters)
    for (let j = 0; j < feet.length; j++) {
      const f = feet[j]
      const axis = local(root, f.knee)
      knee = Math.max(knee, distance(axis, lastKnee[j]) * hz)
      if (legs[j].phase === bank && (!f.planted || walk.landed === bank)) {
        swing = Math.max(swing, distance(f.foot, lastFoot[j]) * hz)
      }
      lastFoot[j] = f.foot
      lastKnee[j] = axis
      if (f.planted && f.limited) clipped++
      if (outsideDisk(f, j, root)) outer++
      const o = overlap(f, j)
      if (o.over) near++
      if (o.depth > 0.01) inside++
      if (o.depth > depth) {
        depth = o.depth
        which = legs[j].name + '@' + (i + 1)
      }
    }
    if (observe) observe(i + 1, root, feet)
  }
  return {
    ...config,
    wall,
    bad,
    failed,
    adjusted,
    clipped,
    outer,
    near,
    inside,
    depth: round(depth * 10),
    which,
    knee: round(knee),
    swing: round(swing),
  }
}

function main() {
  const rows = []
  for (const scale of [1, 1.5])
    for (const hz of [60, 120, 240]) {
      for (let seed = 1; seed <= 192; seed++) {
        const path = schedule(seed, scale, hz)
        const base = []
        for (const rule of [0, 1, 2]) rows.push(replay({ hz, seed, rule, scale }, path, base))
      }
      console.log(scale, hz, rows.length)
    }
  const raw = Buffer.from(JSON.stringify({ rigidRadius, toe, rows }) + '\n')
  const file = new URL('corner-runs.json.gz', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
  else if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Trial drift')
}
export { cases, hull, overlap, rigidRadius, toe, local, outsideDisk }
if (process.argv[1] === fileURLToPath(import.meta.url)) main()
