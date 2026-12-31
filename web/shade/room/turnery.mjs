/** The set uses the camera's Blender axes in millimetres. +Z is up and +Y is into the room. */
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'

export const tau = Math.PI * 2
const { sin, cos, hypot, abs, min, max } = Math
export const vec = (p) => p.isVector3 ? p.clone() : new Vector3(...p)
export const up = new Vector3(0, 0, 1)
export const polar = (r, a, z, center = [0, 0, 0]) =>
  vec(center).add(new Vector3(r * sin(a), -r * cos(a), z))

export function stream(seed) {
  return (low = 0, high = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return low + (high - low) * seed / 4294967296
  }
}

// A swatch carries its highlight strength, highlight exponent and grain direction.
export function swatch(rgb, shine = 0.09, exponent = 24, grain = 0) {
  const c = parseInt(rgb, 16)
  return [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, shine, exponent, grain]
}

export function axes(direction) {
  const w = vec(direction).normalize()
  const u = abs(w.x) > 0.93 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)
  u.addScaledVector(w, -w.dot(u)).normalize()
  return [u, w.clone().cross(u), w]
}

function frame(turn) {
  return [
    new Vector3(cos(turn), sin(turn), 0),
    new Vector3(-sin(turn), cos(turn), 0),
    up,
  ]
}

function tangent(a, b) {
  const x = b[0] - a[0], y = b[1] - a[1]
  const mag = hypot(x, y) || 1
  return [x / mag, y / mag]
}

/** Bake many little turned parts and threads into one indexed draw. */
export class Workshop {
  points = []
  normals = []
  paint = []
  finish = []
  index = []
  // A part on a sliding hoop inherits the hoop's height in the vertex shader.
  seat = -1

  get length() {
    return this.points.length / 3
  }

  vertex(p, n, mat, seat = this.seat) {
    this.points.push(p.x, p.y, p.z)
    this.normals.push(n.x, n.y, n.z)
    this.paint.push(mat[0], mat[1], mat[2])
    this.finish.push(mat[3], mat[4], mat[5], seat)
  }

  quad(a, b, c, d) {
    this.index.push(a, b, c, a, c, d)
  }

