import { seed, tint } from './paper.mjs'
const brass = 'e7984f',
  steel = '4b465c',
  stone = '51405c',
  ink = '29253f',
  beam = '813d46'
const sun = 'ffd489'
const sub = (a, b) => a.map((x, i) => x - b[i])
const add = (a, b) => a.map((x, i) => x + b[i])
const scale = (a, k) => a.map((x) => x * k)
const unit = (a) => scale(a, 1 / (Math.hypot(...a) || 1))
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]

function wire({ quad }, a, b, r, c) {
  const axis = unit(sub(b, a))
  const side = scale(unit(cross(axis, Math.abs(axis[1]) < 0.97 ? [0, 1, 0] : [1, 0, 0])), r)
  const up = cross(axis, side)
  quad(add(a, up), add(b, up), sub(b, up), sub(a, up), c)
  quad(add(a, side), add(b, side), sub(b, side), sub(a, side), c)
}

function track(m) {
  const { brick, quad } = m
  // The car is looking over a viaduct. Joints, ties and parapets share the bend.
  const at = (x, y, t) => {
    const k = Math.max(0, t - 13) / 22
    return [-22 * (1 - Math.cos(k)) + x * Math.cos(k), y, Math.min(13, t) + (22 + x) * Math.sin(k)]
  }
  for (let j = -8; j < 41; j++) {
    const run = (x0, y0, x1, y1, c) =>
      quad(at(x0, y0, j), at(x0, y0, j + 1), at(x1, y1, j + 1), at(x1, y1, j), c)
    run(-2.43, -0.34, 2.43, -0.34, j % 8 === 0 ? '6a4c5d' : stone)
    for (const sign of [-1, 1]) {
      run(sign * 2.43, -1.68, sign * 2.43, -0.34, ink)
      run(sign * 2.54, -0.23, sign * 2.54, -0.42, beam)
      run(sign * 2.54, -0.23, sign * 1.24, -0.23, 'ba7a5f')
      run(sign * 1.24, -0.23, sign * 1.24, -0.35, '57404b')
      run(sign * 0.78, -0.13, sign * 0.78, 0.02, ink)
      run(sign * 0.72, 0.02, sign * 0.86, 0.02, 'deb693')
      for (const level of [0.3, 0.72]) {
        wire(m, at(sign * 2.4, level, j), at(sign * 2.4, level, j + 1), 0.041, beam)
      }
      const [x, , z] = at(sign * 2.39, 0, j)
      brick(x, -0.22, z, 0.1, 1.1, 0.1, ink, brass)
      if (j % 3 === 0) brick(x, 0.85, z, 0.15, 0.09, 0.16, brass)
    }
    for (let t = j; t < j + 1; t += 0.5) {
      quad(
        at(-1.17, -0.17, t),
        at(1.17, -0.17, t),
        at(1.17, -0.17, t + 0.21),
        at(-1.17, -0.17, t + 0.21),
        j % 2 ? ink : '452f45',
      )
    }
    if ((j + 8) % 7 === 0) {
      const [x, , z] = at(0, 0, j)
      brick(x, -16, z, 2.4, 15.1, 2.3, '3e364e')
      brick(x, -2.46, z, 4.61, 0.91, 2.51, '734452')
    }
  }
}

function lantern(m, x, y, z, s) {
  const { tube } = m
  const at = (h, H, r, R, col) => tube(x, y + s * h, z, r * s, R * s, (H - h) * s, col, 8)
  at(-0.44, -0.37, 0.17, 0.17, ink)
  at(-0.37, -0.18, 0.17, 0.31, 'f17040')
  at(-0.18, 0.18, 0.31, 0.31, 'ffc067')
  at(0.18, 0.37, 0.31, 0.17, 'ec5b35')
  for (const h of [-0.14, 0, 0.14]) at(h, h + 0.018, 0.32, 0.32, 'e46a30')
  at(0.37, 0.46, 0.17, 0.17, ink)
  at(-0.7, -0.4, 0.055, 0.022, 'd94544')
}

function pennants(m, a, b, n, s) {
  const { quad, tri } = m
  const span = sub(b, a)
  const p = (t) => add(add(a, scale(span, t)), [0, -4 * t * (1 - t) * s, 0])
  for (let i = 0; i < n; i++) {
    const at = p(i / n),
      next = p((i + 1) / n)
    wire(m, at, next, 0.024, ink)
    if (i % 4 === 2) {
      const mid = p((i + 0.5) / n)
      wire(m, mid, add(mid, [0, -0.46, 0]), 0.021, ink)
      lantern(m, mid[0], mid[1] - 0.72, mid[2], 0.82)
    } else {
      const l = p((i + 0.1) / n),
        r = p((i + 0.9) / n),
        k = add(p((i + 0.38) / n), [0.12, -0.62, 0.06])
      const col = ['c53940', 'fdb455', '314c72', 'ce4562', '128386'][i % 5]
      tri(l, r, k, col, tint(col, 1.15), tint(col, 0.9))
      const pt = (q) => add(q, scale(sub(k, q), 0.091))
      quad(l, r, pt(r), pt(l), sun)
    }
  }
}

