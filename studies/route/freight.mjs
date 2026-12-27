import { p, field, H, rng, up } from './forge.mjs'
import { origin, target, crates, bollards, controls } from '../../web/route/floor.js'
import { hall } from './hall.mjs'
const packing = [0xa07247, 0xb68755, 0xc99964, 0xd4aa77, 0xac855c, 0x886039, 0xc69761].map((x) =>
  field(x, 0.856),
)
const tape = [0xcfa974, 0x99663b, 0xe4c37e, 0xd5bd94].map((x) => field(x, 0.359, 0.022))
const strapping = field(0x333638, 0.429, 0.21)
const stamp = field(0x503520, 0.895)
const select = (a) => a[Math.floor(rng() * a.length)]

function carton(k, w, h, d, tier = 0) {
  const { box, face, mark } = k
  const ink = tier === 2 ? p.signal : select(tape),
    card = tier === 2 ? packing[2] : select(packing)
  const tapeWidth = Math.min(0.092, w * 0.161)
  box(card, 0, h / 2, 0, w, h, d, tier ? 0.009 : 0)
  face(ink, 0, h + 0.002, 0, tapeWidth, d, up)
  for (const s of [-1, 1]) {
    const rot = [0, s === 1 ? 0 : Math.PI, 0]
    face(ink, 0, h * 0.852, s * (d * 0.5 + 0.002), tapeWidth, h * 0.29, rot)
    if (tier > 0 || rng() < 0.39) {
      mark(
        'awb',
        p.paper,
        s * w * 0.25,
        h * 0.609,
        s * (d * 0.5 + 0.003),
        Math.min(w * 0.269, 0.272),
        Math.min(h * 0.475, 0.193),
        rot,
      )
      if (tier > 0)
        mark(
          'logo',
          stamp,
          -s * w * 0.26,
          h * 0.35,
          s * (d * 0.5 + 0.003),
          Math.min(w * 0.212, h * 0.32),
          Math.min(w * 0.171, h * 0.28),
          rot,
        )
    }
    if (tier === 2) {
      face(ink, s * (w * 0.5 + 0.002), h * 0.563, 0, 0.073, h * 0.828, [0, s * H, 0])
      mark('arrow', stamp, s * (w * 0.5 + 0.003), h * 0.498, s * d * 0.277, 0.104, 0.166, [0, s * H, 0])
    }
  }
  if (tier >= 1) {
    mark('awb', p.paper, -w * 0.242, h + 0.003, 0, w * 0.28, d * 0.443, up)
    mark('arrow', stamp, w * 0.251, h + 0.003, 0, d * 0.222, d * 0.315, up)
  }
  if (tier === 2) {
    face(ink, 0, h + 0.004, 0, w, 0.073, up)
    for (const s of [-1, 1]) {
      face(p.signal, s * w * 0.393, h + 0.003, 0, 0.036, d, up)
      face(p.signal, s * w * 0.393, 0.491 * h, d * 0.5 + 0.002, 0.036, h * 0.969, [0, 0, 0])
      face(p.signal, s * w * 0.393, 0.491 * h, -d * 0.5 - 0.002, 0.036, h * 0.969, [0, Math.PI, 0])
    }
  }
}
function pallet(k, w, d) {
  const { box } = k
  for (const s of [-1, 0, 1]) {
    box(p.timber, 0, 0.023, s * (d / 2 - 0.093), w, 0.046, 0.179)
    for (const u of [-1, 0, 1])
      box(p.timber, u * (w / 2 - 0.108), 0.081, s * (d / 2 - 0.093), 0.195, 0.08, 0.169)
    box(p.timber, 0, 0.138, s * (d / 2 - 0.093), w, 0.036, 0.179)
  }
  const n = Math.round(w / 0.236)
  for (let i = 0; i < n; i++)
    box(p.timber, ((i + 0.5) * w) / n - w / 2, 0.175, 0, w / n - 0.018, 0.041, d)
}
function stack(k, a, b, h, kind) {
  const { box, at, mark } = k
  pallet(k, a, b)
  const height = h - 0.196
  if (kind === 0) {
    const frame = field(0xb0926c, 0.72, 0.01)
    box(p.timber, 0, 0.196 + height / 2, 0, a - 0.11, height - 0.036, b - 0.11, 0, 0.35)
    for (const s of [-1, 1]) {
      for (const z of [-1, 1])
        box(frame, s * (a / 2 - 0.064), 0.196 + height / 2, z * (b / 2 - 0.064), 0.124, height, 0.124)
      for (const y of [0.246, h - 0.05]) {
        box(frame, 0, y, s * (b / 2 - 0.023), a, 0.101, 0.043)
        box(frame, s * (a / 2 - 0.023), y, 0, 0.043, 0.101, b)
      }
      const u = s * a * 0.252
      box(strapping, u, 0.196 + height / 2, 0, 0.041, height + 0.008, b + 0.01)
      mark('awb', p.paper, s * a * 0.33, 0.196 + height * 0.624, s * (0.5 * b - 0.05), 0.26, 0.184, [
        0,
        s === 1 ? 0 : Math.PI,
        0,
      ])
      mark('logo', stamp, 0, 0.196 + height * 0.499, s * (0.5 * b - 0.05), 0.299, 0.268, [
        0,
        s === 1 ? 0 : Math.PI,
        0,
      ])
    }
  } else {
    const ny = Math.max(1, Math.round(height / (0.374 + 0.162 * rng())))
    const nx = Math.max(1, Math.round((a - 0.033) / (0.68 + rng() * 0.16)))
    const nz = Math.max(1, Math.round((b - 0.033) / (0.57 + rng() * 0.27)))
    const w = (a - 0.038) / nx,
      d = (b - 0.038) / nz,
      dy = height / ny
    for (let i = 0; i < ny; i++)
      for (let j = 0; j < nx; j++)
        for (let l = 0; l < nz; l++) {
          if (i === ny - 1 && ny > 1 && (j || l) && kind === 2 && rng() < 0.23) continue
          const tier = i === ny - 1 || l === nz - 1
          const x = w * (j - (nx - 1) * 0.5) + (rng() - 0.5) * 0.013
          const z = d * (l - (nz - 1) * 0.5) + (rng() - 0.5) * 0.012
          at(x, 0.196 + i * dy, z, [0, (rng() - 0.5) * 0.018, 0], () =>
            carton(k, w - 0.016, dy - 0.002, d - 0.016, tier ? 1 : 0),
          )
        }
    if (kind === 1) {
      for (const s of [-1, 1]) {
        box(strapping, s * 0.302 * a, 0.193 + height / 2, 0, 0.038, height + 0.023, b - 0.004)
        box(strapping, s * 0.302 * a, 0.146, 0, 0.039, 0.083, b + 0.009)
      }
    }
  }
}
export function cargo(k) {
  const { at, zone } = k
  crates.forEach(([x, z, w, d, h], i) => {
    zone(hall(z))
    const a = Math.max(1, Math.round(w * 1.19)),
      b = Math.max(1, Math.round(d * 1.16))
    for (let m = 0; m < a; m++)
      for (let n = 0; n < b; n++) {
        const u = x + 2 * w * ((m + 0.5) / a - 0.5),
          t = z + 2 * d * ((n + 0.5) / b - 0.5)
        const y = m === 0 && n === 0 ? h : h * (1 - rng() * 0.33)
        at(u, 0, t, [0, 0, 0], () =>
          stack(k, (w * 2) / a - 0.027, (d * 2) / b - 0.027, y, (i + m + b * n) % 4),
        )
      }
  })
  zone('cargo', true)
  carton(k, 0.585, 0.391, 0.496, 2)
}
function machine(k, s, pilot) {
  const { zone, at, mark, box, cylinder, ring, bar, emitter, hose } = k
  const { x, z } = s === 1 ? target : origin
  const length = 7.951 - Math.abs(x) + 0.2
  const teal = field(0x276462, 0.422, 0.393)
  const trim = s === 1 ? p.surf : p.gold
  const stripe = s === 1 ? p.go : p.glow
  zone(hall(z))
  // Machine local X runs from the wall to the player.
  at(x, 0, z, [0, s === 1 ? Math.PI : 0, 0], () => {
    const mid = 0.2 - 0.5 * length
    const n = Math.floor(length / 0.112)
    box(p.black, mid, 0.524, 0, length, 0.193, 1.125, 0, 0.24)
    for (let j = 0; j < n; j++) {
      const u = 0.2 - (length * (j + 0.5)) / n
      cylinder(p.steel, u, 0.714, 0, 0.049, 1.118, 2, 12)
      if (j % 3 === 0)
        for (const v of [-1, 1]) cylinder(p.iron, u, 0.714, v * 0.456, 0.051, 0.073, 2, 10)
    }
    for (const v of [-1, 1]) {
      box(teal, mid, 0.573, v * 0.562, length, 0.399, 0.132, 0, 0.207)
      box(p.edge, mid, 0.782, v * 0.562, length, 0.033, 0.153, 0.008)
      box(trim, mid, 0.685, v * 0.631, length, 0.035, 0.012, 0, 0.26)
      box(p.iron, mid, 0.404, v * 0.561, length, 0.068, 0.155)
      for (let j = 0; j < 4; j++) {
        const u = 0.02 - ((length - 0.254) * j) / 3
        box(teal, u, 0.227, v * 0.516, 0.15, 0.431, 0.148, 0.01)
        box(p.iron, u, 0.036, v * 0.519, 0.211, 0.075, 0.196)
        box(p.steel, u, 0.51, v * 0.633, 0.246, 0.146, 0.012)
        for (const f of [-1, 1]) cylinder(p.iron, u + 0.087 * f, 0.51, v * 0.655, 0.029, 0.041, 2, 6)
      }
      for (let i = 0; i < 14; i++)
        cylinder(p.edge, 0.082 - length * 0.065 * i, 0.594, v * 0.638, 0.021, 0.022, 2, 6)
    }
    box(p.iron, 0.164, 0.605, 0, 0.092, 0.35, 1.19, 0.027)
    box(trim, 0.214, 0.626, 0, 0.033, 0.241, 1.165, 0.009)
    for (let j = 0; j < 7; j++)
      box(p.black, 0.236, 0.626, -0.488 + j * 0.162, 0.019, 0.246, 0.08, 0, 0, [-0.319, 0, 0])
    box(p.edge, -1.777, 0.342, 0, 1.038, 0.639, 1.18, 0.045)
    for (const v of [-1, 1]) {
      box(p.iron, -1.779, 0.385, v * 0.599, 0.797, 0.421, 0.101, 0.026)
      for (let j = 0; j < 9; j++) box(p.edge, -2.082 + 0.076 * j, 0.369, v * 0.661, 0.038, 0.309, 0.054)
    }
    for (let j = 0; j < 2; j++)
      at(-0.974 - 1.361 * j, 0.762, 0.058, [0, j * 0.641, 0], () => carton(k, 0.697, 0.47, 0.552, 1))
    // Backlit head, two cheek panels, curtain, service bell and a small repeater.
    const a = 0.657 - length
    box(teal, a, 1.577, 0, 0.84, 3.154, 2.677, 0, 0.25)
    box(p.iron, a + 0.431, 1.554, 0, 0.131, 1.631, 1.64)
    for (let i = 0; i < 9; i++) box(p.rubber, a + 0.488, 1.481, (i - 4) * 0.154, 0.076, 1.333, 0.147)
    for (const v of [-1, 1]) {
      box(s === 1 ? p.green : p.red, a + 0.416, 1.895, v * 0.995, 0.371, 2.548, 0.479, 0.035)
      box(stripe, a + 0.622, 1.602, v * 0.914, 0.039, 1.546, 0.061, 0.014)
      box(p.iron, -0.182, 0.898, v * 0.557, 0.322, 0.224, 0.153, 0.024)
      box(stripe, -0.182, 0.956, v * 0.567, 0.266, 0.112, 0.163, 0.024)
      bar(p.iron, [a + 0.562, 2.353, v * 1.005], [a + 2.515, 2.353, v * 1.005], 0.043)
      bar(teal, [a + 0.557, 1.347, v * 1.005], [a + 1.973, 2.353, v * 1.005], 0.049)
    }
    box(p.iron, a + 0.47, 2.773, 0, 0.221, 1.044, 2.566, 0.037)
    at(a + 0.59, 2.75, 0, [0, H, 0], () => {
      box(trim, 0, 0.02, 0.024, 2.34, 0.88, 0.084, 0.024)
      mark(s === 1 ? '02' : '01', p.black, 0, 0.03, 0.073, 0.934, 0.65)
    })
    box(stripe, a + 1.037, 2.243, 0, 0.126, 0.064, 1.335, 0.023)
    emitter(a + 1.037, 2.149, 0, 0.51, 2.96, s > 0 ? 0x78ffcc : 0xffca76)
    cylinder(p.black, a + 0.212, 3.354, 0, 0.158, 0.14)
    cylinder(p.lamp, a + 0.212, 3.489, 0, 0.101, 0.194)
    for (const v of [-1, 1])
      at(-2.522, 2.521, v * 1.007, [0, v === -1 ? Math.PI : 0, 0], () => {
        box(p.black, 0, 0, 0, 3.05, 0.835, 0.151, 0.029)
        box(trim, 0, 0, 0.088, 2.954, 0.748, 0.032, 0.014)
        box(p.slate, 0.337, 0, 0.106, 2.264, 0.688, 0.023)
        mark(s === 1 ? 'DISPATCH' : 'COLLECT', p.paper, 0.337, 0, 0.129, 1.888, 0.439)
        mark(s === 1 ? '02' : '01', p.black, -1.122, 0, 0.117, 0.44, 0.469)
        for (const i of [-1, 1]) cylinder(p.iron, i * 1.289, 1.978, 0, 0.023, 3.318)
        box(stripe, 0, -0.438, 0, 1.851, 0.041, 0.067)
        if (!pilot)
          at(0, 0, -0.079, [0, Math.PI, 0], () => {
            box(teal, 0, 0, 0.012, 2.963, 0.727, 0.029, 0.011)
            for (let j = 0; j < 5; j++)
              mark('chevron', trim, 0.459 * (j - 2), 0, 0.038, 0.38, 0.213, [0, 0, Math.PI])
          })
      })
  })
}
export function terminals(k, pilot = false) {
  machine(k, -1, pilot)
  machine(k, 1, pilot)
}

