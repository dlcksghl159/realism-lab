/** Metre-native mesh kit for the depot. Put local animation pivots in their own parts.
 * Spacing on broad surfaces controls the density of indirect-light receivers.
 */
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { readFileSync, writeFileSync } from 'node:fs'

export const dir = new URL('../../.local/route/', import.meta.url)
const print = JSON.parse(readFileSync(new URL('atlas.json', dir)))
const { min, max, abs, ceil, PI } = Math
const axes = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)]
export const H = PI / 2,
  up = [-H, 0, 0]
export const field = (
  fill,
  rough = 0.63,
  metal = 0,
  em = 0,
  map = 'plain',
  repeat = 1,
  du = 0,
  dv = 0,
) => ({
  col: new T.Color(fill).toArray(),
  rough,
  metal,
  em,
  map,
  repeat,
  du,
  dv,
})
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const p = {
  steel: field(0xa8a7a0, 0.29, 0.86),
  iron: field(0x313a3e, 0.45, 0.78),
  edge: field(0x697274, 0.38, 0.73),
  black: field(0x171c20, 0.61, 0.19),
  rubber: field(0x16181a, 0.78),
  slate: field(0x34464a, 0.42, 0.32),
  cream: field(0xe1d8bf, 0.46, 0.13),
  paper: field(0xf7ebcc, 0.79),
  gold: field(0xe9aa32, 0.44, 0.16),
  white: field(0xf6f0d8, 0.41, 0.17),
  surf: field(0x69b6b3, 0.5, 0.16),
  green: field(0x256c66, 0.44, 0.26),
  copper: field(0xbb754d, 0.36, 0.74),
  signal: field(0xfc5320, 0.42, 0.15),
  red: field(0xbd3529, 0.45, 0.31),
  blue: field(0x2f8cb7, 0.44, 0.19),
  cold: field(0xc9edf3, 0.32, 0.04, 5.5),
  glow: field(0xffdb9c, 0.32, 0.04, 6.7),
  lamp: field(0xff510c, 0.32, 0.04, 7.3),
  go: field(0x42ffc3, 0.35, 0.03, 4.8),
  plate: field(0xd6dfe4, 0.48, 0.48, 0, 'diamond', 0.68),
  timber: field(0xfbdea4, 0.71, 0, 0, 'timber', 2.08),
}
export const rng = random(247)
class Stream {
  constructor(Type) {
    this.Type = Type
    this.data = new Type(1024)
    this.n = 0
  }
  reserve(m) {
    if (this.n + m <= this.data.length) return
    const d = new this.Type(max(this.n + m, this.data.length * 2))
    d.set(this.data)
    this.data = d
  }
  dump() {
    return Buffer.from(this.data.buffer, 0, this.n * 4)
  }
}
const stride = 14
const q = new T.Quaternion(),
  unit = new T.Vector3(1, 1, 1)
const v = new T.Vector3(),
  u = new T.Vector3(),
  n = new T.Vector3(),
  b = new T.Vector3()
const id = [0, 0, 0]
const mat = (x, y, z, rot = id) =>
  new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    rot.isQuaternion ? rot : q.setFromEuler(new T.Euler(...rot)),
    unit,
  )
