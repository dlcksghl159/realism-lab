/** Rings, soft creases and rolled lacquer edges. Only the meridian changes during a lift. */
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { bands } from '../profile.mjs'
import { Workshop, swatch, tau, axes, vec, up, polar, stream } from './turnery.mjs'

const { cos, sin, sqrt, PI } = Math
const lacquer = swatch('311514', 0.56, 130, 1)
const black = swatch('281e1f', 0.52, 120, 4)
const brass = swatch('ce8437', 0.98, 150, 4)
const red = swatch('8e1d12', 0.36, 93)
const cane = swatch('af6d31', 0.065, 17, 1)
const linen = swatch('d7ae79', 0.1, 15)
const rope = swatch('492323', 0.08, 42, 5)
const silk = ['a92716', '701815', '971e12', 'b8351a', '7c130f', 'ea622c']
  .map((color) => swatch(color, 0.1, 36, 5))

/**
 * Five rows per half band. Precompute the film's small deviations once. Their two
 * central differences let the shader rebuild smooth normals for any profile.
 */
export function paper() {
  const sides = 352, splits = 5, rows = bands * 2 * splits
  const xyz = [], uv = [], drape = [], slope = [], index = []
  const warp = []
  for (let j = 0; j <= rows; j++) {
    const v = j / rows
    const flex = sin(PI * j / (2 * splits)) ** 2
    const strip = []
    for (let i = 0; i < sides; i++) {
      const a = (i / sides - 0.5) * tau
      const roll = sin(13 * a + 12 * v) + 0.6 * sin(7 * a - 9 * v)
      const rib = sin(39 * a + 8 * v) * cos(91 * v + 13 * a)
      const wave = 0.33 * roll + 0.17 * rib + 0.095 * sin(97 * a + 104 * v)
      strip.push([flex * wave + 0.11 * sin(15 * a + 3 * v), flex * 0.19 * roll])
    }
    warp.push(strip)
  }
  for (let j = 0; j <= rows; j++) {
    const r = warp[j], prev = warp[j - 1] || r, next = warp[j + 1] || r
    const scale = j === 0 || j === rows ? splits : splits / 2
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides - 0.5) * tau, k = i % sides
      const l = r[(k + sides - 1) % sides], h = r[(k + 1) % sides]
      xyz.push(sin(a), -cos(a), j / splits)
      uv.push(i / sides, 1 - j / rows)
      drape.push(...r[k], (h[0] - l[0]) * sides / (2 * tau), (h[1] - l[1]) * sides / (2 * tau))
      slope.push((next[k][0] - prev[k][0]) * scale, (next[k][1] - prev[k][1]) * scale)
      if (j < rows && i < sides) {
        const p = j * (sides + 1) + i, q = p + sides + 1
        index.push(p, q, q + 1, p, q + 1, p + 1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setAttribute('drape', new Float32BufferAttribute(drape, 4))
  geometry.setAttribute('slope', new Float32BufferAttribute(slope, 2))
  geometry.setIndex(index)
  return geometry
}

function tie(work, a, b, radius, width, mat, turns, count = 3) {
  const line = vec(b).sub(vec(a))
  const [u, v] = axes(line)
  const n = Math.max(24, Math.ceil(turns * 9))
  for (let k = 0; k < count; k++) {
    const strand = []
    for (let i = 0; i <= n; i++) {
      const t = i / n, angle = tau * (t * turns + k / count)
      strand.push(vec(a).addScaledVector(line, t)
        .addScaledVector(u, cos(angle) * radius).addScaledVector(v, sin(angle) * radius))
    }
    work.tube(strand, width, mat, 4)
  }
}

function braid(work, a, b, radius, mat) {
  tie(work, a, b, 0.5 * radius, 0.5 * radius, mat, vec(b).distanceTo(vec(a)) / 11)
}

function collar(w, r, upper) {
  const h = upper ? 13 : 10.6, sign = upper ? 1 : -1
  const center = (offset) => [0, 0, offset * sign]
  w.seat = upper ? 0 : bands * 2
  w.turned(center(h / 2 - 3), r + 2.3, h, lacquer, 7, 1.1, 136)
  for (const [offset, width, mat] of [
    [-2, 0.43, brass], [-0.4, 0.41, red], [h - 5.2, 0.48, brass], [h - 3, 1.02, black],
  ]) w.hoop(center(offset), r + 2.19, width, mat, 128, up, 6)
  w.turned(center(h - 2.5), r + 1.7, 2.65, black, 14, 0.82, 104)
  w.turned(center(h - 0.4), r - 4.8, 2.6, lacquer, 6.4, 0.64, 104)
  w.hoop(center(h + 0.62), r - 10.9, 0.54, brass, 104)
  w.hoop(center(-2.1), r - 5.9, 0.81, swatch('573428'), 104)

  for (let i = 0; i < 24; i++) {
    const a = (i + 0.45) * tau / 24
    const z = sign * (h / 2 - 3)
    const tangent = vec([cos(a), sin(a), 0]), back = vec([-sin(a), cos(a), 0])
    w.drop(polar(r + 2.31, a, z), [1.18, 0.55, 1.18], brass, 12, up, [tangent, back, up])
    if (i % 6 === 0) {
      w.block(polar(r + 2.42, a, z), [9.5, 1, h - 2.5], black, 0.48, a)
      w.drop(polar(r + 3, a, z), 1.58, brass, 16)
      for (const side of [-3.12, 3.12]) {
        w.block(polar(r + 3.03, a, z + side), [7.6, 0.24, 0.68], brass, 0.1, a)
      }
    }
  }

  if (upper) {
    for (const a of [-0.78, 0.96, PI]) {
      const eye = polar(r - 8, a, h + 5.3)
      w.hoop(eye, 4, 0.98, brass, 32, [sin(a), -cos(a), 0], 10)
      braid(w, eye.addScaledVector(up, 3), [0, 0, 114], 1.62, rope)
    }
    w.turned(center(114), 5.6, 12, black)
    w.hoop(center(118), 5.59, 0.57, brass, 36)
    braid(w, center(116), center(340), 3.24, rope)
  } else {
    for (let i = 0; i < 6; i++) {
      w.rod(center(h - 2), polar(r - 9, tau * i / 6, 2 - h), 0.92, black, 8)
    }
    for (const radius of [17, 37, 72]) w.hoop(center(h - 2), radius, 0.91, black, 80)
    w.turned(center(h - 1.6), 12, 5, black)
    w.turned(center(h + 1.5), 5.6, 4, brass)
  }
}

function fringe(w) {
  const rnd = stream(103), start = -14
  braid(w, [0, 0, start], [0, 0, start - 13], 1.65, silk[2])
  w.drop([0, 0, start - 12], 4.18, red, 18)
  w.turned([0, 0, start - 18.3], 3.9, 5.7, brass, 0, 0.42, 32)
  tie(w, [0, 0, start - 25.8], [0, 0, start - 20.2], 3.3, 0.47, silk[1], 6.5, 1)
  w.hoop([0, 0, start - 21], 3.5, 0.49, brass, 28)
  for (const thread of silk) {
    for (let j = 0; j < 28; j++) {
      const a = rnd(0, tau), depth = sqrt(rnd()), length = rnd(32, 39), shift = rnd(-1, 1)
      const line = []
      for (let i = 0; i <= 9; i++) {
        const t = i / 9, r = depth * (2.4 + 3.9 * t + 0.6 * sin(15 * t + a))
        const point = polar(r, a + 0.25 * t, start - 23 - length * t)
        line.push([
          point.x - 2.8 * t * t + shift * sin(5 * t), point.y + 0.59 * cos(11 * t + a),
          point.z, 1.1 - 0.52 * t,
        ])
      }
      w.tube(line, 0.21, thread, 4)
    }
  }
}

export function housing({ r0, r1 }) {
  const w = new Workshop()
  collar(w, r0, true)
  collar(w, r1, false)
  fringe(w)
  for (let j = 0; j <= bands; j++) {
    w.seat = j * 2
    const r = r0 + (r1 - r0) * j / bands
    w.hoop([0, 0, 0], r - 0.69, 0.89, cane, 96, up, 5)
    w.hoop([0, 0, 0], r - 0.21, 0.49, linen, 112, up, 5)
    if (j === 0 || j === bands) continue
    for (const a of [1.35, -1.65, 2.74]) {
      for (const sign of [-1, 1]) {
        const line = []
        for (let k = 0; k <= 8; k++) {
          const radius = r - 0.35 + 0.94 * sin(PI * k / 8)
          line.push(polar(radius, a + sign * (k - 4) * 0.0041, -1.1 + k * 0.275))
        }
        w.tube(line, 0.29, linen, 5)
      }
    }
  }
  // Long stitches span both halves. Seats 30..58 follow radius as well as height.
  for (const a of [1.35, -1.65, 2.74]) {
    const line = Array.from({ length: bands * 2 + 1 }, (_, i) => polar(99.13, a, -i))
    w.tube(line, 0.48, linen, 6, 30)
  }
  return w.geometry()
}