function station(m, full) {
  const end = full ? 15 : 5
  const { brick, tube, quad } = m
  const rand = seed(118)
  // Pass the boarding platform and its illuminated ironwork to the west.
  brick(-6.93, -16, 2, 8.65, 15.91, 24, '463a54', steel)
  brick(-6.93, -0.09, 2, 8.65, 0.26, 24, '604757', '9b6e6c')
  for (let i = -9; i <= 13; i++) {
    brick(-3.04, 0.17, i, 0.4, 0.041, 0.86, 'cb9f75')
    brick(-9.6, 0.17, i, 0.11, 1.2, 0.16, ink)
  }
  for (const h of [0.64, 1.14]) brick(-9.6, h, 2, 0.13, 0.11, 24, beam)
  for (const z of [-9, -3, 3, 9, 14]) {
    if (z >= end) continue
    brick(-4, 0.13, z, 0.3, 3.96, 0.33, beam, brass)
    brick(-9.1, 0.13, z, 0.27, 4.2, 0.31, beam, brass)
    brick(-6.54, 3.85, z, 6.2, 0.25, 0.39, ink)
    for (const h of [0.2, 0.7, 3.68]) brick(-4, h, z, 0.4, 0.16, 0.46, brass)
    for (const side of [-1, 1]) wire(m, [-4, 2.91, z], [-4, 3.82, z + side * 0.88], 0.102, ink)
    brick(-4.46, 3.71, z, 1.88, 0.12, 0.16, ink)
    lantern(m, -3.6, 3.24, z, 1.15)
    if (z < 10) {
      for (const k of [-1, 1]) {
        brick(-7.47, 0.14, z + 2.5 + k * 1.12, 0.69, 0.5, 0.086, ink)
        brick(-7.75, 0.26, z + 2.5 + k * 1.12, 0.1, 0.97, 0.086, beam)
      }
      for (let i = 0; i < 4; i++) {
        brick(-7.76 + i * 0.19, 0.63, z + 2.5, 0.155, 0.1, 2.97, beam, 'bf7460')
        brick(-7.85, 0.78 + i * 0.15, z + 2.5, 0.13, 0.13, 2.97, 'ad5748')
      }
    }
  }
  for (const s of [-1, 1]) {
    const level = (x, z) => [-6.6 + s * 3.44 * x, 5.49 - 1.37 * x, z]
    quad(level(0, -10), level(1, -10), level(1, end), level(0, end), s === 1 ? '753747' : steel)
    for (let j = -10; j < end; j++)
      quad(level(0, j), level(1, j), level(1, j + 0.12), level(0, j + 0.12), '5d3749')
    brick(-6.6 + s * 3.4, 3.96, (end - 10) / 2, 0.26, 0.28, end + 10, 'b84937', brass)
  }
  brick(-6.6, 5.42, (end - 10) / 2, 0.23, 0.2, end + 10.2, brass)
  for (let z = -8; z < end - 1; z += 3) brick(-6, 3.71, z, 0.32, 0.12, 1.8, sun)
  // Mast at the departure end. Tapered spear and two separate rows of pennants.
  for (const [x, y, z] of [
    [-8, 6.2, 15.7],
    [-15, 5, 26],
    [-29, 10, 8],
  ]) {
    tube(x, -6, z, 0.18, 0.134, 6 + y, ink)
    for (const h of [y - 1.8, y - 0.68, y]) tube(x, h, z, 0.21, 0.19, 0.14, brass)
    tube(x, y + 0.1, z, 0.117, 0, 0.67, beam)
  }
  pennants(m, [-8, 5.6, 15.7], [-15, 4.9, 26], 16, 0.94)
  pennants(m, [-8, 5.5, 15.7], [-29, 9.54, 8], 23, 2)
  for (let j = 0; j < 44; j++) {
    const x = rand(-9.1, -6),
      z = rand(11.5, 14.6)
    const high = rand(0.28, 1.22)
    tube(x, 0.16, z, 0.028, 0.03, high, '25434b', 5)
    tube(x, high + 0.13, z, 0.06, 0.18, 0.21, rand() < 0.5 ? 'cc614c' : 'ffc655', 5)
  }
}

export function rail(m, full) {
  track(m)
  station(m, full)
}