const cache = new Map()
function shape(name, make) {
  if (!cache.has(name)) {
    const g = make()
    if (g.index === null) {
      const idx = [],
        seen = new Map(),
        P = [],
        N = [],
        UV = []
      const { position: a, normal: c, uv: d } = g.attributes
      for (let i = 0; i < a.count; i++) {
        const z = [
          a.getX(i),
          a.getY(i),
          a.getZ(i),
          c.getX(i),
          c.getY(i),
          c.getZ(i),
          d.getX(i),
          d.getY(i),
        ]
        const key = z.map((k) => Math.round(k * 1e6)).join('/')
        if (!seen.has(key)) {
          seen.set(key, P.length / 3)
          P.push(...z.slice(0, 3))
          N.push(...z.slice(3, 6))
          UV.push(...z.slice(6))
        }
        idx.push(seen.get(key))
      }
      g.setIndex(idx)
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2))
    }
    cache.set(name, g)
  }
  return cache.get(name)
}
export function foundry() {
  const groups = new Map()
  const emitters = []
  let part = 'south',
    base = new T.Matrix4(),
    mutable = false
  function zone(name, dy = false) {
    part = name
    mutable = dy
  }
  function at(x, y, z, rot, f) {
    const old = base
    base = old.clone().multiply(mat(x, y, z, rot))
    f()
    base = old
  }
  function stream(tex) {
    const key = part + '/' + tex
    if (!groups.has(key))
      groups.set(key, {
        part,
        tex,
        mutable,
        vert: new Stream(Float32Array),
        idx: new Stream(Uint32Array),
      })
    return groups.get(key)
  }
  function geo(m, g, x, y, z, rot, dims, uvRect) {
    if (!m) throw Error('Unknown finish')
    const { position: a, normal: c, uv: d } = g.attributes
    const tex = uvRect ? 'print' : m.map
    const { vert, idx } = stream(tex),
      start = vert.n / stride
    const xf = base.clone().multiply(mat(x, y, z, rot))
    vert.reserve(a.count * stride)
    const buf = vert.data
    const [r, s, t] = m.col
    for (let i = 0, j = vert.n; i < a.count; i++, j += stride) {
      v.fromBufferAttribute(a, i).applyMatrix4(xf)
      n.fromBufferAttribute(c, i)
      let du = 0,
        dv = 0
      if (uvRect) {
        du = uvRect[0] + d.getX(i) * (uvRect[2] - uvRect[0])
        dv = uvRect[1] + d.getY(i) * (uvRect[3] - uvRect[1])
      } else if (tex !== 'plain') {
        const yFace = abs(n.y) > 0.72,
          xFace = !yFace && abs(n.x) > 0.72
        du = (d.getX(i) * (xFace ? dims[2] : dims[0])) / m.repeat + m.du
        dv = (d.getY(i) * (yFace ? dims[2] : dims[1])) / m.repeat + m.dv
      }
      n.transformDirection(xf)
      buf[j] = v.x
      buf[j + 1] = v.y
      buf[j + 2] = v.z
      buf[j + 3] = n.x
      buf[j + 4] = n.y
      buf[j + 5] = n.z
      buf[j + 6] = du
      buf[j + 7] = dv
      buf[j + 8] = r
      buf[j + 9] = s
      buf[j + 10] = t
      buf[j + 11] = m.rough
      buf[j + 12] = m.metal
      buf[j + 13] = m.em
    }
    vert.n += a.count * stride
    const I = g.index.array
    idx.reserve(I.length)
    for (let i = 0; i < I.length; i++) idx.data[idx.n++] = start + I[i]
  }
  function box(m, x, y, z, w, h, d, r = 0, sub = 0, rot = id) {
    if (!(w > 0 && h > 0 && d > 0)) throw Error('Nonpositive box ' + [w, h, d])
    const dims = [w, h, d]
    const seg = sub > 0 ? dims.map((l) => ceil(l / sub)) : [1, 1, 1]
    const g = shape('b' + [w, h, d, r, sub], () =>
      r ? new RoundedBoxGeometry(w, h, d, sub < 0 ? -sub : 1, r) : new T.BoxGeometry(...dims, ...seg),
    )
    geo(m, g, x, y, z, rot, dims)
  }
  function face(m, x, y, z, w, h, rot = id, sub = 0, name = null) {
    const sw = sub ? ceil(w / sub) : 1,
      sh = sub ? ceil(h / sub) : 1
    const g = shape('f' + [w, h, sw, sh], () => new T.PlaneGeometry(w, h, sw, sh))
    if (name && !print[name]) throw Error('No mark ' + name)
    geo(m, g, x, y, z, rot, [w, h, 0], print[name])
  }
  function mark(name, m, x, y, z, w, h, rot = id) {
    face(m, x, y, z, w, h, rot, max(0.12, min(0.24, w)), name)
  }
  function cylinder(m, x, y, z, r, h, axis = 1, sides = 12, rt = r) {
    const g = shape('c' + [r, h, sides, rt], () => new T.CylinderGeometry(rt, r, h, sides, 1))
    const rot = axis === 1 ? id : axis === 0 ? [0, 0, -H] : axis === 2 ? [H, 0, 0] : axis
    geo(m, g, x, y, z, rot, [2 * PI * r, h, 2 * r])
  }
  function ring(m, x, y, z, r, thickness, axis = 2, sides = 24, steps = 6) {
    const g = shape(
      'r' + [r, thickness, sides, steps],
      () => new T.TorusGeometry(r, thickness, steps, sides),
    )
    geo(m, g, x, y, z, axis === 2 ? id : axis === 0 ? [0, H, 0] : [H, 0, 0], [
      2 * PI * r,
      2 * PI * thickness,
      2 * r,
    ])
  }
  function bar(m, start, end, r, sides = 8, w = 0) {
    v.fromArray(start)
    u.fromArray(end)
    const h = v.distanceTo(u)
    const xf = new T.Quaternion().setFromUnitVectors(axes[1], b.subVectors(u, v).normalize())
    v.lerp(u, 0.5)
    if (w) box(m, v.x, v.y, v.z, w, h, r, 0, 0, xf)
    else cylinder(m, v.x, v.y, v.z, r, h, xf, sides)
  }
  function hose(m, pts, r, segments = 16, sides = 6) {
    const path = new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a)))
    const g = new T.TubeGeometry(path, segments, r, sides, false)
    geo(m, g, 0, 0, 0, id, [path.getLength(), r * 2 * PI, r])
  }
  function emitter(x, y, z, radius, power, color) {
    v.set(x, y, z).applyMatrix4(base)
    emitters.push([v.x, v.y, v.z, radius, power, ...new T.Color(color).toArray()])
  }
  function save() {
    const bytes = [],
      records = []
    let vertices = 0,
      triangles = 0
    for (const g of groups.values()) {
      const { part, tex, mutable, vert, idx } = g
      if (vert.n % stride || idx.n % 3) throw Error('bad block')
      records.push({
        part,
        tex,
        mutable,
        offset: vertices,
        n: vert.n / stride,
        index: triangles,
        m: idx.n / 3,
      })
      vertices += vert.n / stride
      triangles += idx.n / 3
      bytes.push(vert.dump(), idx.dump())
    }
    const meta = { vertices, triangles, stride, records, emitters }
    const buf = Buffer.concat(bytes)
    writeFileSync(new URL('geometry.bin', dir), buf)
    writeFileSync(new URL('geometry.json', dir), JSON.stringify(meta, null, 2))
    console.log({
      vertices,
      triangles,
      parts: groups.size,
      emitters: emitters.length,
      bytes: buf.length,
    })
  }
  return { at, box, face, mark, bar, cylinder, ring, hose, emitter, zone, save }
}
