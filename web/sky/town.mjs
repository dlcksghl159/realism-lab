import { mix, seed, tint } from './paper.mjs'
const tau = Math.PI * 2
const slate = '35324e',
  rail = '282942'
const walls = ['c8a995', 'cf7964', 'd69165', 'bc9774', 'cac0b8', '698399', 'b89288', 'd9a98b']
const roofs = ['78334b', '333a54', 'b54646', '9e4454', '395170', '564365', '315464', '895067']
function tree(m, r, x, y, z, h) {
  const color = ['28404d', '473459', '264555', '353350', '57354e'][Math.floor(r(0, 5))]
  m.tube(x, y, z, 0.14, 0.09, h * 0.58, '4a3445', 5)
  const needle = r() < 0.45
  if (needle) {
    for (let j = 0; j < 3; j++)
      m.tube(
        x,
        y + h * (0.26 + 0.17 * j),
        z,
        h * (0.22 - 0.035 * j),
        0,
        h * (0.48 - 0.035 * j),
        tint(color, 1 + j * 0.07),
        6,
        j,
      )
  } else {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5,
        b = h * r(0.13, 0.225),
        H = y + h * r(0.58, 0.77)
      const X = x + Math.cos(a) * b * 0.78,
        Z = z + Math.sin(a) * b * 0.78
      const c = tint(color, r(0.91, 1.21))
      m.tube(X, H - b * 0.82, Z, 0.12, b, 1.05 * b, c, 6, a)
      m.tube(X, H + 0.23 * b, Z, b, b * 0.43, b * 0.76, c, 6, a)
    }
  }
}

// Gabled plaster houses. Sloped roofs have a separate eave, ridge and ceramic courses.
function home(m, r, x, y, z, w, d, h, near) {
  const { brick, quad, tri } = m
  const wall = walls[Math.floor(r(0, walls.length))]
  const roof = roofs[Math.floor(r(0, roofs.length))]
  const accent = mix(roof, 'ffb861', 0.44)
  const eave = y + h
  const dx = w * 0.5 + 0.32,
    dz = d * 0.5 + 0.36
  const crown = eave + r(0.23, 0.385) * d
  brick(x, y, z, w, h, d, wall, slate, tint(wall, 0.71), mix(wall, 'ffbf62', 0.48))
  const pt = (b, t, s, add = 0) => [x + b * dx, crown + (eave - crown) * t + add, z + s * t * dz]
  for (const s of [-1, 1]) {
    const clay = tint(roof, s === -1 ? 0.96 : 1.23)
    quad(pt(-1, 0, s), pt(1, 0, s), pt(1, 1, s), pt(-1, 1, s), clay)
    quad(pt(-1, 1, s, -0.19), pt(1, 1, s, -0.19), pt(1, 1, s), pt(-1, 1, s), rail)
    const side = tint(wall, s === 1 ? 1.04 : 0.7)
    tri(
      [x + s * w * 0.5, eave, z - d * 0.5],
      [x + s * w * 0.5, eave, z + d * 0.5],
      [x + s * w * 0.5, crown, z],
      side,
      side,
      slate,
    )
    if (near) {
      for (let j = 1; j <= 6; j++) {
        const t = j / 6
        quad(
          pt(-1, t, s, 0.012),
          pt(1, t, s, 0.012),
          pt(1, t - 0.04, s, 0.012),
          pt(-1, t - 0.04, s, 0.012),
          tint(clay, 0.78),
        )
      }
      for (let j = 0; j <= 9; j++) {
        const b = j / 5 - 0.9
        quad(
          pt(b, 0, s, 0.018),
          pt(b + 0.029, 0, s, 0.018),
          pt(b + 0.029, 1, s, 0.018),
          pt(b, 1, s, 0.018),
          tint(clay, 1.26),
        )
      }
    }
  }
  brick(x, crown, z, w + 1, 0.14, 0.19, accent)
  const levels = Math.max(1, Math.floor(h / 2.6))
  for (let l = 0; l < levels; l++) {
    const y0 = eave - 1.96 - l * 2.6
    for (const k of [-1, 0, 1]) {
      const cx = x + k * w * 0.294,
        f = z - d / 2 - 0.03
      const color = r() < 0.36 ? 'ffc66f' : '3f354e'
      if (near) {
        brick(cx, y0 - 0.13, f, w * 0.179, 1.19, 0.064, slate)
        brick(cx, y0, f - 0.068, w * 0.142, 0.92, 0.06, color)
        brick(cx, y0 - 0.14, f - 0.07, w * 0.192, 0.1, 0.17, mix(roof, wall, 0.58))
        brick(cx, y0, f - 0.1, 0.049, 0.93, 0.086, '593841')
      } else {
        const slot = w * 0.067
        quad(
          [cx - slot, y0, f],
          [cx + slot, y0, f],
          [cx + slot, y0 + 0.87, f],
          [cx - slot, y0 + 0.87, f],
          color,
        )
      }
    }
    if (l < 3)
      for (const s of [-1, 1]) {
        const side = x + w * s * 0.5 + s * 0.04
        for (const j of [-1, 1]) {
          const a = z + j * d * 0.23
          quad(
            [side, y0, a - 0.4],
            [side, y0 + 0.87, a - 0.4],
            [side, y0 + 0.87, a + 0.4],
            [side, y0, a + 0.4],
            r() > 0.75 ? 'ffbf69' : rail,
          )
        }
      }
  }
  if (near || r() < 0.5) {
    const c = x + w * 0.28
    brick(c, crown - 0.7, z - 0.48, 0.57, 1.41, 0.63, mix(wall, '7a3940', 0.56))
    brick(c, crown + 0.62, z - 0.48, 0.78, 0.25, 0.84, rail)
  }
  if (near) {
    for (let i = 1; i < Math.floor(h / 0.23); i++) {
      const cy = y + 0.23 * i
      const v = z - d / 2 - 0.014
      quad(
        [x - w / 2, cy, v],
        [x + w / 2, cy, v],
        [x + w / 2, cy + 0.034, v],
        [x - w / 2, cy + 0.034, v],
        tint(wall, 0.78),
      )
    }
    brick(x, eave - 0.42, z - d / 2 - 0.05, w, 0.27, 0.12, tint(wall, 0.56))
    for (const s of [-1, 1]) brick(x + s * w * 0.47, y, z - d / 2 - 0.07, 0.18, h, 0.17, slate)
  }
}

