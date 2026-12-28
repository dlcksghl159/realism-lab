import * as T from 'three'

// Coordinates are in metres. The weapon points along -Z in the local frame.
const tau = Math.PI * 2
const axis = [-Math.PI / 2, 0, 0]
const p = [0, 0, 0]
const metal = ['9eb5bd', 0.29, 1, 0]
const steel = ['b8c9cf', 0.16, 1, 0]
const shadow = ['293a42', 0.34, 0.87, 0]
const brass = ['df9950', 0.29, 0.96, 0]
const gilt = ['ffd482', 0.185, 1, 0]
const blue = ['0b4647', 0.24, 0.2, 0.98]
const rubber = ['362723', 0.75, 0.03, 0, 1]
const ink = ['24353b', 0.7, 0.07, 0, 1]
const mint = ['44f7cf', 0.3, 0.1, 0, 2]
const coral = ['ff4819', 0.3, 0.15, 0.72, 3]
const chalk = ['fff1ca', 0.21, 0.2, 0.65, 2]
const graphite = ['060f1a', 0.24, 0.61, 0.14]

class MeshBuilder {
  constructor() {
    this.list = []
  }
  use(g, mat, pos = p, rot = p, s = 1) {
    const transform = new T.Matrix4().compose(
      new T.Vector3(...pos),
      new T.Quaternion().setFromEuler(new T.Euler(...rot)),
      typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s),
    )
    g.applyMatrix4(transform)
    this.list.push([g, mat])
  }
  cylinder(mat, pos, r, h, tilt = p, hi = r, steps = 56) {
    this.use(new T.CylinderGeometry(hi, r, h, steps), mat, pos, tilt)
  }
  ring(mat, pos, r, t, tilt = axis, steps = 88) {
    this.use(new T.TorusGeometry(r, t, 8, steps), mat, pos, tilt)
  }
  ball(mat, pos, r, k = 24) {
    this.use(new T.SphereGeometry(1, k, k / 2), mat, pos, p, r)
  }
  block(mat, pos, dims, rot = p) {
    this.use(new T.BoxGeometry(1, 1, 1), mat, pos, rot, dims)
  }
  wire(mat, points, t, steps) {
    const line = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
    this.use(new T.TubeGeometry(line, steps || points.length * 2, t, 8, false), mat)
  }
  screw(x, y, z, r, i) {
    this.cylinder(graphite, [x, y - 0.22 * r, z], r * 1.25, 0.32 * r, p, r * 1.36, 20)
    this.cylinder(metal, [x, y, z], r, 0.32 * r, p, r, 12)
    this.block(shadow, [x, y + 0.16 * r, z], [1.7 * r, 0.085 * r, 0.36 * r], [0, 2.57 * i, 0])
  }
  bake() {
    let points = 0,
      n = 0
    for (const [g] of this.list) {
      points += g.attributes.position.count
      n += g.index?.count || g.attributes.position.count
    }
    const xyz = new Float32Array(points * 3),
      normal = new Float32Array(points * 3)
    const shade = new Float32Array(points * 3),
      layer = new Float32Array(points * 4),
      indices = new Uint32Array(n)
    let v = 0,
      k = 0
    for (const [g, m] of this.list) {
      xyz.set(g.attributes.position.array, v * 3)
      normal.set(g.attributes.normal.array, v * 3)
      const tint = new T.Color('#' + m[0]).toArray()
      const props = [m[1], m[2], m[3], m[4] || 0]
      if (g.index) for (const i of g.index.array) indices[k++] = v + i
      else for (let i = 0; i < g.attributes.position.count; i++) indices[k++] = v + i
      for (let i = 0; i < g.attributes.position.count; i++, v++) {
        shade.set(tint, v * 3)
        layer.set(props, v * 4)
      }
      g.dispose()
    }
    const g = new T.BufferGeometry()
    for (const [name, data, size] of [
      ['position', xyz, 3],
      ['normal', normal, 3],
      ['shade', shade, 3],
      ['layer', layer, 4],
    ])
      g.setAttribute(name, new T.BufferAttribute(data, size))
    g.setIndex(new T.BufferAttribute(indices, 1))
    return g
  }
}

