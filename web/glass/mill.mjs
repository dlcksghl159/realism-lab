/** Small batches with baked object transforms. In Three.js the house runs into -Z. */
import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Matrix3,
  Matrix4,
  Euler,
  Quaternion,
  Color,
  Vector3,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  LatheGeometry,
  CatmullRomCurve3,
  TubeGeometry,
  Vector2,
  Mesh,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export const PI = Math.PI,
  HALF = PI / 2,
  TWO = 2 * PI
export const vec = ([x, y, z]) => new Vector3(x, y, z)
export const PATINA = 0,
  GOLD = 1,
  WOOD = 2,
  SKIN = 3,
  LEAF = 4,
  MARBLE = 5,
  RUBBER = 6,
  LIGHT = 7,
  STEEL = 8,
  CERAMIC = 9,
  WALL = 10,
  SKY = 11,
  MARK = 12
const up = new Vector3(0, 1, 0)
const axis = [0, 0, 0]
const identity = new Vector3(1, 1, 1)
const palette = new Map()
const colors = (c) => {
  if (c?.isColor) return c
  if (!palette.has(c)) palette.set(c, new Color(c))
  return palette.get(c)
}
export const tint = (c, m) => colors(c).clone().multiplyScalar(m)
export const mix = (c, d, f) => colors(c).clone().lerp(colors(d), f)
export function dice(seed = 441) {
  let a = seed | 0
  return (lo = 0, hi = 1) => {
    a = (Math.imul(1664525, a) + 1013904223) | 0
    return lo + ((hi - lo) * (a >>> 0)) / 4294967296
  }
}
const orient = (v) => (v?.isQuaternion ? v : new Quaternion().setFromEuler(new Euler(...(v || axis))))
const cube = new BoxGeometry(1, 1, 1)
const stored = new Map()
function keep(key, make) {
  if (!stored.has(key)) stored.set(key, make())
  return stored.get(key)
}

export class Mill {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.tex = []
    this.kind = []
    this.ids = []
  }
  put(g, center, shade, material = PATINA, rot = axis, scale = identity, occlusion = 1) {
    const start = this.p.length / 3
    const transform = new Matrix4().compose(
      vec(center),
      orient(rot),
      scale.isVector3 ? scale : vec(scale),
    )
    const normal = new Matrix3().getNormalMatrix(transform)
    const { position, normal: ns, uv } = g.attributes
    const p = new Vector3(),
      n = new Vector3()
    const rgb = colors(shade)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(transform)
      n.fromBufferAttribute(ns, i).applyNormalMatrix(normal)
      this.p.push(p.x, p.y, p.z)
      this.n.push(n.x, n.y, n.z)
      this.c.push(rgb.r, rgb.g, rgb.b)
      this.kind.push(material, occlusion)
      this.tex.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0)
    }
    if (g.index) for (const i of g.index.array) this.ids.push(start + i)
    else for (let i = 0; i < position.count; i++) this.ids.push(start + i)
  }
  box(center, size, c, m = PATINA, round = 0, rot = axis, ao = 1) {
    if (round > 0) this.put(new RoundedBoxGeometry(...size, 1, round), center, c, m, rot, identity, ao)
    else this.put(cube, center, c, m, rot, size, ao)
  }
  tube(a, b, r, c, m = PATINA, count = 12, tail = r, ao = 1) {
    const p = vec(a),
      q = vec(b)
    const dir = q.clone().sub(p),
      length = dir.length()
    const turn = new Quaternion().setFromUnitVectors(up, dir.normalize())
    const shape = keep('c' + count + '/' + tail / r, () => new CylinderGeometry(tail / r, 1, 1, count))
    this.put(shape, p.lerp(q, 0.5).toArray(), c, m, turn, [r, length, r], ao)
  }
  curve(points, r, c, m = PATINA, count = 12, sides = 6) {
    this.put(new TubeGeometry(new CatmullRomCurve3(points.map(vec)), count, r, sides), axis, c, m)
  }
  ball(center, r, c, m = PATINA, count = 12, rot = axis, ao = 1) {
    const shape = keep(
      'b' + count,
      () => new SphereGeometry(1, count, Math.max(4, Math.floor(count * 0.6))),
    )
    this.put(shape, center, c, m, rot, typeof r === 'number' ? [r, r, r] : r, ao)
  }
  ring(center, r, thick, c, m = GOLD, rot = axis, steps = 32) {
    const shape = keep('t' + steps + '/' + thick / r, () => new TorusGeometry(1, thick / r, 6, steps))
    this.put(shape, center, c, m, rot, [r, r, r])
  }
  vase(center, path, c, m = PATINA, n = 20, rot = axis) {
    this.put(
      new LatheGeometry(
        path.map(([s, y]) => new Vector2(s, y)),
        n,
      ),
      center,
      c,
      m,
      rot,
    )
  }
  // Small arbitrary surfaces. Colors in linear RGB.
  sheet(position, normal, color, uv, index, material) {
    const start = this.p.length / 3
    for (const [target, data] of [
      [this.p, position],
      [this.n, normal],
      [this.c, color],
      [this.tex, uv],
    ])
      for (const v of data) target.push(v)
    for (const i of index) this.ids.push(start + i)
    for (let i = 0; i < position.length; i += 3) this.kind.push(material, 1)
  }
  geometry() {
    const g = new BufferGeometry()
    for (const [k, v, n] of [
      ['position', this.p, 3],
      ['normal', this.n, 3],
      ['tint', this.c, 3],
      ['uv', this.tex, 2],
      ['kind', this.kind, 2],
    ])
      g.setAttribute(k, new Float32BufferAttribute(v, n))
    g.setIndex(this.ids)
    return g
  }
  mesh(material) {
    return new Mesh(this.geometry(), material)
  }
}
export const reverse = [PI / 2, 0, 0]
export function sunburst(b, x, y, z, r, gold = 0xe9ae55, count = 12) {
  b.tube([x, y, z], [x, y, z + 0.002], r * 0.36, gold, GOLD, 24)
  for (let k = 0; k < count; k++) {
    const a = (k * TWO) / count,
      sa = Math.sin(a),
      ca = Math.cos(a)
    const L = (k % 2 ? 0.15 : 0.26) * r
    b.box(
      [x + ca * r * 0.73, y + sa * r * 0.73, z + 0.0005],
      [2 * L, 0.072 * r, 0.003],
      gold,
      GOLD,
      0,
      [0, 0, a],
    )
  }
}
