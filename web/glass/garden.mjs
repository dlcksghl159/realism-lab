/** Three receding headlands and a terrace of folded foliage. All colors in Mill are linear. */
import { PI, TWO, LEAF, SKY, tint, mix, dice } from './mill.mjs'

// Distant layers are thin strips at different depths. They shift with the camera.
// The drawing is only intended for the bounded straight path inside the glasshouse.
function band(b, points, z, upper, lower) {
  const p = [],
    n = [],
    c = [],
    st = [],
    ids = []
  for (let i = 0; i < points.length; i++) {
    const [x, y, base, hue = 1] = points[i]
    p.push(x, y, z, x, base, z + 0.013)
    n.push(0, 0, 1, 0, 0, 1)
    st.push(i, 1, i, 0)
    c.push(upper.r * hue, upper.g * hue, upper.b * hue, lower.r, lower.g, lower.b)
    if (i) {
      const a = i * 2
      ids.push(a - 2, a - 1, a, a, a - 1, a + 1)
    }
  }
  b.sheet(p, n, c, st, ids, SKY)
}
function spire(b, x, y, z, height, color, random) {
  const p = [],
    n = [],
    c = [],
    st = [],
    ids = []
  for (let j = 0; j <= 9; j++) {
    const t = j / 9,
      y1 = y + height * t
    const radius = height * (0.019 + 0.097 * (1 - t * t) * Math.sin((0.22 + 0.78 * t) * PI))
    for (let i = 0; i < 8; i++) {
      const a = i * PI * 0.25 + j * 0.171
      const r = radius * random(0.6, 1.4)
      const d = (0.81 + 0.43 * Math.cos(a + 1.62)) * random(0.84, 1.22) * (0.67 + 0.24 * t)
      const col = tint(color, d)
      p.push(x + r * Math.sin(a), y1 + random(-0.045, 0.045) * height, z + r * Math.cos(a))
      n.push(Math.sin(a), 0, Math.cos(a))
      st.push(i / 8, t)
      c.push(col.r, col.g, col.b)
      if (j === 0) continue
      const m = j * 8 + i,
        k = j * 8 + ((i + 1) % 8)
      ids.push(m - 8, k - 8, m, m, k - 8, k)
    }
  }
  b.sheet(p, n, c, st, ids, SKY)
}

export function bay(b, low) {
  const r = dice(369)
  const hill = (x, band) => {
    let y = 0
    for (let k = 0; k < 7; k++) {
      y += Math.sin(Math.pow(2.04, k) * x * 0.32 + k * 1.951 + band * 5.78) * Math.pow(0.54, k)
    }
    return y
  }
  // Skylines get lighter, cooler and lower in contrast as they recede.
  for (const [k, d, y, a, light, dark] of [
    [0, 28, 3.39, 0.89, 0x8eafbf, 0xe6cdac],
    [1, 23, 2.81, 0.682, 0x598391, 0xa0b1a1],
    [2, 18.2, 1.46, 0.651, 0x386960, 0x729277],
  ]) {
    const path = Array.from({ length: 480 }, (_, i) => {
      const x = (i / 479 - 0.5) * 36
      return [x, y + a * hill(x, k) + 0.165 * Math.abs(x), -0.4, 0.985 + 0.035 * Math.sin(x * 2.5)]
    })
    band(b, path, -d, tint(light, 1.25), tint(dark, 1.25))
  }
  // A strip of water. Visible between the terraces from the higher camera.
  band(
    b,
    [
      [-14, 1.218, -0.35],
      [14, 1.218, -0.35],
    ],
    -17.9,
    tint(0xa6d4cd, 1.5),
    tint(0x509797, 1.02),
  )
  for (let i = 0; i < 86; i++) {
    const x = r(-6, 6)
    b.box(
      [x, r(0.714, 1.211), -17.82],
      [r(0.04, 0.32), r(0.003, 0.014), 0.009],
      tint(0xd7d38c, r(0.7, 2.8)),
      SKY,
    )
  }
  for (const sign of [-1, 1]) {
    const coast = (x) => 0.452 + Math.abs(x) * 0.24 + hill(x, sign + 5) * 0.226
    band(
      b,
      Array.from({ length: 190 }, (_, i) => {
        const x = sign * (i * 0.063 + 0.12)
        return [x, coast(x) + r(-0.024, 0.024), -0.21, r(0.92, 1.07)]
      }),
      -14.5,
      tint(0x818634, 1.19),
      tint(0x2c513a, 0.82),
    )
    for (let i = 0; i < (low ? 9 : 17); i++) {
      const x = sign * r(2.15, 8),
        z = r(-14.28, -12.22)
      const w = r(0.273, 0.62),
        h = r(0.252, 0.526),
        y = coast(x) - 0.092
      b.box([x, y, z], [w, h, 0.32], mix(0xcca87a, 0xffdaa3, r()), SKY)
      for (const s of [-1, 1])
        b.box(
          [x, y + h * 0.5 + 0.037, z + s * 0.085],
          [w + 0.066, 0.065, 0.215],
          tint(0xb34f2c, s > 0 ? 0.89 : 1.08),
          SKY,
          0,
          [s * 0.355, 0, 0],
        )
      for (let j = -1; j <= 1; j++) {
        b.box([x + j * w * 0.313, y + h * 0.207, z + 0.161], [0.03, 0.068, 0.008], 0x254638, SKY)
      }
    }
    for (let i = 0; i < (low ? 8 : 19); i++) {
      const x = sign * r(1.52, 7.4)
      spire(b, x, coast(x) - 0.39, r(-13.21, -10.3), r(0.65, 1.59), mix(0x315e3c, 0x629253, r()), r)
    }
  }
}

