/** Check the high-detail assembly with the selected collision response and new command seeds. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { makeWalker, steer, shortest } from '../../web/moon/drive.js'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { slideContacts } from '../../skills/realism-lab/scripts/planes.mjs'
import { schedule } from './paths.mjs'
import { legs } from './tripod.mjs'
import { cases, hull, overlap, rigidRadius, toe, local, outsideDisk } from './corner.mjs'

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const round = (n) => Math.round(n * 1e6) / 1e6
const delta = (f) => Math.atan2(f.foot[0] - f.hip[0], f.foot[2] - f.hip[2])

function struts(f, j, root) {
  const dx = f.foot[0] - f.hip[0],
    dz = f.foot[2] - f.hip[2]
  const len = Math.hypot(dx, dz)
  const sx = -dz / len,
    sz = dx / len
  let largest = 0
  for (const [a, b, vertices] of [
    [f.hip, f.knee, hull.legs[j].Femur],
    [f.knee, f.foot, hull.legs[j].Shin],
  ]) {
    const d = dist(a, b)
    const u = (b[0] - a[0]) / d,
      v = (b[1] - a[1]) / d,
      w = (b[2] - a[2]) / d
    for (const [i, k, l] of vertices) {
      const x = a[0] + i * v * sz + k * u + l * sx,
        z = a[2] - i * v * sx + k * w + l * sz
      if ((x - root.x) ** 2 + (z - root.z) ** 2 < 3.8 ** 2) continue
      for (const box of cases)
        largest = Math.max(
          largest,
          Math.min(x - box.min[0], box.max[0] - x, z - box.min[2], box.max[2] - z),
        )
    }
  }
  return largest
}

export function walk(config, trace, observer = null) {
  const { hz, seed, cadence, tuck } = config
  const input = schedule(seed, 1, hz)
  const root = { x: 0, z: 0, yaw: input.yaw, v: [0, 0] }
  const rig = makeWalker(legs, root, { hz, first: seed % 2, cadence, tuck })
  const oldFeet = rig.feet.map((f) => f.foot)
  const oldKnees = rig.feet.map((f) => local(root, f.knee))
  const oldTurn = rig.feet.map((f) => delta(f) - root.yaw)
  const store = !trace.length
  let bad = 0,
    inward = 0,
    failed = 0,
    limited = 0,
    reach = 0,
    shoe = 0,
    limb = 0,
    outside = 0
  let knee = 0,
    air = 0,
    turn = 0
  function clear(p) {
    const t = slideDisk(p[0], p[2], 0, 0, toe, cases)
    failed += Number(t.blocked || t.exhausted)
    return [t.x, p[1], t.z]
  }
  for (const [i, cmd] of input.commands.entries()) {
    const m = steer(root, cmd, 1 / hz, cases, {
      radius: 3.8,
      turn: 5,
      brake: Infinity,
      move: slideContacts,
      response: 'combined',
    })
    bad += Number(m.blocked || m.exhausted)
    if (m.contacts.some((n) => n.x * root.v[0] + n.z * root.v[1] < -0.001)) inward++
    if (store) trace.push([root.x, root.z, root.yaw])
    else if (root.x !== trace[i][0] || root.z !== trace[i][1] || root.yaw !== trace[i][2])
      throw Error('Animation changed the root')
    const bank = rig.phase
    const feet = rig.step(root, { landing: clear, path: clear })
    for (let j = 0; j < 6; j++) {
      const f = feet[j]
      const a = local(root, f.knee)
      knee = Math.max(knee, hz * dist(a, oldKnees[j]))
      if (legs[j].phase === bank && (!f.planted || rig.landed === bank))
        air = Math.max(air, hz * dist(f.foot, oldFeet[j]))
      const angle = delta(f) - root.yaw
      turn = Math.max(turn, Math.abs(shortest(angle - oldTurn[j])))
      oldTurn[j] = angle
      oldKnees[j] = a
      oldFeet[j] = f.foot
      if (f.planted && f.limited) {
        limited++
        reach = Math.max(reach, f.error)
      }
      shoe = Math.max(shoe, overlap(f, j).depth)
      if (outsideDisk(f, j, root)) {
        outside++
        limb = Math.max(limb, struts(f, j, root))
      }
    }
    if (observer) observer(i + 1, root, rig)
  }
  return {
    ...config,
    bad,
    inward,
    failed,
    limited,
    outside,
    reach: round(reach * 10),
    shoe: round(shoe * 10),
    limb: round(limb * 10),
    turn: round((turn * 180) / Math.PI),
    air: round(air),
    knee: round(knee),
  }
}

function main() {
  const rows = []
  for (const base of [0, 768])
    for (const hz of [60, 120, 240]) {
      for (let seed = base + 1; seed <= base + 192; seed++) {
        const trace = []
        for (const cadence of [15, 20])
          for (const tuck of [0, 0.14]) rows.push(walk({ seed, hz, cadence, tuck }, trace))
      }
      console.log(base, hz, rows.length)
    }
  const raw = Buffer.from(JSON.stringify({ rigidRadius, rows }) + '\n')
  const file = new URL('actor-runs.json.gz', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
  else if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Assembly trial changed')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main()
