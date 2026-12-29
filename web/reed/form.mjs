// All distances in this model are millimetres. +Y up, bill facing -X.
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const TAU = Math.PI * 2,
  rad = Math.PI / 180
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function rng(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return mix(a, b, seed / 4294967296)
  }
}
export const rgb = (n) => V((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
export const tone = (n, k = 1) => (typeof n === 'number' ? rgb(n) : n.clone()).multiplyScalar(k)
export const blend = (a, b, t) => tone(a).lerp(tone(b), clamp(t))

// Piecewise cubic interpolation of a profile with nonuniform knots.
export function sample(rows, h) {
  if (h <= rows[0][0]) return rows[0].slice(1)
  if (h >= rows.at(-1)[0]) return rows.at(-1).slice(1)
  let j = 1
  while (h > rows[j][0]) j++
  const a = rows[Math.max(0, j - 2)],
    b = rows[j - 1],
    c = rows[j],
    d = rows[Math.min(rows.length - 1, j + 1)]
  const l = c[0] - b[0],
    t = (h - b[0]) / l,
    values = []
  for (let i = 1; i < b.length; i++) {
    const m = (l * (c[i] - a[i])) / (c[0] - a[0]),
      n = (l * (d[i] - b[i])) / (d[0] - b[0])
    const v =
      (1 - t) * b[i] + t * c[i] + t * (1 - t) * ((1 - t) * m - t * n + (2 * t - 1) * (c[i] - b[i]))
    values.push(v)
  }
  return values
}

export function loft(rows) {
  // The angle runs from breast to back on +Z.
  const ring = (a, h, over = 0) => {
    const [front, back, w] = sample(rows, h)
    const span = (back - front) * 0.5
    const delta = Math.min(0.2, 0.03 * (rows.at(-1)[0] - rows[0][0]))
    const [f0, b0, w0] = sample(rows, h - delta),
      [f1, b1, w1] = sample(rows, h + delta)
    const s = Math.sin(a),
      c = Math.cos(a)
    const x = front + span * (1 - c),
      z = w * s
    const dx = mix(f1 - f0, b1 - b0, (1 - c) * 0.5),
      dz = (w1 - w0) * s
    const nx = -w * c,
      nz = span * s
    const ny = -(nx * dx + nz * dz) / (2 * delta)
    const n = V(nx, ny, nz).normalize()
    return { p: V(x, h, z).addScaledVector(n, over), n }
  }
  ring.bottom = rows[0][0]
  ring.top = rows.at(-1)[0]
  return ring
}

// Vertices carry nominal palette values plus local shadings and material hints.
// Type, per-piece seed, structural color weight, ambient factor.
export class Fabric {
  constructor() {
    this.pos = []
    this.norm = []
    this.col = []
    this.uv = []
    this.ink = []
    this.idx = []
  }
  put(p, n, tone, u, v, kind, id, blue = 0, ao = 1) {
    this.pos.push(p.x, p.y, p.z)
    this.norm.push(n.x, n.y, n.z)
    if (typeof tone === 'number') tone = rgb(tone)
    this.col.push(tone.x, tone.y, tone.z)
    this.uv.push(u, v)
    this.ink.push(kind, id, blue, ao)
  }
  grid(w, h, write, flip = false) {
    const a = this.pos.length / 3
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) write(i / w, j / h, i, j)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const p = a + y * (w + 1) + x,
          q = p + w + 1
        if (flip) this.idx.push(p, q, p + 1, q, q + 1, p + 1)
        else this.idx.push(p, p + 1, q, q, p + 1, q + 1)
      }
  }
  surface(w, h, fn, props, flip = false) {
    this.grid(
      w,
      h,
      (u, v) => {
        const p = fn(u, v)
        const a = fn(clamp(u + 0.00025), v).sub(fn(clamp(u - 0.00025), v))
        const b = fn(u, clamp(v + 0.00025)).sub(fn(u, clamp(v - 0.00025)))
        const n = a
          .cross(b)
          .normalize()
          .multiplyScalar(flip ? -1 : 1)
        this.put(p, n, ...props(u, v, p, n))
      },
      flip,
    )
  }
  sphere(center, radii, col, kind = 0, id = 0, w = 24, h = 14, blue = 0, ao = 1) {
    this.grid(
      w,
      h,
      (u, v) => {
        const a = TAU * u,
          b = (v - 0.5) * (Math.PI - 0.0002)
        const p = V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b))
        const n = p.clone().divide(radii).normalize()
        p.multiply(radii).add(center)
        this.put(p, n, typeof col === 'function' ? col(u, v, p, n) : col, u, v, kind, id, blue, ao)
      },
      true,
    )
  }
  tube(rows, color, width = 9, segments = 14, kind = 0, id = 0) {
    // Rows carry x, y, z and radius in root-to-tip order.
    const points = rows.map((r, i) => [i, ...r]),
      m = rows.length - 1
    let ref
    this.grid(width, segments, (u, t, i) => {
      const h = t * m,
        [x, y, z, r] = sample(points, h)
      if (i === 0) {
        const p = V(...sample(points, h + 0.001)),
          q = V(...sample(points, h - 0.001))
        const along = p.sub(q).normalize()
        const up = ref?.x || (Math.abs(along.z) < 0.7 ? V(0, 0, 1) : V(0, 1, 0))
        const by = along.clone().cross(up).normalize(),
          bx = by.clone().cross(along)
        ref = { x: bx, y: by }
      }
      const n = ref.x
        .clone()
        .multiplyScalar(Math.cos(u * TAU))
        .addScaledVector(ref.y, Math.sin(u * TAU))
      const p = V(x, y, z).addScaledVector(n, r)
      this.put(p, n, typeof color === 'function' ? color(u, t, p, n) : color, u, t, kind, id)
    })
  }
  finish() {
    const g = new BufferGeometry()
    for (const [name, b, size] of [
      ['position', this.pos, 3],
      ['normal', this.norm, 3],
      ['color', this.col, 3],
      ['uv', this.uv, 2],
      ['ink', this.ink, 4],
    ]) {
      g.setAttribute(name, new Float32BufferAttribute(b, size))
    }
    g.setIndex(this.idx)
    return g
  }
}
