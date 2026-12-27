import { p, field, rng, H } from './forge.mjs'
import { gates, fans } from '../../web/route/floor.js'
const cream = field(0xe3d9c1, 0.68, 0.04, 0, 'cement', 2.12)
const teal = field(0x438784, 0.69, 0.06, 0, 'masonry', 2.87)
const slate = field(0x556461, 0.44, 0.56)
const sage = field(0x72918c, 0.48, 0.46)
const rib = field(0xa8beb0, 0.51, 0.39, 0, 'rib', 2.25)
const tin = field(0xc3ccc8, 0.51, 0.44, 0, 'siding', 2.48)
const glass = field(0x2f3d40, 0.183, 0.48)
export const hall = (z) => (z > 3.55 ? 'intake' : z < -9.25 ? 'dispatch' : 'transfer')
export function envelope(k) {
  const { at, box, face, cylinder, mark, bar, ring, hose, emitter, zone } = k
  const posts = [-17, -13, -9, -5, -1, 3, 7, 11, 14]
  // Local +Z faces inward on both elevations. Leave every pane open to daylight rays.
  function window(a, b, bottom, top) {
    const mid = (a + b) / 2,
      w = b - a,
      h = top - bottom
    const n = Math.max(1, Math.round(w / 0.81))
    const y = bottom + h / 2
    for (const s of [-1, 1]) {
      box(slate, mid, y + (s * h) / 2, -0.116, w, 0.184, 0.36, 0, 0.71)
      box(p.edge, mid, y + s * (h / 2 - 0.09), -0.19, w, 0.073, 0.214)
    }
    for (let i = 0; i <= n; i++) {
      const x = a + (w * i) / n
      box(slate, x, y, -0.137, i === 0 || i === n ? 0.11 : 0.047, h, 0.134)
      if (i !== n && rng() < 0.22) box(p.edge, x + (0.5 * w) / n, y - 0.32, -0.135, w / n, 0.068, 0.122)
    }
    for (const j of [0.32, 0.65]) box(p.edge, mid, bottom + j * h, -0.144, w, 0.052, 0.101)
    box(cream, mid, bottom - 0.135, 0.042, w, 0.144, 0.4)
    box(p.edge, mid, bottom - 0.056, 0.071, w, 0.029, 0.365)
  }
  function elevation(w, sides = false) {
    const x = w / 2
    box(cream, 0, 1.59, -0.188, w, 3.18, 0.376, 0, 0.28)
    face(teal, 0, 1.015, 0.006, w, 2.03, [0, 0, 0], 0.19)
    box(slate, 0, 0.102, 0.034, w, 0.204, 0.085, 0, 0.42)
    box(p.cream, 0, 1.94, 0.016, w, 0.058, 0.018, 0, 0.47)
    box(slate, 0, 2.055, 0.024, w, 0.079, 0.068, 0, 0.39)
    box(cream, 0, 6.86, -0.19, w, 1.62, 0.38, 0, 0.32)
    box(slate, 0, 6.1, 0.02, w, 0.183, 0.19)
    if (sides) window(-x, x, 3.18, 6.05)
    else {
      for (let i = -7.5; i <= 5; i += 5) window(i, i + 5, 3.18, 6.05)
      for (const a of [-7.75, -2.5, 2.5, 7.75]) box(slate, a, 4.613, -0.082, 0.49, 3.05, 0.34)
    }
  }
  function post(z, i) {
    box(slate, 0, 3.55, 0.46, 0.158, 7.1, 0.35, 0, 0.48)
    for (const t of [0.29, 0.67]) box(slate, 0, 3.55, t, 0.45, 7.1, 0.06, 0, 0.36)
    box(p.iron, 0, 0.088, 0.452, 0.59, 0.176, 0.725, 0.018)
    for (const s of [-1, 1]) {
      box(p.edge, s * 0.17, 0.27, 0.51, 0.027, 0.42, 0.294)
      for (let j = 0; j < 3; j++)
        cylinder(p.steel, s * 0.171, 5.695 + 0.22 * j, 0.718, 0.036, 0.042, 2, 6)
      cylinder(p.steel, s * 0.214, 0.185, 0.735, 0.038, 0.06, 1, 6)
    }
    box(p.gold, 0, 0.842, 0.705, 0.46, 0.927, 0.029)
    for (let j = 0; j < 4; j++)
      box(p.black, 0, 0.51 + j * 0.22, 0.722, 0.52, 0.109, 0.01, 0, 0, [0, 0, 0.465])
    box(p.iron, 0, 5.92, 0.723, 0.42, 0.75, 0.032)
    box(p.iron, 0, 6.28, 0.758, 0.58, 0.153, 0.93)
    if (i % 2 === 0) {
      const y = 2.14
      box(p.slate, 0, y, 0.751, 0.343, 0.556, 0.112, 0.015)
      box(p.cream, 0, y, 0.813, 0.292, 0.507, 0.03, 0.01)
      for (const side of [-1, 1]) {
        cylinder(p.iron, side * 0.074, y + 0.13, 0.836, 0.046, 0.034, 2, 10)
        cylinder(side === 1 ? p.lamp : p.black, side * 0.074, y + 0.13, 0.86, 0.03, 0.019, 2, 12)
        hose(
          p.black,
          [
            [side * 0.083, y - 0.254, 0.76],
            [side * 0.1, y - 0.4, 0.789],
            [side * 0.253, 1.44, 0.502],
            [side * 0.255, 0.18, 0.432],
          ],
          0.018,
          9,
        )
      }
      for (let j = 0; j < 4; j++) box(p.black, 0, y - 0.043 - j * 0.046, 0.835, 0.212, 0.018, 0.02)
      bar(p.iron, [0, 2.42, 0.76], [0, 5.54, 0.707], 0.027)
    }
  }
  for (const s of [-1, 1]) {
    for (const [a, b] of [
      [-19, -9.25],
      [-9.25, 3.55],
      [3.55, 15],
    ]) {
      const z = (a + b) / 2
      zone(hall(z))
      at(s * 8, 0, z, [0, -s * H, 0], () => {
        elevation(b - a, true)
        for (let i = 0; i < posts.length; i++) {
          const t = posts[i]
          if (t >= b || t < a) continue
          at(s * (t - z), 0, 0, [0, 0, 0], () => post(t, i))
        }
        for (const [y, r, m] of [
          [2.52, 0.066, p.red],
          [2.78, 0.097, p.edge],
          [2.96, 0.047, p.copper],
          [6.58, 0.125, p.iron],
        ]) {
          cylinder(m, 0, y, 0.193, r, b - a, 0, 10)
          const n = Math.floor((b - a) / 1.8)
          for (let i = 0; i < n; i++)
            cylinder(p.iron, (b - a) * ((i + 0.5) / n - 0.5), y, 0.193, r + 0.019, 0.086, 0, 10)
        }
      })
    }
    const z = s < 0 ? -19 : 15
    zone(hall(z))
    at(0, 0, z, [0, s > 0 ? Math.PI : 0, 0], () => {
      elevation(16)
      for (let i = 0; i < 4; i++) at(-7.57 + 5.046 * i, 0, 0, [0, 0, 0], () => post(z, i))
      box(p.iron, 0, 1.56, 0.165, 4.62, 3.11, 0.338, 0, 0.34)
      box(tin, 0, 1.42, 0.357, 4.19, 2.84, 0.065, 0, 0.26)
      for (let i = 0; i < 13; i++) box(slate, 0, 0.154 + i * 0.211, 0.395, 4.21, 0.024, 0.041, 0, 0.72)
      box(p.cream, 0, 3.112, 0.29, 4.82, 0.694, 0.52, 0.037)
      mark(s > 0 ? 'ARRIVALS' : 'DISPATCH', slate, 0, 3.112, 0.557, 2.12, 0.452)
      mark('logo', p.signal, -1.778, 3.11, 0.554, 0.451, 0.449)
      mark(s > 0 ? '01' : '02', slate, 1.764, 3.122, 0.559, 0.479, 0.418)
      box(slate, 0, 4.966, 0.29, 0.147, 2.951, 0.228)
      clock(k, 0, 4.954, 0.425)
      for (const a of [-1, 1]) {
        mark(s > 0 ? '01' : '02', p.cream, a * 4.972, 1.14, 0.012, 1.325, 1.361)
        box(p.signal, 4.678 * a, 3.124, 0.124, 2.02, 0.46, 0.19)
        mark('DEPOT  04', p.paper, 4.678 * a, 3.124, 0.224, 1.612, 0.306)
      }
    })
  }
  // Light wells, purlins and open-web trusses. The roof strips have depth at each cut.
  for (const z of posts) {
    zone(hall(z))
    for (const y of [6.33, 7.236]) {
      box(slate, 0, y, z, 15.98, 0.162, 0.164, 0, 0.69)
      box(p.edge, 0, y - 0.093, z, 15.977, 0.04, 0.314)
    }
    for (let i = 0; i < 14; i++) {
      const x = -7.49 + i * 1.071
      const a = [x, i % 2 ? 6.35 : 7.26, z],
        b = [x + 1.071, i % 2 ? 7.26 : 6.35, z]
      bar(slate, a, b, 0.12, 0, 0.105)
      box(p.edge, ...a, 0.24, 0.206, 0.192)
    }
    for (const s of [-1, 1]) {
      bar(slate, [s * 7.52, 5.548, z], [s * 6.106, 6.34, z], 0.146, 0, 0.117)
      if (z !== 3 && z !== -9) pendant(k, s * 3.986, 5.574, z)
    }
    if (z !== -9 && z !== 3) {
      for (const x of [-5.2, 5.2]) {
        hose(
          p.iron,
          [
            [x, 6.32, z],
            [x + 0.135, 5.973, z + 0.834],
            [x + 0.077, 5.946, z + 1.471],
            [x + 0.08, 6.185, z + 2.18],
          ],
          0.021,
          9,
        )
      }
    }
  }
  for (const [a, b] of [
    [-19, -9.25],
    [-9.25, 3.55],
    [3.55, 15],
  ]) {
    const z = (a + b) / 2
    zone(hall(z))
    for (const [l, r] of [
      [-8, -5.64],
      [-3.18, 1.48],
      [3.91, 8],
    ]) {
      box(tin, (l + r) / 2, 7.532, z, r - l, 0.236, b - a, 0, 0.58)
    }
    for (const x of [-5.64, -3.18, 1.48, 3.91]) {
      box(p.edge, x, 7.573, z, 0.169, 0.672, b - a)
    }
    for (const x of [-4.41, 2.695]) {
      box(p.edge, x, 7.578, z, 0.056, 0.134, b - a)
      for (let m = a; m < b - 0.18; m += 0.925) box(slate, x, 7.604, m, 2.484, 0.138, 0.072)
    }
    cylinder(p.edge, 6.67, 5.272, z, 0.348, b - a, 2, 16)
    for (let i = a; i < b - 0.2; i += 1.544) {
      cylinder(p.iron, 6.67, 5.272, i, 0.368, 0.069, 2, 16)
      bar(slate, [6.67, 5.272, i], [6.67, 7.064, i], 0.04)
    }
    for (const [x, y, r, m] of [
      [-6.69, 5.544, 0.171, p.edge],
      [-6.197, 5.615, 0.08, p.red],
      [-5.878, 5.593, 0.045, p.iron],
    ]) {
      cylinder(m, x, y, z, r, b - a, 2, 12)
    }
    for (let i = a; i < b - 0.2; i += 2.038) {
      box(p.iron, -6.372, 5.313, i, 1.181, 0.075, 0.075)
      bar(p.iron, [-5.79, 5.312, i], [-5.79, 7.188, i], 0.031)
      bar(p.iron, [-6.96, 5.312, i], [-6.96, 7.188, i], 0.031)
    }
  }
}
function pendant(k, x, y, z) {
  const { cylinder, box, emitter } = k
  cylinder(p.iron, x, (y + 6.31) / 2, z, 0.029, 6.31 - y)
  cylinder(p.slate, x, y + 0.071, z, 0.146, 0.293, 1, 12)
  cylinder(p.slate, x, y - 0.061, z, 0.423, 0.265, 1, 16, 0.175)
  cylinder(p.iron, x, y - 0.201, z, 0.435, 0.049, 1, 16)
  cylinder(p.glow, x, y - 0.233, z, 0.361, 0.029, 1, 16)
  emitter(x, y - 0.3, z, 0.42, 3.4, 0xffd392)
}
function clock(k, x, y, z) {
  const { cylinder, bar, ring, mark } = k
  cylinder(p.iron, x, y, z, 0.87, 0.312, 2, 48)
  cylinder(p.paper, x, y, z + 0.156, 0.799, 0.025, 2, 48)
  mark('clock', p.black, x, y, z + 0.174, 1.531, 1.531)
  ring(p.steel, x, y, z + 0.176, 0.813, 0.039, 2, 48)
  for (const [len, a, m, r] of [
    [0.446, 1.831, p.black, 0.038],
    [0.616, 4.12, p.black, 0.024],
    [0.665, 3.21, p.signal, 0.013],
  ]) {
    bar(m, [x, y, z + 0.19], [x + len * Math.sin(a), y + len * Math.cos(a), z + 0.19], r)
  }
  cylinder(p.red, x, y, z + 0.228, 0.076, 0.065, 2, 16)
}

