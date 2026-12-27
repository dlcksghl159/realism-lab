/** The depot is in metres, +Y up. The first leg runs down −Z. */
export const world = { left: -8, right: 8, front: 15, back: -19, roof: 7.25 }
export const start = { x: 0.55, z: 11.5 }
export const origin = { x: -2.77, z: 7.8 }
export const target = { x: 3.66, z: -15.1 }
export const gates = [
  { x: 0.15, z: 3.55, half: 1.05, height: 2.38 },
  { x: -2.2, z: -9.25, half: 0.99, height: 2.35 },
]
export const trench = { front: -3.62, back: -5.57, side: 3.05 }
export const crates = [
  [-6.32, 12.21, 0.94, 1.13, 1.88],
  [-4.44, 12.05, 0.86, 1.26, 1.03],
  [4.44, 9.8, 1.2, 1.08, 1.33],
  [6.39, 10.08, 0.69, 1.44, 2.21],
  [5.83, 5.25, 1.42, 0.97, 1.58],
  [-5.91, 5.29, 1.32, 0.9, 1.17],
  [-6.14, 0.88, 1.12, 0.95, 1.22],
  [-4.34, 0.4, 0.64, 1.5, 1.93],
  [-6.27, -1.42, 0.99, 1.19, 1.77],
  [6.44, 1.2, 0.82, 1.37, 1.65],
  [6.96, -7.15, 0.84, 1.27, 0.89],
  [-5.6, -7.73, 1.63, 0.84, 1.83],
  [-6.11, -12.54, 1.02, 2.43, 1.32],
  [5.9, -11.56, 1.39, 1.35, 1.81],
  [-5.19, -17.82, 2.08, 0.78, 1.31],
  [0.95, -17.98, 1.27, 0.73, 0.81],
  [-1.49, -17.64, 0.91, 1.04, 1.98],
]
export const rails = [
  [-7.69, -2.35, -3.31],
  [1.9, 3.18, -3.31],
  [-7.69, -2.35, -5.9],
  [1.9, 3.18, -5.9],
]
export const supports = []
for (const x of [-7.53, 7.53])
  for (const z of [-17, -13, -9, -5, -1, 3, 7, 11, 14]) supports.push([x, z])
export function body(label, x, y, z, w, h, d) {
  return {
    label,
    min: [x - w * 0.5, y - h * 0.5, z - d * 0.5],
    max: [x + w * 0.5, y + h * 0.5, z + d * 0.5],
  }
}
const slabs = (label, low, high, back, front) =>
  body(label, 0.5 * (low + high), -0.31, 0.5 * (back + front), high - low, 0.62, front - back)
