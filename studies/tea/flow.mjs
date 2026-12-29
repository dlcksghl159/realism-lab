/** Exercise the shipped, decoded triangles and the gameplay path in millimetres. */
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Matrix4, Vector3, Ray, DoubleSide } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { MeshoptDecoder as codec } from 'meshoptimizer/decoder'
import { decode } from '../../web/tea/service.js'
import { arm } from '../../web/tea/poses.js'
import { beat, infusion, length, ritual } from '../../web/tea/ritual.mjs'

await codec.ready
const data = await readFile(new URL('../../docs/tea/art/service.bin', import.meta.url))
const { meta, parts } = decode(Uint8Array.from(data).buffer)
const pose = arm(meta),
  m = new Matrix4()
const end = new Vector3(...meta.lip)
const pieces = ['service', 'yuja', 'bloom', 'mint']
for (const key of [...pieces, 'pot']) parts[key].boundsTree = new MeshBVH(parts[key])

let intersect = 0,
  worst = 0,
  floor = Infinity
const q = new Vector3()
const v = parts.pot.attributes.position
const [x0, h, z0] = ritual.jet,
  [dx, , dz] = ritual.direction
const samples = Math.ceil(120 * length)
for (let i = 0; i <= samples; i++) {
  const t = (i / samples) * length
  pose(t, m)
  if (parts.service.boundsTree.intersectsGeometry(parts.pot, m)) intersect++
  for (let j = 0; j < v.count; j++) {
    floor = Math.min(floor, q.fromBufferAttribute(v, j).applyMatrix4(m).y)
  }
  if (t >= ritual.lead && t <= ritual.lead + ritual.run) {
    worst = Math.max(
      worst,
      q
        .copy(end)
        .applyMatrix4(m)
        .distanceTo(new Vector3(...ritual.jet)),
    )
  }
}
console.log('Pot', samples + 1, 'times, crossings', intersect, 'low', floor, 'lip to exit', worst)
assert.equal(intersect, 0)
assert(floor >= -0.01 && worst < 4.2)

const target = {}
function jet(x, z) {
  const gap = [Infinity, Infinity, Infinity, Infinity]
  let count = 0
  const checks = process.argv.includes('--scan') ? 21 : 183
  const rings = checks === 21 ? 36 : 132
  for (let i = 0; i < checks; i++) {
    const t = ritual.lead + (infusion.last * (i + 0.5)) / checks
    const f = beat(t)
    if (!f.span) continue
    for (let j = 0; j <= rings; j++) {
      const age = f.span[0] + ((f.span[1] - f.span[0]) * j) / rings
      const p = infusion.parcel(f.seconds, age)
      count++
      for (const [k, name] of pieces.entries()) {
        const xx = x + dx * p.distance,
          zz = z + dz * p.distance
        q.set(xx, p.height, zz)
        if (k) q.sub(new Vector3(f.drift[0], f.height - ritual.to + f.bob, f.drift[1]))
        const point = parts[name].boundsTree.closestPointToPoint(
          q,
          target,
          0,
          Math.min(gap[k] + p.radius + 0.01, 28),
        )
        if (point) gap[k] = Math.min(gap[k], point.distance - p.radius)
      }
    }
  }
  if (checks === 183)
    console.log(
      'Surface check',
      count,
      Object.fromEntries(pieces.map((k, i) => [k, +gap[i].toFixed(4)])),
    )
  return gap
}

if (process.argv.includes('--scan')) {
  const list = []
  const refine = process.argv.includes('--refine')
  for (let i = 0; i < (refine ? 23 : 26); i++) {
    const a = (2 * Math.PI * i) / 26
    for (const r of refine ? Array.from({ length: 13 }, (_, i) => -34.5 + i * 0.5) : [26, 28, 30, 32]) {
      const x = (refine ? i * 0.5 - 3 : r * Math.sin(a)) - 48.1,
        z = (refine ? r : -r * Math.cos(a)) - 26.3
      const g = jet(x, z)
      if (Math.min(...g) < 0.4) continue
      const hidden = [
        [46, 466, 594],
        [0, 428, 394],
        [-48, 301, 553],
      ].map((v) => lines(v, x, z))
      list.push([x, z, Math.min(...g), ...hidden].map((v) => +v.toFixed(2)))
    }
  }
  console.log(list.sort((a, b) => a[3] + a[4] + a[5] - b[3] - b[4] - b[5] || b[2] - a[2]).slice(0, 16))
  process.exit()
}
const gap = jet(x0, z0)
assert(gap.every((g) => g > 0))

function lines(eye, x, z, items = pieces) {
  let blocked = 0
  const camera = new Vector3(...eye)
  for (let i = 0; i <= 100; i++) {
    const time = ritual.lead + infusion.first + ((infusion.last - infusion.first) * i) / 100
    const frame = beat(time)
    const target = new Vector3(x + frame.at[0] - x0, frame.height, z + frame.at[1] - z0)
    const dist = target.distanceTo(camera)
    const ray = new Ray(camera.clone(), target.sub(camera).normalize())
    for (const key of items) {
      ray.origin.copy(camera)
      if (key !== 'service')
        ray.origin.sub(new Vector3(frame.drift[0], frame.height - ritual.to + frame.bob, frame.drift[1]))
      if (parts[key].boundsTree.raycastFirst(ray, DoubleSide, 0, dist - 0.01)) {
        blocked++
        break
      }
    }
  }
  return blocked
}
for (const eye of [
  [46, 466, 594],
  [0, 428, 394],
  [-48, 301, 553],
]) {
  console.log(
    'Blocked by service',
    eye,
    'first',
    lines(eye, -48.3, 3.57),
    'revised',
    lines(eye, x0, z0),
    'cup only',
    lines(eye, x0, z0, ['service']),
  )
}