// Each blade follows a bent midrib with two separate faces at the crease.
// The light moves from the pale center to darker edges over the arc.
function clump(b, x, y, z, size, seed, low) {
  const rand = dice(seed)
  const p = [],
    n = [],
    c = [],
    st = [],
    indices = []
  for (let j = 0; j < (low ? 8 : 16); j++) {
    const a = j * 2.39996 + rand(-0.33, 0.33),
      s = Math.sin(a),
      d = Math.cos(a)
    const span = rand(0.34, 0.82) * size
    const reach = rand(0.22, 0.91) * size
    const bend = rand(0.22, 0.95) * size
    const leaf = tint(mix(0x18593c, 0x6e9b32, rand()), rand(0.62, 1.1))
    const half = rand(0.032, 0.121) * size
    const count = low ? 4 : 7
    const offset = rand(-0.106, 0.106) * size
    const yaw = rand(-0.69, 0.64)
    for (let k = 0; k <= count; k++) {
      const t = k / count
      const l = span * (0.058 + t * (0.51 + 0.43 * t))
      const h = reach * (1.52 * t - 0.52 * t * t) - bend * t * t * t * 0.74
      const width = half * Math.pow(Math.sin(t * PI), 0.64) * (1 - 0.41 * t)
      const twist = yaw * Math.sin(t * 2)
      const normL = span * (0.51 + 0.86 * t)
      const normY = reach * (1.52 - 1.04 * t) - 2.22 * bend * t * t
      for (const side of [-1, 0, 1]) {
        const cross = width * side
        const tilt = twist - 0.238 * side
        const height = h + cross * tilt
        const dx = -normY * d + normL * s * tilt,
          dz = -normY * s - normL * d * tilt
        const length = Math.hypot(dx, normL, dz)
        const shade = (0.46 + 0.67 * t) * (side === 0 ? 1.28 : 0.91)
        const size = p.length / 3
        p.push(x + d * l - s * (cross + offset), y + height, z + s * l + d * (cross + offset))
        n.push(dx / length, normL / length, dz / length)
        st.push(0.5 + 0.5 * side, t)
        c.push(leaf.r * shade, leaf.g * shade, leaf.b * shade)
        if (k && side !== -1) indices.push(size - 4, size - 3, size, size - 4, size, size - 1)
      }
    }
  }
  b.sheet(p, n, c, st, indices, LEAF)
}

export function undergrowth(b, low) {
  const r = dice(4122)
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 38; j++) {
      const x = sign * r(2.685, 3.36),
        z = 5.82 - j * 0.352 + r(-0.071, 0.071)
      clump(b, x, 0.737, z, r(0.52, 1.31), 3100 + j + 300 * sign, low)
    }
  }
  for (let j = 0; j < 14; j++) {
    clump(b, -3.72 + j * 0.57, 0.791, -8.4, r(0.285, 0.78), 820 + j, low)
  }
}