export const floors = [
  slabs('concrete', -8, 8, trench.front, 15),
  slabs('concrete', -8, 8, -19, trench.back),
  slabs('bridge', trench.side, 8, trench.back, trench.front),
]
export const structure = [
  body('east wall', 8.18, 3, 0, 0.36, 9, 42),
  body('west wall', -8.18, 3, 0, 0.36, 9, 42),
  body('front wall', 0, 3, 15.16, 18, 8, 0.32),
  body('rear wall', 0, 3, -19.16, 18, 8, 0.32),
  ...supports.map(([x, z]) => body('upright', x, 3.5, z, 0.66, 7, 0.544)),
  ...[-1, 1].flatMap((s) => {
    const z = s === 1 ? 15 : -19
    return [
      body('dock', 0, 1.63, z - s * 0.26, 4.782, 3.26, 0.58),
      ...[-7.57, -2.524, 2.524, 7.57].map((x) => body('upright', x, 3.5, z - s * 0.446, 0.55, 7, 0.83)),
    ]
  }),
]
export const divisions = []
for (const { x, z, half, height } of gates) {
  const l = x - half,
    r = x + half
  divisions.push(body('divider', (-8 + l) / 2, 3.5, z, 8 + l, 7, 0.83))
  divisions.push(body('divider', (8 + r) / 2, 3.5, z, 8 - r, 7, 0.83))
  divisions.push(body('header', x, (height + 7) / 2, z, half * 2, 7 - height, 0.938))
  for (const side of [-1, 1])
    divisions.push(body('jamb', x + side * (half + 0.108), height * 0.5, z, 0.216, height, 0.972))
}
export const bollards = [
  [2.95, 4.661],
  [-5, 14.256],
  [5.695, 14.29],
  [3.329, -18.485],
  [-6.751, -3.014],
]
export const props = [
  ...bollards.map(([x, z]) => body('bollards', x, 0.371, z, 0.73, 0.742, 0.25)),
  ...crates.map(([x, z, w, d, h]) => body('pallet', x, h * 0.5, z, 2 * w, h, 2 * d)),
  ...rails.map(([l, r, z]) => body('guard rail', (l + r) * 0.5, 0.505, z, r - l, 1.01, 0.122)),
  body('jump board', -3.111, 1.211, -3.218, 1.435, 0.644, 0.187),
  body('level board', 2.563, 1.211, -3.218, 1.39, 0.644, 0.187),
  body('bypass rail', 3.17, 0.505, -4.605, 0.12, 1.01, 2.68),
  body('infeed', (-8 + origin.x + 0.2) / 2, 0.393, origin.z, 8 + origin.x + 0.2, 0.786, 1.26),
  body('outfeed', (8 + target.x - 0.2) / 2, 0.393, target.z, 8 - target.x + 0.2, 0.786, 1.26),
  ...[
    [-1, origin],
    [1, target],
  ].flatMap(([s, loc]) => [
    body('terminal', s * 7.337, 1.594, loc.z, 1.37, 3.188, 2.693),
    body('incoming parcels', loc.x + s * 1.587, 1.034, loc.z, 2.472, 0.55, 0.948),
    ...[-1, 1].map((out) =>
      body('overhead panel', loc.x + s * 2.522, 2.536, loc.z + out * 1.007, 3.078, 0.915, 0.251),
    ),
  ]),
]
export const blocks = [...structure, ...divisions, ...props]
export const mainObstacles = [...blocks, ...floors, body('ceiling', 0, 7.15, 0, 17, 0.38, 41)]
// The camera sees higher trim and smaller projections than the wheel footprint.
export const controls = [
  [-3.93, 3.99, 1],
  [4.336, 3.99, 1],
  [5.244, 3.11, -1],
  [-6.264, -8.81, 1],
  [3.352, -9.69, -1],
  [-3.776, 14.88, -1],
]
export const fans = [
  [-5.457, 4.071],
  [2.865, -8.719],
  [4.91, 3.032],
  [-5.71, -9.786],
]
export const trim = [
  ...controls.flatMap(([x, z, s]) => [
    body('switch box', x, 1.737, z + 0.077 * s, 0.618, 1.001, 0.29),
    body('switch leads', x - 0.223 * s, 0.742, z + 0.029 * s, 0.853, 1.449, 0.155),
  ]),
  ...gates.flatMap(({ x, z, half, height }) => [
    ...[-1, 1].map((side) =>
      body('gate trim', x + side * (half + 0.197), height * 0.5, z, 0.484, height, 1.063),
    ),
    body('upper sheet', 0, 4.749, z, 16, 4.77, 1.206),
  ]),
  ...fans.map(([x, z]) => body('vent', x, 4.648, z, 1.561, 1.561, 0.823)),
]
export const hangers = [
  [-1, origin],
  [1, target],
].flatMap(([s, station]) =>
  [-1, 1].flatMap((u) =>
    [-1, 1].map((w) =>
      body(
        'panel hanger',
        station.x + s * 2.522 + w * 1.289,
        4.499,
        station.z + u * 1.007,
        0.054,
        3.325,
        0.054,
      ),
    ),
  ),
)
export const cameraObstacles = [...mainObstacles, ...trim, ...hangers]
export function grate(progress) {
  const g = gates[0]
  return body('shutter', g.x, g.height / 2 + progress * 2.53, g.z, g.half * 2, g.height, 0.12)
}
export function support(x, z) {
  return z <= trench.back || z >= trench.front || x >= trench.side
}
