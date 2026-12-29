import * as T from 'three'
import { TAU, V, rng, smooth } from './form.mjs'
import { ENTER, EMERGE } from './waves.mjs'
import { RELEASE, WATER, behavior } from './track.mjs'

// A thin crown with a rolled lip. Evaluate the same profile at either
// side of the seam. The skirt is submerged, including collapsed sections.
export function rim(impact, material, gravity) {
  const count = 240,
    rows = 16
  const shape = new T.PlaneGeometry(1, 1, count, rows)
  const position = shape.attributes.position
  position.setUsage(T.DynamicDrawUsage)
  const wall = new T.Mesh(shape, material)
  wall.name = 'Crown'
  wall.layers.set(2)
  wall.frustumCulled = false
  const columns = []
  const { sin, cos } = Math
  const phase = impact.x * 0.43
  const speed = impact.speed
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count
    const angle = a + 0.12 * sin(3 * a + phase) + 0.067 * sin(5 * a - 0.7 * phase)
    const finger = (0.5 + 0.5 * sin(11 * a + 0.45 * sin(5 * a) + 0.36 * phase)) ** 4
    const arch = 0.64 + 0.36 * cos(3 * a - 1.9 + phase) + 0.23 * sin(7 * a + 0.38)
    const tall =
      275 + 238 * arch + finger * (197 + 127 * sin(3 * a + 3)) + 67 * sin(15 * a + 0.67 * phase)
    const radius = 12.2 + 2.5 * sin(4 * a + phase) + 1.1 * cos(7 * a + 0.5 * phase)
    const rush = 165 + 53 * cos(6 * a - 0.4 * phase) + 83 * arch
    columns.push({ a, ca: cos(angle), sa: sin(angle), finger, vy: tall * speed, radius, rush })
  }
  columns.push(columns[0])
  function update(time) {
    const t = time - impact.t - 0.009
    wall.visible = t > 0 && t < 0.25
    if (!wall.visible) return
    const expand = smooth(0, 0.019, t)
    let highest = -Infinity
    for (const [i, q] of columns.entries()) {
      const { a, ca, sa, finger, radius, rush } = q
      const h = t * (q.vy - gravity * 0.5 * t)
      highest = Math.max(h, highest)
      const base = radius + t * (157 + speed * 78)
      const w =
        expand *
        (0.74 + 0.25 * cos(19 * a + 32 * t) + 0.09 * sin(7 * a) + 0.41 * finger) *
        smooth(-1, 6, h)
      const lift = expand * (4.8 + 3 * sin(4 * a - 31 * t) + t * rush * 0.31) * smooth(-1, 4, h)
      const twist = sin(4 * a + phase + 23 * t) * 2.7 * expand
      const lip = base + (rush + speed * 41) * t * 0.85 - lift + 3.1 * expand
      for (let j = 0; j <= rows; j++) {
        const u = Math.min(1, j / 10),
          curl = (j - 10) * 0.27 * Math.PI
        const behind = h < -2 ? -2 : h
        const ruffle = (sin(23 * a + u * 3 + 61 * t) + sin(41 * a + 6 * u - 22 * t) * 0.47) * expand
        const r =
          (j < 10
            ? base + (lip - base) * u * u - Math.sin(Math.PI * u) * lift
            : lip + w * (1 - Math.cos(curl))) +
          0.81 * ruffle
        const y = j < 10 ? -2 + (behind + 2) * u : behind + w * Math.sin(curl)
        const slant = u * u * twist + 0.39 * ruffle
        position.setXYZ(
          j * (count + 1) + i,
          impact.x + r * ca - slant * sa - 31 * t * u,
          WATER + y,
          impact.z + r * sa + slant * ca,
        )
      }
    }
    wall.visible = highest > -0.3
    if (!wall.visible) return
    shape.computeVertexNormals()
    const n = shape.attributes.normal
    for (let j = 0; j <= rows; j++) {
      const a = j * (count + 1),
        b = a + count
      const m = V().fromBufferAttribute(n, a).add(V().fromBufferAttribute(n, b)).normalize()
      for (const i of [a, b]) n.setXYZ(i, m.x, m.y, m.z)
    }
    position.needsUpdate = n.needsUpdate = true
  }
  return { wall, update }
}

// Sub-millimetre droplets clustered along departing filaments. They
// separate as the bird moves. No individual sound or point lights.
export function mist(life, seed = 22117) {
  const rand = rng(seed),
    rows = []
  const emit = (position, velocity, time, size) => {
    rows.push({ position, velocity, time, size, life: life(position.y, velocity.y), mist: true })
  }
  for (let i = 0; i < 25; i++) {
    const time = rand(0.354, 0.459)
    const a = rand(0, TAU)
    const reach = rand(12, 33)
    const origin = behavior(RELEASE + time)
    const world = V(
      origin.x + reach * Math.cos(a),
      Math.max(WATER + 0.1, origin.y - rand(4, 25)),
      origin.z + reach * Math.sin(a),
    )
    const v = V(rand(-642, 115) + 222 * Math.cos(a), rand(173, 906), rand(-895, 84) + 212 * Math.sin(a))
    for (let j = 0; j < 14; j++) {
      const u = j / 13,
        k = 0.53 + 0.62 * u
      const pos = world.clone().addScaledVector(v, 0.004 * u)
      const d = v
        .clone()
        .multiplyScalar(k)
        .add(V(rand(-25, 25), rand(-30, 30), rand(-19, 19)))
      emit(pos, d, time + u * 0.002, 0.14 + 0.65 * rand() ** 2)
    }
  }
  for (const [start, x, z] of [
    [ENTER, -312, 93],
    [EMERGE, -506, 36],
  ]) {
    for (let i = 0; i < 15; i++) {
      const a = rand(0, TAU)
      const v = rand(236, 734),
        vy = rand(379, 1094)
      const s = rand(0.009, 0.037) + start
      for (let j = 0; j < 19; j++) {
        const u = j / 18,
          k = rand(0.9, 1.06)
        const p = V(x + Math.cos(a) * 16, WATER + rand(0.5, 3.9), z + Math.sin(a) * 16)
        const d = V(k * v * Math.cos(a), vy * (0.52 + u * 0.55), k * v * Math.sin(a))
        emit(p, d, s + u * 0.004, 0.13 + 0.63 * rand() ** 3)
      }
    }
  }
  return rows
}
