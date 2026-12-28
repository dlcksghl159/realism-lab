/** Compare disk solvers at a known contact sector and on unseen control paths. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { slideContacts } from '../../skills/realism-lab/scripts/planes.mjs'
import { steer } from '../../web/moon/drive.js'
import { schedule } from './paths.mjs'

const methods = [slideDisk, (...a) => slideDisk(...a, { iterations: 24 }), slideContacts]
const q = (n) => Math.round(n * 1e10) / 1e10
const angle = (n) => (n * Math.PI) / 180
const box = (a, b, c, d) => ({ min: [a, 0, b], max: [c, 5, d] })
function depth(x, z, r, boxes) {
  let max = 0
  for (const { min: a, max: b } of boxes) {
    const ox = x - Math.min(b[0], Math.max(x, a[0]))
    const oz = z - Math.min(b[2], Math.max(z, a[2]))
    max = Math.max(max, r - Math.hypot(ox, oz))
  }
  return max
}

const sectors = []
for (let a = 5; a <= 85; a += 5) {
  const c = Math.cos(angle(a)),
    s = Math.sin(angle(a))
  const shapes = [box(1, -4, 5, 4), box(-c - 3, -s - 3, -c, -s)]
  for (let n = 0; n < 360; n += 5)
    for (const r of [0.001, 0.02, 0.06, 0.12])
      for (let order = 0; order < 2; order++) {
        const boxes = order ? shapes.slice().reverse() : shapes
        const x = r * Math.cos(angle(n)),
          z = r * Math.sin(angle(n))
        for (const [solver, move] of methods.entries()) {
          const m = move(0, 0, x, z, 1, boxes)
          sectors.push([
            a,
            n,
            r,
            order,
            solver,
            q(m.x),
            q(m.z),
            q(depth(m.x, m.z, 1, boxes)),
            m.hits.length,
            Number(m.blocked || m.exhausted),
          ])
        }
      }
}

const room = [
  box(-16, -13, -15, 13),
  box(15, -13, 16, 13),
  box(-16, -13, 16, -12),
  box(-16, 12, 16, 13),
  box(-8, -4, -4, 1),
  box(4, -1, 8, 4),
]
const runs = []
for (const scale of [1, 1.5])
  for (const hz of [60, 120, 240]) {
    for (let seed = 193; seed <= 384; seed++) {
      const path = schedule(seed, scale, hz)
      const earlier = []
      for (const [solver, move] of methods.entries()) {
        let bad = 0,
          contacts = 0,
          gap = 0,
          inside = 0,
          first = null,
          length = 0
        const root = { x: 0, z: 0, yaw: path.yaw, v: [0, 0] }
        for (const [i, request] of path.commands.entries()) {
          const { x, z } = root
          let intended
          const sweep = (...args) => {
            intended = args.slice(2, 4)
            return move(...args)
          }
          const m = steer(root, request, 1 / hz, room, {
            move: sweep,
            radius: 3.8,
            turn: 5,
            brake: Infinity,
          })
          contacts += m.hits.length
          if (m.blocked || m.exhausted) {
            bad++
            if (!first) first = [i + 1, x, z, ...intended]
          }
          inside = Math.max(inside, depth(root.x, root.z, 3.8, room))
          length += Math.hypot(root.x - x, root.z - z)
          if (!solver) earlier.push([root.x, root.z])
          else gap = Math.max(gap, Math.hypot(root.x - earlier[i][0], root.z - earlier[i][1]))
        }
        runs.push({
          seed,
          hz,
          scale,
          solver,
          contacts,
          bad,
          first,
          inside: q(inside),
          gap: q(gap),
          length: q(length),
        })
      }
    }
    console.log(scale, hz, runs.length)
  }

const buffer = Buffer.from(JSON.stringify({ sectors, runs }) + '\n')
const file = new URL('planes-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(buffer, { level: 9 }))
else if (!gunzipSync(readFileSync(file)).equals(buffer)) throw Error('Trial drift')