  strip(first, rings, sides, closed) {
    for (let j = 0; j < rings - (closed ? 0 : 1); j++) {
      const a = first + j * sides, b = first + ((j + 1) % rings) * sides
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides
        this.quad(a + i, a + k, b + k, b + i)
      }
    }
  }

  lathe(center, steps, mat, sides = 48, closed = false, axis = up) {
    const [u, v, w] = axes(axis)
    const base = vec(center), first = this.length
    const radial = Array.from({ length: sides }, (_, i) => {
      const a = i * tau / sides
      return u.clone().multiplyScalar(cos(a)).addScaledVector(v, sin(a))
    })
    const count = steps.length, p = new Vector3(), n = new Vector3()
    for (let j = 0; j < count; j++) {
      const [r, h] = steps[j]
      const [ur, uh] = !closed && j === 0 ? [0, 0] : tangent(steps[(j + count - 1) % count], steps[j])
      const [vr, vh] = !closed && j === count - 1 ? [0, 0] : tangent(steps[j], steps[(j + 1) % count])
      const origin = base.clone().addScaledVector(w, h)
      for (const d of radial) {
        p.copy(origin).addScaledVector(d, r)
        n.copy(d).multiplyScalar(uh + vh).addScaledVector(w, -ur - vr).normalize()
        this.vertex(p, n, mat)
      }
    }
    this.strip(first, count, sides, closed)
  }

  turned(center, radius, height, mat, wall = 0, round = 0.42, sides = 56, axis = up) {
    const r = radius, d = wall || 0.99 * r
    const e = min(round, 0.32 * d, height / 3), lo = -height / 2, hi = -lo
    this.lathe(center, [
      [r - e, lo], [r - 0.24 * e, lo + 0.24 * e], [r, lo + e],
      [r, hi - e], [r - 0.24 * e, hi - 0.24 * e], [r - e, hi],
      [r - d + e, hi], [r - d, hi - e], [r - d, lo + e], [r - d + e, lo],
    ], mat, sides, true, axis)
  }

  hoop(center, radius, wire, mat, sides = 112, axis = up, section = 7) {
    const steps = Array.from({ length: section }, (_, j) =>
      [radius + wire * cos(j * tau / section), wire * sin(j * tau / section)])
    this.lathe(center, steps, mat, sides, true, axis)
  }

  drop(center, radii, mat, sides = 12, vertical = up, basis) {
    const [x, y, z] = typeof radii === 'number' ? [radii, radii, radii] : radii
    const [u, v, w] = basis || axes(vertical)
    const first = this.length, base = vec(center), loops = max(4, Math.ceil(sides / 2))
    const p = new Vector3(), n = new Vector3()
    for (let j = 0; j <= loops; j++) {
      const b = Math.PI * (j / loops - 0.5)
      for (let i = 0; i < sides; i++) {
        const a = i * tau / sides
        const s = cos(b) * cos(a), t = cos(b) * sin(a), r = sin(b)
        p.copy(base).addScaledVector(u, s * x).addScaledVector(v, t * y).addScaledVector(w, r * z)
        n.copy(u).multiplyScalar(s / x).addScaledVector(v, t / y).addScaledVector(w, r / z).normalize()
        this.vertex(p, n, mat)
      }
    }
    this.strip(first, loops + 1, sides, false)
  }

  block(center, size, mat, bevel = 0, turn = 0) {
    const basis = frame(turn), base = vec(center)
    const half = size.map((d) => d / 2), e = min(bevel, ...half.map((n) => n * 0.97))
    // Project the face edges onto the rounded corners of an inset box.
    const cuts = half.map((v) => e ? [-v, -v + e, v - e, v] : [-v, v])
    const count = cuts[0].length
    for (let axis = 0; axis < 3; axis++) {
      for (const sign of [1, -1]) {
        const a = (axis + 1) % 3, b = (axis + 2) % 3
        const first = this.length
        for (const j of cuts[b]) {
          for (const i of cuts[a]) {
            const p = base.clone(), n = new Vector3()
            const corner = []
            corner[axis] = half[axis] * sign
            corner[a] = i * sign
            corner[b] = j
            for (let k = 0; k < 3; k++) {
              const c = min(half[k] - e, max(-half[k] + e, corner[k]))
              p.addScaledVector(basis[k], c)
              n.addScaledVector(basis[k], corner[k] - c)
            }
            if (e) p.addScaledVector(n.normalize(), e)
            else n.copy(basis[axis]).multiplyScalar(sign)
            this.vertex(p, n, mat)
          }
        }
        for (let y = 0; y < count - 1; y++) {
          for (let x = 0; x < count - 1; x++) {
            const f = first + y * count + x
            this.quad(f, f + 1, f + count + 1, f + count)
          }
        }
      }
    }
  }

  tube(line, radius, mat, sides = 6, initialSeat) {
    const first = this.length
    const centers = line.map((p) => vec(p))
    let u
    for (let j = 0; j < line.length; j++) {
      const w = centers[min(j + 1, line.length - 1)].clone().sub(centers[max(0, j - 1)]).normalize()
      if (!u) u = axes(w)[0]
      else u.addScaledVector(w, -u.dot(w)).normalize()
      const v = w.clone().cross(u)
      const r = radius * (line[j][3] ?? 1)
      for (let i = 0; i < sides; i++) {
        const a = i * tau / sides
        const n = u.clone().multiplyScalar(cos(a)).addScaledVector(v, sin(a))
        this.vertex(centers[j].clone().addScaledVector(n, r), n, mat,
          initialSeat === undefined ? this.seat : initialSeat + j)
      }
    }
    this.strip(first, centers.length, sides, false)
  }

  rod(a, b, radius, mat, sides = 12) {
    const axis = vec(b).sub(vec(a))
    const h = axis.length() / 2
    this.lathe(vec(a).lerp(vec(b), 0.5), [
      [0, -h], [radius, -h], [radius, -h + 0.09], [radius, h - 0.09], [radius, h], [0, h],
    ], mat, sides, false, axis)
  }

  geometry() {
    const geometry = new BufferGeometry()
    for (const [key, data, count] of [
      ['position', this.points, 3], ['normal', this.normals, 3], ['pigment', this.paint, 3],
      ['finish', this.finish, 4],
    ]) geometry.setAttribute(key, new Float32BufferAttribute(data, count))
    geometry.setIndex(this.index)
    return geometry
  }
}
