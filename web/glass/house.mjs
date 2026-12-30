import { Group } from 'three'
import { bay, undergrowth } from './garden.mjs'
import { specimen } from '../../studies/citrus/specimen.mjs'
import {
  Mill,
  HALF,
  TWO,
  PI,
  PATINA,
  GOLD,
  WOOD,
  SKIN,
  LEAF,
  MARBLE,
  LIGHT,
  STEEL,
  CERAMIC,
  WALL,
  SKY,
  MARK,
  tint,
  mix,
  dice,
  sunburst,
  reverse,
} from './mill.mjs'

const pine = 0x135448,
  peacock = 0x126554,
  spruce = 0x213f36,
  dark = 0x122f2d,
  shade = 0x234137,
  sky = 0xffffff
const pale = 0xe4c386,
  mud = 0x9f472a,
  clay = 0xbf6341,
  brass = 0xb9893f,
  cream = 0xf4dfab
function ground(b) {
  const r = dice(777)
  b.box([0, -0.036, 0], [11, 0.062, 27], 0x584a37, WALL)
  // Glazed and unglazed quarry tiles, with a narrow mosaic at the edge.
  for (let j = -31; j < 21; j++) {
    const z = j * 0.32
    for (let i = -4; i < 4; i++) {
      const x = (i + 0.5) * 0.32
      const tint0 = (i + j) % 2 === 0 ? 0xd69b65 : 0xc58155
      b.box([x, -0.032, z], [0.316, 0.064, 0.316], tint(tint0, r(0.65, 1.15)), MARBLE)
      if (i !== -4 && Math.abs(i) !== 1 && j % 2 === 0) {
        b.box([x - 0.16, -0.005, z - 0.16], [0.039, 0.0102, 0.039], 0x384e3c, MARBLE, 0, [0, PI / 4, 0])
      }
    }
    for (const s of [-1, 1]) {
      b.box([s * 1.366, -0.017, z], [0.168, 0.034, 0.317], pale, MARBLE)
      b.box([s * 1.366, -0.006, z], [0.106, 0.013, 0.106], pine, MARBLE, 0, [0, PI / 4, 0])
      b.box([s * 1.366, -0.004, z], [0.052, 0.011, 0.052], pale, MARBLE, 0, [0, PI / 4, 0])
      b.box([s * 2.9, -0.04, z], [2.882, 0.08, 0.315], tint(0x827050, r(0.77, 1.17)), MARBLE)
    }
  }
  for (const s of [-1, 1]) {
    for (const [x, w, mat] of [
      [1.26, 0.066, pine],
      [1.476, 0.059, pine],
      [1.245, 0.008, brass],
    ]) {
      b.box([x * s, -0.001, 0], [w, 0.004 + (x === 1.245 ? 0.002 : 0), 22], mat, MARBLE)
    }
    // The brass distance marks are world geometry.
    b.box([s * 0.513, -0.002, 0], [0.012, 0.006, 12], brass, GOLD)
    for (let i = -21; i < 22; i++) {
      const k = i % 4 === 0 ? 0.085 : 0.033
      b.box([(0.521 + k * 0.5) * s, -0.003, i * 0.25], [k, 0.008, 0.009], cream, MARBLE)
    }
  }
  // Interrupt the brass datum at the two flat wheel lanes.
  for (const x of [-0.51, 0, 0.51])
    b.box([x, 0.001, 0], [x ? 0.22 : 0.432, 0.002, 0.012], 0xf3cc69, GOLD)
}