export function fittings(k) {
  const { at, box, bar, cylinder, face, ring, hose, mark, zone } = k
  const pale = field(0xc2c5ba, 0.495, 0.352)
  const slate = field(0x435550, 0.371, 0.467)
  const handle = field(0x923325, 0.397, 0.38)

  // Wall-mounted disconnects. Keep the route face readable from a distance.
  for (const [x, z, s] of controls) {
    zone(hall(z))
    at(x, 0, z, [0, s === 1 ? 0 : Math.PI, 0], () => {
      box(slate, 0, 1.741, 0, 0.585, 0.912, 0.185, 0.021)
      box(pale, 0, 1.741, 0.093, 0.547, 0.867, 0.056, 0.021)
      for (const u of [-1, 1]) {
        for (const j of [-1, 1])
          cylinder(p.iron, u * 0.228, 1.741 + j * 0.373, 0.125, 0.014, 0.019, 2, 6)
        box(p.iron, -0.262, 1.769 + u * 0.225, 0.127, 0.044, 0.118, 0.038, 0.009)
      }
      box(p.iron, 0, 1.925, 0.134, 0.407, 0.289, 0.032)
      mark('caution', p.gold, 0, 1.93, 0.156, 0.262, 0.204)
      for (let j = 0; j < 6; j++) box(slate, 0, 1.413 + j * 0.034, 0.136, 0.357, 0.016, 0.013)
      for (let j = 0; j < 3; j++) {
        const h = (j - 1) * 0.135
        cylinder(p.iron, h, 1.683, 0.163, 0.048, 0.072, 2, 14)
        cylinder([handle, p.go, p.black][j], h, 1.683, 0.209, 0.034, 0.021, 2, 14)
        cylinder(p.edge, h, 2.416, 0.03, 0.023, 0.533)
        hose(
          p.iron,
          [
            [h, 1.34, 0.06],
            [h * 1.1, 1, 0.075],
            [h * 1.3 - 0.26, 0.922 + h, 0.045],
            [-0.386 + h, 0.613, 0.005],
            [-0.425 + h, 0.152, 0.061],
          ],
          0.019,
          15,
        )
      }
      for (let j = 0; j < 2; j++) box(p.iron, -0.414, 0.264 + j * 0.271, 0.06, 0.431, 0.034, 0.072)
    })
  }
  // Layered packing litter around the outside of the driving lanes.
  for (const [x, z] of [
    [-3.39, 10.223],
    [3.145, 8.42],
    [5.54, 7.013],
    [-3.04, 4.883],
    [2.893, 4.636],
    [-2.571, -0.64],
    [6.103, -2.48],
    [-3.188, -8.099],
    [-4.544, -13.155],
    [4.087, -16.828],
  ]) {
    zone(hall(z))
    for (let i = 0; i < 7; i++) {
      const a = (rng() - 0.5) * 1.309,
        b = (rng() - 0.5) * 0.815
      at(x + a, 0.003 + i * 0.0011, z + b, [0, rng() * Math.PI, 0], () => {
        if (i % 3 === 0) {
          mark('awb', p.paper, 0, 0.001, 0, 0.181, 0.127, up)
          face(p.paper, 0, 0.003, -0.076, 0.181, 0.026, [-1.31, 0, 0])
        } else if (i === 5) {
          box(p.timber, 0, 0.013, 0, 0.25, 0.026, 0.032)
          cylinder(p.iron, -0.084, 0.028, 0, 0.006, 0.01)
        } else {
          const m = i % 2 ? p.cream : tape[1]
          face(m, 0, 0, 0, 0.036, 0.119, up)
          face(m, 0, 0.003, 0.091, 0.036, 0.066, [-1.666, 0, 0])
        }
      })
    }
  }
  for (const [x, z] of bollards) {
    zone(hall(z))
    for (const s of [-1, 1]) {
      const u = x + s * 0.24
      cylinder(p.iron, u, 0.043, z, 0.179, 0.082, 1, 10)
      cylinder(p.gold, u, 0.363, z, 0.093, 0.679)
      for (let i = 0; i < 2; i++) cylinder(p.black, u, 0.31 + i * 0.245, z, 0.096, 0.117)
      cylinder(p.iron, u, 0.711, z, 0.102, 0.034)
      cylinder(p.cream, u, 0.736, z, 0.079, 0.016)
    }
  }
  // Below-grade packages flow along the transverse belt.
  for (let i = 0; i < 3; i++) {
    zone('parcel' + i, true)
    carton(k, 0.612 + i * 0.056, 0.298 + 0.055 * i, 0.471 + i * 0.054, 1)
  }
}
