import { V, TAU, tone, rgb, mix, blend, rng, smooth, clamp } from './form.mjs'

// Keep the rows attached to the head as it turns. The density changes
// along the crown. The last few millimetres of a vane catch most light.
export function groom(f) {
  for (let j = 0; j < f.pos.length; j += 3) {
    const x = f.pos[j],
      y = f.pos[j + 1],
      z = Math.abs(f.pos[j + 2])
    const k = (j * 4) / 3,
      t = f.ink[k],
      id = f.ink[k + 1]
    const c = V(...f.col.slice(j, j + 3))
    const p = Math.hypot((x + 15.25) * 0.91, y - 77.27)
    const mask = smooth(8, 14, z) * (1 - smooth(4.05, 6.18, p + Math.sin(id * 57) * 0.36))
    if (t === 5) {
      const stripe = (x + 8) * (0.96 + 0.018 * (y - 84)) - 0.22 * (y - 80) - 0.074 * z
      const waves = 0.32 * Math.sin(y * 0.62 + z * 0.14) + 0.21 * Math.sin(x * 0.77 + z * 0.6)
      const bar = 0.5 + 0.5 * Math.cos((TAU * (stripe + waves)) / 3.2 + (id - 0.5) * 1.55)
      f.ink[k + 2] = 1.01 + smooth(0.17, 1, bar) * smooth(77, 81, y)
      c.multiplyScalar(0.48 + 0.83 * bar)
    }
    if (x < -14 && y > 70 && y < 82) {
      const line = 74.73 - 0.11 * (x + 21)
      const join = Math.abs(y - line)
      const v = smooth(11, 21, -x) * (1 - smooth(1.33, 2.62, join + 0.21 * Math.sin(id * 88)))
      c.lerp(rgb(0x140f1a), v * 0.98)
      const rust =
        (1 - smooth(1.74, 2.88, Math.abs(y - 77.6))) * smooth(21, 26, -x) * (1 - smooth(10, 15, z))
      c.lerp(blend(0x2a180e, 0xae5a10, id), rust * 0.91)
      const spot =
        (1 - smooth(0.54, 1.39, Math.abs(y - 77.1))) *
        (1 - smooth(0.55, 2.45, Math.abs(x + 21.5))) *
        smooth(8, 12, z)
      c.lerp(blend(0x514635, 0xd1ba95, id), spot * 0.83)
    }
    c.multiplyScalar(1 - 0.36 * mask)
    f.col[j] = c.x
    f.col[j + 1] = c.y
    f.col[j + 2] = c.z
  }
}

export function gape(f, shape, side) {
  const point = (u, v) => {
    const a = (0.036 + u * 1.097) * side
    const gap = 74.83 - 1.31 * u + 0.09 * Math.sin(u * 6.7)
    const width =
      (0.92 * (0.32 + 0.68 * (1 - u)) + 0.44 * Math.sin(Math.PI * u)) *
      (0.037 + 0.963 * smooth(0.222, 0.429, u))
    const y = gap + width * v
    const raise =
      1.01 +
      1.044 * Math.sin(Math.PI * u) -
      1.25 * v * v * smooth(0.18, 0.38, u) +
      0.083 * Math.cos(u * 19) * v
    const { p, n } = shape(a, y, raise)
    const front = 1 - smooth(0.02, 0.43, u)
    p.y = y
    p.x -= 3.14 * front
    p.z *= 1 - 0.682 * front
    return { p, n }
  }
  f.grid(
    42,
    10,
    (u, v) => {
      const t = v * 2 - 1
      const { p, n } = point(u, t)
      const line = smooth(0.63, 0.82, v) * (1 - smooth(0.82, 0.96, v))
      const warm = 1 - smooth(0.005, 0.095, Math.abs(t + 0.16 - 0.08 * Math.cos(6 * u)))
      const color = blend(0x130e12, 0x655747, line * 0.63)
      color.lerp(rgb(0xac542b), warm * smooth(0.29, 0.76, u))
      color.lerp(blend(0x161820, 0x393847, v), 1 - smooth(0.02, 0.4, u))
      n.y += t * 0.4
      f.put(p, n.normalize(), color, u, v, 6, 0.34, 0.04, 0.79)
    },
    side < 0,
  )
  // A continuous lip extends from the upper mandible to the cheek.
  const rail = []
  for (let j = 0; j <= 13; j++) {
    const t = j / 13
    const { p } = point(t, -0.17)
    rail.push([...p.toArray(), 0.016 + 0.124 * smooth(0.22, 0.69, t) * (1 - smooth(0.9, 1, t))])
  }
  f.tube(rail, 0x92462a, 8, 29, 6, 0.47)
}

export function orbital(f, spot, side) {
  const random = rng(side > 0 ? 998014 : 501632)
  for (let i = 0; i < 410; i++) {
    const a = random(0, TAU),
      d = random(0.018, 0.061)
    const root = random(1.18, 1.72)
    const r = random(1.016, 1.45)
    const top = Math.sin(a),
      warm = top < -0.22
    const bend = random(-0.113, 0.113) + 0.26 * top
    const tint = blend(0x060e16, warm ? 0xa64f28 : 0x054863, random(0, 0.79))
    const seed = random()
    f.grid(1, 2, (u, v) => {
      const radius = mix(root, r, v)
      const theta = a + v * bend + (u - 0.5) * (1 - v * 0.97) * d
      const depth =
        0.69 + 0.49 * seed + 0.13 * Math.sin(a * 9) - 3.7 * (radius - 1.12) ** 2 - 1.16 * (1 - v) ** 2
      const { p, n } = spot(theta, radius, depth)
      f.put(p, n, tone(tint, 0.42 + v * 0.81), u, v, 2, seed, 0.04, 0.88)
    })
  }
}