function post(b, x, z, size = 1) {
  const profile = [
    [0.19, 0],
    [0.19, 0.064],
    [0.158, 0.068],
    [0.164, 0.138],
    [0.16, 0.163],
    [0.123, 0.18],
    [0.118, 0.44],
    [0.135, 0.46],
    [0.125, 0.54],
    [0.083, 0.57],
    [0.071, 2.67],
    [0.097, 2.7],
    [0.111, 2.77],
    [0.113, 2.81],
    [0.155, 2.86],
    [0.164, 2.91],
    [0.17, 2.94],
    [0.17, 2.99],
  ]
  b.vase(
    [x, 0, z],
    profile.map(([r, y]) => [r * size, y]),
    pine,
    PATINA,
    12,
  )
  for (const [r, y] of [
    [0.164, 0.13],
    [0.13, 0.47],
    [0.088, 0.59],
    [0.088, 0.67],
    [0.09, 2.64],
    [0.11, 2.78],
    [0.159, 2.9],
  ]) {
    b.tube([x, y - 0.014, z], [x, y + 0.014, z], r * size, brass, GOLD, 12)
  }
}
function roof(b) {
  for (const s of [-1, 1]) {
    b.box([4.22 * s, 1.6, -2], [0.13, 3.2, 24], 0xbd855a, WALL)
    b.box([4.11 * s, 1.9, -2], [0.084, 2.13, 24], 0x8ba785, WALL)
    for (let j = -4; j <= 3; j++) {
      post(b, s * 3.88, j * 2, 1.4)
      b.box([s * 3.92, 3.03, j * 2], [0.25, 0.187, 2], spruce)
      b.tube([s * 3.88, 3, j * 2], [0, 4.8, j * 2], 0.057, shade, STEEL, 6)
      b.tube([s * 3.82, 3.02, j * 2], [s * 2.96, 3.04, j * 2], 0.025, shade, STEEL, 6)
      b.tube([s * 3.73, 2.36, j * 2], [s * 2.82, 3.4, j * 2], 0.032, pine, PATINA, 6)
    }
    for (let j = 0; j < 7; j++) {
      const f = j / 7
      if (f || s === 1) b.box([3.88 * f * s, 4.8 - 1.8 * f, -0.85], [0.039, 0.06, 15.7], shade, STEEL)
    }
  }
  // Close the roof at a single gable. Cut mullions exactly at the ridge.
  for (const s of [-1, 1]) {
    post(b, s * 3.88, -8.7, 1.4)
    b.tube([s * 3.88, 3, -8.7], [0, 4.8, -8.7], 0.089, shade, STEEL, 8)
    b.tube([s * 3.86, 2.973, -8.59], [0, 4.746, -8.59], 0.028, brass, GOLD, 6)
    const path = Array.from({ length: 23 }, (_, i) => {
      const a = (i * PI) / 44
      return [s * 3.77 * Math.cos(a), 2.77 + 1.383 * Math.sin(a), -8.579]
    })
    b.curve(path, 0.048, pine, PATINA, 28)
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.74,
      y = 4.8 - (1.8 * Math.abs(x)) / 3.88
    b.box([x, (0.81 + y) / 2, -8.7], [0.046, y - 0.81, 0.081], pine, PATINA)
    if (i % 2 === 0) b.box([x, 1.753, -8.645], [0.068, 1.936, 0.059], shade, STEEL)
    b.box([x, 1.712, -8.602], [0.079, 0.079, 0.022], brass, GOLD, 0, [0, 0, PI / 4])
  }
  for (const y of [1.124, 1.71, 2.363, 2.94]) b.box([0, y, -8.71], [8.2, 0.027, 0.038], pine)
  b.box([0, 2.786, -8.614], [8.197, 0.114, 0.078], pine, PATINA)
  b.box([0, 2.731, -8.562], [8.18, 0.022, 0.033], brass, GOLD)
  for (const s of [-1, 1]) {
    const x = s * 2.2
    const path = Array.from({ length: 13 }, (_, i) => [
      x + s * 1.43 * Math.cos((i * PI) / 12),
      2.348 + 0.335 * Math.sin((i * PI) / 12),
      -8.613,
    ])
    b.curve(path, 0.019, brass, GOLD, 24)
  }
  fan(b, 0, 2.351, -8.559, 0.685, 0.318)
  b.box([0, 0.39, -8.6], [8, 0.79, 0.22], pale, WALL)
  b.box([0, 0.791, -8.55], [8, 0.08, 0.32], pine, PATINA)
  // Low masonry and soil behind the hedge.
  for (const s of [-1, 1]) {
    b.box([s * 3.4, 0.35, 0], [1.72, 0.7, 20], 0xa1673d, WALL)
    b.box([s * 3.4, 0.72, 0], [1.79, 0.059, 20], pale, WALL)
    b.box([s * 3.4, 0.749, 0], [1.58, 0.047, 20], 0x3c2f17, WOOD)
  }
}
function fan(b, x, y, z, rx, ry) {
  const path = Array.from({ length: 19 }, (_, i) => [
    x + rx * Math.cos((i * PI) / 18),
    y + ry * Math.sin((i * PI) / 18),
    z,
  ])
  b.curve(path, 0.035, brass, GOLD, 36, 8)
  for (let i = 1; i < 12; i++) {
    const a = (PI * i) / 12
    b.tube([x, y, z], [x + rx * Math.cos(a), y + ry * Math.sin(a), z], 0.011, brass, GOLD, 6)
  }
}
function arch(b) {
  // A thin measuring edge. Structural material thickens away from the cut.
  for (const s of [-1, 1]) {
    b.box([s * 2.342, 1.5, 0], [3.436, 3.0, 0.045], dark, WALL)
    b.box([s * 0.631, 1.1, 0], [0.022, 2.2, 0.002], brass, GOLD)
    b.box([s * 0.649, 1.1, 0], [0.032, 2.2, 0.035], pine, PATINA)
    b.box([s * 0.694, 1.1, 0], [0.071, 2.2, 0.08], peacock, PATINA)
    b.box([s * 0.724, 1.1, 0.05], [0.018, 2.2, 0.022], brass, GOLD)
    for (let i = 0; i < 8; i++) b.ball([s * 0.692, 0.13 + i * 0.28, 0.045], 0.012, brass, GOLD, 7)
    post(b, s * 0.922, 0.1, 1.11)
    post(b, s * 2.81, 0.07)
    for (const y of [0.08, 0.26, 0.726, 0.81, 2.31, 2.43, 2.87]) {
      b.box(
        [2.392 * s, y, 0.054],
        [3.11, 0.065, 0.115],
        y === 0.81 ? brass : pine,
        y === 0.81 ? GOLD : PATINA,
      )
    }
    for (const i of [0, 1]) {
      const x = s * (1.447 + i * 0.85)
      b.box([x, 1.573, 0.044], [0.832, 1.42, 0.046], peacock, PATINA)
      b.box([x, 1.573, 0.07], [0.715, 1.29, 0.024], spruce, PATINA)
      for (let j = 0; j < 12; j++) {
        b.box([x, 1.01 + 0.102 * j, 0.112], [0.678, 0.088, 0.039], pine, PATINA, 0, [-0.4, 0, 0])
      }
      for (let j = -1; j <= 1; j += 2)
        b.box([x + j * 0.372, 1.573, 0.071], [0.016, 1.33, 0.021], brass, GOLD)
      b.box([x, 0.5, 0.047], [0.736, 0.39, 0.054], pine, PATINA)
      b.box([x, 0.5, 0.079], [0.625, 0.26, 0.017], peacock, PATINA)
      b.box([x, 0.5, 0.097], [0.14, 0.14, 0.029], brass, GOLD, 0, [0, 0, PI / 4])
      b.box([x, 0.5, 0.119], [0.078, 0.078, 0.021], dark, PATINA, 0, [0, 0, PI / 4])
    }
    // Articulated wall sconce with a warm milk-glass shade.
    b.tube([s * 0.924, 1.711, 0.044], [s * 0.924, 1.711, 0.309], 0.033, brass, GOLD, 10)
    b.tube([s * 0.924, 1.62, 0.318], [s * 0.924, 1.82, 0.318], 0.025, brass, GOLD)
    b.vase(
      [s * 0.924, 1.81, 0.318],
      [
        [0.038, 0],
        [0.11, 0.033],
        [0.107, 0.079],
        [0.088, 0.087],
      ],
      brass,
      GOLD,
      12,
    )
    b.ball([s * 0.924, 1.95, 0.318], [0.111, 0.141, 0.111], 0xffbe60, LIGHT, 16)
    b.vase(
      [s * 0.924, 2.02, 0.318],
      [
        [0.127, 0],
        [0.126, 0.021],
        [0.069, 0.072],
        [0.027, 0.078],
        [0.015, 0.12],
        [0, 0.12],
      ],
      pine,
      PATINA,
      12,
    )
    b.ring([s * 0.924, 2.024, 0.318], 0.124, 0.012, brass, GOLD, reverse, 16)
  }
  b.box([0, 2.6, 0], [1.25, 0.8, 0.004], pine, PATINA)
  b.box([0, 2.237, 0.025], [1.7, 0.062, 0.081], brass, GOLD)
  b.box([0, 2.276, 0.058], [1.84, 0.041, 0.072], peacock, PATINA)
  b.box([0, 2.947, 0.035], [6.18, 0.128, 0.108], pine, PATINA)
  fan(b, 0, 2.285, 0.065, 0.817, 0.543)
  b.box([0, 2.318, 0.106], [0.51, 0.099, 0.041], pine, PATINA)
  b.tube([0, 2.397, 0.055], [0, 2.397, 0.116], 0.185, dark, PATINA, 40)
  b.ring([0, 2.397, 0.115], 0.181, 0.015, brass)
  sunburst(b, 0, 2.397, 0.122, 0.142, cream, 16)
}
function pot(b, x, z, r, glaze) {
  const h = r * 1.54
  b.contact(x, z, r * 0.536)
  b.vase(
    [x, 0, z],
    [
      [0.53, 0],
      [0.62, 0.054],
      [0.63, 0.12],
      [0.58, 0.16],
      [0.81, 0.41],
      [0.98, 0.97],
      [0.93, 1.24],
      [0.89, 1.3],
      [1.01, 1.32],
      [1.02, 1.48],
      [0.95, 1.53],
      [0.84, 1.52],
      [0.81, 1.3],
    ].map(([a, y]) => [a * r, y * r]),
    glaze,
    CERAMIC,
    20,
  )
  for (const y of [0.42, 1.23, 1.421]) {
    b.ring(
      [x, y * r, z],
      r * (y === 0.42 ? 0.812 : y === 1.23 ? 0.94 : 1.021),
      0.019 * r,
      y === 1.421 ? brass : cream,
      CERAMIC,
      reverse,
      20,
    )
  }
  const soil = h - 0.07
  b.tube([x, h - 0.15, z], [x, soil, z], 0.82 * r, 0x241b11, WALL, 20)
  const rnd = dice(Math.round(Math.abs(x * 52 + z * 17) * 4711))
  for (let i = 0; i < 11; i++) {
    const a = rnd(0, TWO),
      d = rnd(0.21, 0.72) * r
    b.ball(
      [x + d * Math.cos(a), soil + 0.002, z + d * Math.sin(a)],
      [r * 0.066, 0.009, r * 0.038],
      tint(0x674b35, rnd(0.21, 1.39)),
      WALL,
      6,
      [0, a * 0.51, 0],
    )
  }
  // A small hand-stamped glazed seal near the lip, facing the path.
  const th = -Math.sign(x) * rnd(0.34, 0.73)
  const dx = Math.sin(th),
    dz = Math.cos(th)
  const pos = (v, lift = 0) => [x + r * (1 + lift) * dx, 0.902 * r + v * r, z + r * (1 + lift) * dz]
  b.tube(pos(0, -0.083), pos(0, 0.015), r * 0.202, cream, CERAMIC, 18)
  b.tube(pos(0, 0.015), pos(0, 0.029), r * 0.162, pine, PATINA, 18)
  b.box(pos(0, 0.036), [0.113 * r, 0.113 * r, 0.015 * r], brass, GOLD, 0, [0, th, PI / 4])
  b.box(pos(0, 0.049), [0.061 * r, 0.061 * r, 0.016 * r], cream, CERAMIC, 0, [0, th, PI / 4])
  return h - 0.083
}