// The instrument is separate from the damaging shape, which starts at 190 mm.
export function spindle() {
  const g = new MeshBuilder()
  g.cylinder(shadow, [0, -0.294, 0], 0.158, 0.026, p, 0.153)
  g.ring(brass, [0, -0.28, 0], 0.146, 0.003)
  g.cylinder(blue, [0, -0.271, 0], 0.134, 0.03, p, 0.113)
  g.cylinder(brass, [0, -0.242, 0], 0.107, 0.028, p, 0.109)
  g.ring(gilt, [0, -0.248, 0], 0.107, 0.002)
  g.cylinder(ink, [0, -0.196, 0], 0.102, 0.07, p, 0.09)
  g.cylinder(metal, [0, -0.133, 0], 0.088, 0.073)
  for (let i = 0; i < 4; i++) g.ring(i === 1 ? mint : shadow, [0, -0.155 + i * 0.008, 0], 0.087, 0.003)
  g.cylinder(shadow, [0, -0.086, 0], 0.107, 0.031, p, 0.114)
  g.cylinder(brass, [0, -0.06, 0], 0.105, 0.023, p, 0.1)
  g.ring(gilt, [0, -0.051, 0], 0.102, 0.0032)
  for (let i = 0; i < 12; i++) {
    let a = (i * tau) / 12
    g.screw(0.141 * Math.sin(a), -0.277, 0.141 * Math.cos(a), 0.006, i)
  }
  return g.bake()
}

export function striker() {
  const g = new MeshBuilder()
  // Central ratchet, notches and ceramic pointer.
  g.cylinder(metal, [0, -0.034, 0], 0.086, 0.031, p, 0.092)
  g.cylinder(graphite, [0, 0, 0], 0.079, 0.059, p, 0.076)
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28
    g.block(brass, [0.075 * Math.sin(a), 0.021, 0.075 * Math.cos(a)], [0.01, 0.014, 0.009], [0, a, 0])
  }
  g.cylinder(brass, [0, 0.03, 0], 0.075, 0.008, p, 0.071)
  g.cylinder(blue, [0, 0.037, 0], 0.068, 0.008, p, 0.065)
  g.ring(gilt, [0, 0.041, 0], 0.065, 0.0022)
  g.ring(shadow, [0, 0.041, 0], 0.052, 0.0021)
  g.ring(mint, [0, 0.042, 0], 0.049, 0.0014)
  g.cylinder(shadow, [0, 0.043, 0], 0.03, 0.007, p, 0.027)
  g.cylinder(gilt, [0, 0.049, 0], 0.023, 0.01, p, 0.022, 8)
  g.screw(0, 0.056, 0, 0.012, 1)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    g.screw(0.037 * Math.sin(a), 0.043, 0.037 * Math.cos(a), 0.0037, i)
  }

  // Counterweight and striped hide wrap.
  g.cylinder(rubber, [0, 0, 0.137], 0.024, 0.171, axis, 0.021, 32)
  const coil = Array.from({ length: 165 }, (_, i) => {
    const t = i / 164,
      r = 0.025 - 0.003 * t
    return [r * Math.cos(tau * 10 * t), r * Math.sin(tau * 10 * t), 0.216 - 0.14 * t]
  })
  g.wire(ink, coil, 0.0045, 245)
  g.wire(
    brass,
    coil.map(([x, y, z]) => [x, y, z + 0.005]),
    0.0011,
    245,
  )
  for (const z of [0.066, 0.216]) {
    g.cylinder(brass, [0, 0, z], 0.032, 0.016, axis, 0.029)
    g.ring(gilt, [0, 0, z], 0.032, 0.002, p)
  }
  g.cylinder(shadow, [0, 0, 0.246], 0.034, 0.041, axis, 0.028, 10)
  g.ball(brass, [0, 0, 0.268], [0.033, 0.033, 0.015])
  g.ring(gilt, [0, 0, 0.242], 0.033, 0.002, p)
  g.ring(mint, [0, 0, 0.25], 0.033, 0.002, p)

  // Twin hand guard, riveted collar and a spine with two ground edges.
  g.cylinder(brass, [0, 0, -0.111], 0.03, 0.11, axis, 0.033)
  g.cylinder(shadow, [0, 0, -0.108], 0.035, 0.05, axis, 0.036, 12)
  for (let i = 0; i < 5; i++)
    g.ring(i === 2 ? mint : steel, [0, 0, -0.09 - i * 0.009], 0.034, 0.002, p, 44)
  for (const side of [-1, 1]) {
    const shape = [
      [0.018, 0, -0.15],
      [0.058, 0, -0.15],
      [0.089, 0.003, -0.141],
      [0.116, 0, -0.124],
      [0.129, 0.002, -0.105],
      [0.116, 0.005, -0.09],
      [0.084, 0, -0.094],
      [0.027, 0, -0.125],
    ]
    const curve = shape.map(([x, y, z]) => [side * x, y, z])
    g.wire(brass, curve, 0.0105, 48)
    g.wire(
      gilt,
      curve.map(([x, y, z]) => [x, y + 0.009, z]),
      0.002,
      48,
    )
    g.ball(metal, [side * 0.113, 0.006, -0.108], [0.012, 0.013, 0.014])
    g.screw(side * 0.113, 0.017, -0.108, 0.004, side)
  }
  g.cylinder(brass, [0, 0, -0.158], 0.036, 0.024, axis, 0.027, 12)
  g.cylinder(metal, [0, 0, -0.177], 0.024, 0.02, axis, 0.022, 12)
  g.ring(gilt, [0, 0, -0.18], 0.024, 0.0025, p)
  g.cylinder(steel, [0, 0, -0.637], 0.016, 0.923, axis, 0.016, 12)
  g.ball(steel, [0, 0, -1.09], 0.016)
  g.block(shadow, [0, 0.014, -0.64], [0.018, 0.004, 0.879])
  g.block(blue, [0, 0.016, -0.64], [0.014, 0.0018, 0.87])
  g.block(brass, [0, 0.017, -0.64], [0.002, 0.0011, 0.871])
  for (let i = 0; i < 7; i++) {
    const z = -0.19 - 0.15 * i
    g.ring(i === 6 ? mint : gilt, [0, 0, z], 0.0164, 0.0019, p, 36)
    for (const sign of [-1, 1]) g.ring(shadow, [0, 0, z + 0.004 * sign], 0.016, 0.001, p, 36)
    g.ball(brass, [0, 0.014, z], [0.009, 0.0045, 0.009])
  }
  for (let i = 1; i < 6; i++) {
    const z = -0.19 - 0.15 * i
    for (let k = 0; k < 2; k++) g.block(mint, [0, 0.0176, z + 0.063 + 0.012 * k], [0.005, 0.001, 0.009])
  }
  return g.bake()
}