export function divisions(k, pilot = false) {
  const { at, box, cylinder, bar, face, mark, ring, hose, zone, emitter } = k
  for (let i = 0; i < gates.length; i++) {
    const { x, z, half: l, height: h } = gates[i]
    const c = i === 0 ? p.gold : p.surf
    zone(i ? 'transfer' : 'intake')
    // Sandwich the lift gate between two pressed-metal skins.
    for (const side of [-1, 1]) {
      const span = 8 - side * x - l
      const center = x + side * (l + 0.5 * span)
      box(rib, center, 3.541, z, span, 7.082, 0.565, 0, 0.255)
      for (const out of [-1, 1])
        at(center, 0, z + out * 0.29, [0, out < 0 ? Math.PI : 0, 0], () => {
          box(teal, 0, 1.279, 0.009, span, 2.558, 0.085, 0, 0.196)
          box(slate, 0, 0.103, 0.081, span, 0.206, 0.093, 0, 0.33)
          box(p.cream, 0, 2.448, 0.062, span, 0.087, 0.021, 0, 0.512)
          for (const y of [2.659, 4.86, 6.44]) box(slate, 0, y, 0.061, span, 0.144, 0.161)
          const n = Math.round(span / 1.93)
          for (let j = 1; j <= n; j++) {
            const u = span * (j / n - 0.5) - 0.085
            box(slate, u, 4.86, 0.057, 0.125, 4.431, 0.143)
            for (const y of [2.66, 4.86, 6.44]) box(p.edge, u, y, 0.145, 0.271, 0.28, 0.033)
          }
          if (span > 4) {
            const u = side * out
            if (side < 0) {
              mark(
                out === 1 ? (i ? '02' : '01') : i ? '01' : '02',
                p.cream,
                -u * (span * 0.5 - 1.573),
                1.324,
                0.057,
                1.81,
                1.839,
              )
              if (span > 5.2) mark('logo', p.cream, -u * (span * 0.5 - 3.65), 1.29, 0.057, 1.147, 1.183)
            } else {
              const offset = -u * (span * 0.5 - 1.714)
              const lead = !pilot && i === 1 && out > 0
              box(p.slate, offset, 1.6, 0.094, 2.081, 0.884, 0.069, 0.02)
              if (lead) mark('arrow', p.surf, offset - 0.671, 1.599, 0.139, 0.41, 0.502, [0, 0, H])
              else mark('caution', p.gold, offset - 0.615, 1.599, 0.139, 0.559, 0.581)
              mark(
                lead ? 'DISPATCH' : 'KEEP CLEAR',
                p.cream,
                offset + 0.312,
                1.573,
                0.142,
                lead ? 1.162 : 1.023,
                lead ? 0.31 : 0.252,
              )
              for (let j = 0; j < 2; j++)
                box(c, offset, 1.6 + (j - 0.5) * 0.771, 0.134, 2.06, 0.037, 0.024)
            }
            const lights = out > 0 && i === 0 ? 2 : 1
            for (let j = 0; j < lights; j++) {
              const a = -u * ((span * (j + 0.6)) / (lights + 0.5) - span * 0.5)
              box(slate, a, 3.617, 0.116, 1.21, 1.321, 0.208)
              box(glass, a, 3.617, 0.231, 1.079, 1.206, 0.038)
              for (let b = 0; b < 4; b++)
                box(p.edge, a, 3.617 + (b - 1.5) * 0.319, 0.268, 1.154, 0.053, 0.071)
              box(p.edge, a, 3.617, 0.27, 0.052, 1.232, 0.074)
              for (const sign of [-1, 1])
                box(p.glow, a + 0.278 * sign, 3.986, 0.263, 0.432, 0.029, 0.019)
            }
          }
        })
      const u = x + side * (l + 0.1)
      box(p.iron, u, 1.235, z, 0.198, 2.47, 0.876, 0, 0.317)
      box(slate, u, 4.75, z, 0.267, 4.9, 0.91, 0, 0.32)
      for (const out of [-1, 1]) {
        box(c, u, h / 2, z + out * 0.441, 0.214, h, 0.022, 0, 0.243)
        for (let j = 0; j < 7; j++)
          box(p.black, u, 0.19 + j * 0.329, z + out * 0.458, 0.236, 0.146, 0.014, 0, 0, [
            0,
            0,
            -side * 0.483,
          ])
        const v = u + side * 0.226
        box(p.slate, v, h * 0.5, z + out * 0.394, 0.196, 2.45, 0.171, 0.023)
        box(p.edge, v, 1.321, z + out * 0.479, 0.124, 1.808, 0.02, 0, 0.347)
        box(p.cold, v, 1.581, z + out * 0.499, 0.064, 0.612, 0.034)
        for (const y of [0.294, 0.409, 2.35])
          cylinder(p.steel, v, y, z + out * 0.497, 0.042, 0.032, 2, 6)
      }
    }
    box(p.iron, x, h + 0.126, z, 2 * l + 0.39, 0.251, 0.93, 0, 0.232)
    for (const s of [-1, 1])
      at(x, h, z + s * 0.191, [0, s === 1 ? 0 : Math.PI, 0], () => {
        box(rib, 0, 2.684, 0, 2 * l, 4.94, 0.189, 0, 0.225)
        box(slate, 0, 0.843, 0.179, 2 * l + 0.829, 0.967, 0.29, 0.047)
        box(c, 0, 0.843, 0.336, 2 * l + 0.715, 0.815, 0.041, 0.013)
        box(p.black, 0.323, 0.843, 0.36, 2 * l - 0.048, 0.751, 0.03)
        mark(i ? 'C' : 'A', p.black, -l + 0.097, 0.844, 0.369, 0.386, 0.57)
        mark(s < 0 ? 'ARRIVALS' : i ? 'DISPATCH' : 'SORTING', p.cream, 0.323, 0.855, 0.381, 1.655, 0.431)
        mark(i ? '2.35 m' : '2.38 m', p.paper, 0, 0.134, 0.286, 0.494, 0.157)
        for (const r of [-1, 1]) {
          box(p.iron, r * 0.777, 0.099, 0.285, 0.592, 0.143, 0.096, 0.022)
          box(i ? p.go : p.glow, r * 0.777, 0.099, 0.339, 0.501, 0.062, 0.039, 0.016)
        }
        emitter(0, 0.021, 0.58, 0.215, 1.64, i ? 0x9dfae2 : 0xffc485)
        box(p.edge, 0, 2.247, 0.132, 1.73, 1.208, 0.193)
        for (let j = 0; j < 8; j++)
          box(slate, 0, 1.778 + 0.133 * j, 0.272, 1.6, 0.068, 0.126, 0, 0, [0.48, 0, 0])
        for (let j = 0; j < 2; j++)
          hose(
            p.rubber,
            [
              [-l - 0.13, 2.196 + j * 0.348, 0.214],
              [-0.41, 1.461 + j * 0.093, 0.25],
              [0.583, 1.38 + j * 0.067, 0.21],
              [l + 0.112, 1.962, 0.263],
            ],
            0.024,
            18,
          )
        for (const y of [3.197, 4.081]) box(slate, 0, y, 0.103, 2 * l, 0.154, 0.16)
      })
    if (i === 0) {
      zone('shutter', true)
      box(tin, 0, h * 0.5, 0, 2 * l, h, 0.071, 0, 0.286)
      for (let j = 0; j < 15; j++) {
        const y = ((j + 0.5) * h) / 15
        for (const out of [-1, 1]) box(slate, 0, y, 0.037 * out, 2 * l, 0.032, 0.022)
      }
      box(p.iron, 0, 0.145, 0, 2 * l, 0.29, 0.131)
      box(p.signal, 0, 0.142, 0, 2 * l, 0.123, 0.137)
      for (let j = 0; j < 8; j++)
        box(p.black, (j - 3.5) * 0.251, 0.141, 0, 0.116, 0.142, 0.144, 0, 0, [0, 0, -0.47])
      box(p.red, 0, 1.2, 0, 2 * l, 0.634, 0.097)
      mark('KEEP CLEAR', p.paper, 0, 1.197, 0.061, 1.628, 0.33)
    }
  }
}