function tree(b, x, y, z, size, seed, turn, lod = 0) {
  const s = specimen(seed, lod)
  const c = Math.cos(turn),
    d = Math.sin(turn)
  for (const [data, k] of [
    [s.wood, WOOD],
    [s.leaves, LEAF],
    [s.fruit, SKIN],
  ]) {
    const { position: p, normal: n, color, uv, index } = data
    for (let i = 0; i < p.length; i += 3) {
      const u = p[i],
        v = p[i + 2],
        nu = n[i],
        nv = n[i + 2]
      p[i] = x + size * (u * c + v * d)
      p[i + 1] = y + p[i + 1] * size
      p[i + 2] = z + size * (v * c - u * d)
      n[i] = nu * c + nv * d
      n[i + 2] = nv * c - nu * d
    }
    b.sheet(p, n, color, uv, index, k)
  }
}
function plants(b, low) {
  let seed = 1
  const r = dice(178)
  for (const s of [-1, 1]) {
    for (const z of [4.14, 1.53, -1.59, -4.68, -7.57]) {
      const x = s * (1.934 + r(-0.09, 0.08))
      const y = pot(b, x, z, r(0.332, 0.429), z < 0 ? clay : mud)
      tree(b, x, y, z, r(1.14, 1.84), seed++, r(0, 6), !low && z === 1.53 ? 1 : 0)
      const a = x + s * 0.46
      const h = pot(b, a, z + 0.604, 0.249, pine)
      tree(b, a, h, z + 0.604, r(0.54, 0.86), seed++, r(0, 6))
    }
    for (const z of [-6.23, -3.24, -0.4, 2.71, 5.4]) {
      tree(b, s * 3.02, 0.735, z, r(1.91, 3.06), seed++, r(0, 6))
    }
  }
  for (const [x, size] of [
    [-1.18, 1.5],
    [1.254, 1.77],
    [0, 0.93],
  ]) {
    const y = pot(b, x, -7.86, 0.29, clay)
    tree(b, x, y, -7.86, size, seed++, r(0, 6))
  }
}
// Positive z faces the viewer. Both sign layouts use the very same panel.
export function sign(material, turn) {
  const b = new Mill()
  b.box([0, 0, -0.014], [0.18, 0.18, 0.022], 0x1a2c2e, PATINA, 0.006)
  b.box([0, 0, -0.003], [0.18, 0.18, 0.004], 0xfbe7ae, MARK)
  b.box([0, 0, -0.0015], [0.165, 0.165, 0.002], turn ? 0x074842 : 0x7a371d, MARK)
  const ink = 0xfff0bb
  const pen = (a, v) => b.box([a[0], a[1], -0.00025], [v[0], v[1], 0.0005], ink, MARK)
  if (turn) {
    pen([-0.036, -0.011], [0.021, 0.09])
    pen([-0.006, 0.024], [0.069, 0.021])
    for (const s of [-1, 1])
      b.box([0.032, 0.024 + s * 0.012, -0.00025], [0.052, 0.02, 0.0005], ink, MARK, 0, [
        0,
        0,
        -s * 0.69,
      ])
  } else {
    for (const d of [-1, 1]) pen([0, 0.027 * d], [0.099, 0.021])
  }
  return b.mesh(material)
}
export function house(material, low = false) {
  const group = new Group()
  const b = new Mill()
  ground(b)
  arch(b)
  roof(b)
  bay(b, low)
  for (const x of [-1.52, 0, 1.52]) {
    b.tube([x, 1.795, -3.235], [x, 3.13, -3.235], 0.008, brass, GOLD, 7)
    b.box([x, 1.8, -3.23], [0.16, 0.022, 0.027], pine, PATINA)
  }
  group.add(b.mesh(material))
  const flora = new Mill()
  const feet = []
  flora.contact = (x, z, r) => feet.push([x, z, r])
  group.userData.feet = feet
  plants(flora, low)
  undergrowth(flora, low)
  group.add(flora.mesh(material))
  return group
}