export function post(r) {
  const g = new MeshBuilder()
  g.cylinder(blue, p, r, 0.36)
  for (let j = 0; j < 8; j++) {
    const y = -0.13 + 0.04 * j
    g.ring(j % 2 ? brass : metal, [0, y, 0], r - 0.001, 0.0016, axis, 40)
  }
  for (const sign of [-1, 1]) {
    const y = 0.18 * sign
    g.ball(coral, [0, y, 0], r)
    g.cylinder(coral, [0, 0.147 * sign, 0], r, 0.065)
    g.ring(gilt, [0, 0.137 * sign, 0], r, 0.002)
    g.ring(shadow, [0, 0.11 * sign, 0], r, 0.0016)
    g.ring(chalk, [0, 0.168 * sign, 0], r, 0.0016)
    g.ring(chalk, [0, y + 0.776 * r * sign, 0], r * 0.628, 0.0019)
  }
  g.cylinder(shadow, [0, 0.18 + 0.965 * r, 0], r * 0.334, r * 0.116)
  g.cylinder(chalk, [0, 0.18 + 1.025 * r, 0], r * 0.22, r * 0.02)
  return g.bake()
}

export function ground() {
  const g = new MeshBuilder()
  g.use(new T.PlaneGeometry(6, 6), ['112929', 0.68, 0.14, 0.0, 4], [0, -0.308, 0], axis)
  return g.bake()
}

export function pin() {
  const g = new MeshBuilder()
  g.cylinder(metal, [0, 0.5, 0], 0.008, 1, p, 0.008)
  return g.bake()
}
export function base() {
  const g = new MeshBuilder()
  g.cylinder(graphite, [0, 0.009, 0], 0.059, 0.018, p, 0.051)
  g.ring(gilt, [0, 0.006, 0], 0.056, 0.002)
  g.cylinder(brass, [0, 0.02, 0], 0.033, 0.007, p, 0.029)
  g.ring(coral, [0, 0.022, 0], 0.036, 0.0018)
  g.cylinder(shadow, [0, 0.028, 0], 0.019, 0.015, p, 0.015)
  return g.bake()
}
