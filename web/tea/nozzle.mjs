import * as T from 'three'
import { infusion, ritual } from './ritual.mjs'
const {
  speed,
  jet,
  direction: [dx, , dz],
} = ritual

// Two independent parameters. At each age, sweep the cross-section normal
// to the local streamline tangent. Its radius comes from that parcel's speed.
export function tube(rings, count) {
  const g = new T.BufferGeometry()
  for (const key of ['position', 'normal']) {
    g.setAttribute(
      key,
      new T.BufferAttribute(new Float32Array(rings * count * 3), 3).setUsage(T.DynamicDrawUsage),
    )
  }
  g.setAttribute(
    'flight',
    new T.BufferAttribute(new Float32Array(rings * count), 1).setUsage(T.DynamicDrawUsage),
  )
  const ids = []
  for (let i = 0; i < rings - 1; i++)
    for (let j = 0; j < count; j++) {
      const k = i * count + j,
        b = i * count + ((j + 1) % count)
      ids.push(k, k + count, b, b, k + count, b + count)
    }
  g.setIndex(ids)
  const u = Array.from({ length: count }, (_, i) => Math.cos((2 * Math.PI * i) / count))
  const v = Array.from({ length: count }, (_, i) => Math.sin((2 * Math.PI * i) / count))

  function update(frame) {
    const [tail, head] = frame.span
    const { position, normal, flight } = g.attributes
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1)
      const age = tail + (head - tail) * t
      const { vy, distance, height, radius, speed: s } = infusion.parcel(frame.seconds, age)
      // The two end rings extend just inside the opaque spout and water surface.
      const pad = (i === rings - 1 && frame.impacting ? 5.6 : 0) - (i === 0 && tail === 0 ? 5.2 : 0)
      const advance = distance + (pad * speed) / s
      const x = jet[0] + dx * advance,
        z = jet[2] + dz * advance,
        y = height - (pad * vy) / s
      for (let j = 0; j < count; j++) {
        const a = u[j],
          b = v[j],
          k = i * count + j
        const nx = (dx * b * vy) / s - a * dz,
          ny = (b * speed) / s,
          nz = (dz * b * vy) / s + a * dx
        position.setXYZ(k, x + nx * radius, y + ny * radius, z + nz * radius)
        normal.setXYZ(k, nx, ny, nz)
        flight.setX(k, age)
      }
    }
    position.needsUpdate = normal.needsUpdate = flight.needsUpdate = true
  }
  return { g, update }
}