function row(m, r, x0, z0, n, dx, dz, y0, step, w, near = false) {
  const { brick, tube } = m
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx,
      z = z0 + i * dz
    const y = Math.max(-14.76, y0 + i * step + Math.sin(i * 0.97) * 0.84)
    const R = w * r(0.39, 0.47)
    const h = r(3.61, 6.33)
    const col = r() < 0.5 ? '514462' : '423852'
    brick(x, -16, z, w * 1.016, 16 + y, w * 1.14, col, '65516a')
    if (i % 4 === 1) tree(m, r, x, y, z, R * 2.62)
    else home(m, r, x, y, z, R * 1.81, R * 1.69, h, near)
    for (let j = 0; j < 3; j++) {
      const u = x + w * r(-0.42, 0.42),
        v = z + w * r(0.24, 0.65)
      const rock = r(1, 2.4)
      tube(
        u,
        -16,
        v,
        rock,
        0.2,
        Math.max(1, 15 + y) * r(0.6, 1.2),
        r() < 0.5 ? '675068' : '493e57',
        5,
        r(),
      )
    }
  }
}

export function terraces(m) {
  const r = seed(914)
  // Shelves climbing away from the beach on the two sides.
  for (let j = 0; j < 4; j++) {
    row(m, r, -109, 80 - j * 7, 15 - j, 6.55, -2.25, -11 + j * 3.3, -0.125, 7.38)
    row(m, r, 67, 25 + j * 7, 8, 4.8, -6.07, -12 + j * 2.7, 0.5, 7.94)
  }
  row(m, r, -51, 56, 9, 6.06, -2.07, -9.5, -0.5, 6.16)
  row(m, r, -49, 49, 8, 6, -2.43, -6.18, -0.82, 6.32)
  row(m, r, -45, 41, 8, 6, -2.43, -3.11, -0.91, 6.27, true)
  row(m, r, -43, 32, 6, 6.13, -2.54, -1.26, -0.61, 6.29, true)
  row(m, r, -43, 24, 6, 6.15, -2.23, -0.81, -0.36, 6.53, true)
  row(m, r, -47, 16, 6, 6.28, -2.2, 0.71, -0.31, 6.38, true)
  row(m, r, 46, 48, 7, 1.23, -6.62, -12, 0.39, 6.98)
  row(m, r, 38, 39, 6, 1.27, -6.68, -13.25, 0.18, 6.93)
  row(m, r, 28, 20, 5, 1.78, -6.18, -10.61, 0.69, 6.8, true)
  row(m, r, 21, 17, 5, 0.82, -5.82, -8.92, 1.34, 6.15, true)
  row(m, r, 14, 12, 3, 0.51, -6.37, -6.81, 1.6, 6.62, true)
}