/** Put the route decision on vertical supports. Both approaches have a symbol and a verb. */
export function guideposts(k) {
  const { zone, at, box, cylinder, mark, ring, bar } = k
  zone('transfer')
  function board(x, z, width, label, tint, rotation) {
    const y = 1.234
    box(p.iron, x, y, z, width, 0.56, 0.084, 0.022)
    box(tint, x, y, z + 0.046, width - 0.061, 0.491, 0.034, 0.013)
    box(p.slate, x - 0.209, y, z + 0.068, width - 0.508, 0.446, 0.021)
    mark(label, p.white, x - 0.209, y, z + 0.084, width - 0.64, 0.256)
    const icon = label === 'JUMP' ? field(0xffbc31, 0.46, 0.04, 1.61) : field(0x78f0ff, 0.46, 0.04, 1.39)
    box(p.black, x + 0.5 * width - 0.244, y, z + 0.069, 0.372, 0.451, 0.021)
    mark('arrow', icon, x + 0.5 * width - 0.248, y, z + 0.088, 0.257, 0.313, [0, 0, rotation])
    for (const s of [-1, 1]) {
      const a = x + (s * (width - 0.168)) / 2
      cylinder(p.edge, a, 0.931, z - 0.13, 0.029, 0.968)
      for (const h of [0.58, 0.927, 1.178]) bar(p.iron, [a, h, z - 0.172], [a, h, z + 0.034], 0.026)
      for (const d of [-1, 1])
        cylinder(p.steel, x + (s * (width - 0.074)) / 2, y + 0.223 * d, z + 0.073, 0.017, 0.013, 2, 6)
    }
  }
  board(-3.111, -3.213, 1.434, 'JUMP', p.gold, -0.565)
  board(2.563, -3.213, 1.39, 'BRIDGE', p.surf, -H)
  for (const [x, z] of fans) {
    zone(hall(z))
    const s = z === 4.071 || z === -8.719 ? 1 : -1
    at(x, 4.648, z, [0, s === 1 ? 0 : Math.PI, 0], () => {
      box(p.slate, 0, 0, 0, 1.555, 1.559, 0.222, 0.054)
      cylinder(p.black, 0, 0, 0.101, 0.702, 0.158, 2, 32)
      for (let i = 0; i < 7; i++) {
        const a = (2 * Math.PI * i) / 7
        at(0, 0, 0.231, [0, 0, a], () =>
          box(p.edge, 0, 0.396, 0, 0.228, 0.487, 0.037, 0.017, 0, [0, 0.61, 0.19]),
        )
      }
      for (const r of [0.331, 0.461, 0.598, 0.698]) ring(slate, 0, 0, 0.339, r, 0.017, 2, 32, 4)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4
        bar(
          p.iron,
          [0.694 * Math.cos(a), 0.694 * Math.sin(a), 0.357],
          [-0.694 * Math.cos(a), -0.694 * Math.sin(a), 0.357],
          0.019,
        )
      }
      cylinder(p.steel, 0, 0, 0.32, 0.178, 0.139, 2, 20)
      cylinder(p.black, 0, 0, 0.392, 0.142, 0.015, 2, 20)
      mark('logo', p.cream, 0, 0, 0.404, 0.166, 0.151)
      for (const d of [-1, 1])
        for (const v of [-1, 1]) cylinder(p.steel, 0.699 * d, 0.699 * v, 0.124, 0.04, 0.036, 2, 6)
    })
  }
}
