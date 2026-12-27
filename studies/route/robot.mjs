import { field, p, H } from './forge.mjs'
const orange = field(0xf75d17, 0.356, 0.165)
const dark = field(0x893112, 0.431, 0.22)
const shell = field(0xffb126, 0.321, 0.158)
const screen = field(0x172326, 0.143, 0.471)
const rubber = field(0x27292b, 0.72, 0.02)
const rear = field(0xff3215, 0.215, 0.071, 6.3)
const lens = field(0x6de8fe, 0.206, 0.23, 3.39)

export function robot(k) {
  const { zone, box, at, mark, cylinder, ring, bar, hose } = k
  // Reuse the complete tyre and hub on each axle. +X faces outward.
  zone('wheel', true)
  cylinder(p.rubber, 0, 0, 0, 0.148, 0.098, 0, 36)
  for (const s of [-1, 1]) {
    cylinder(rubber, s * 0.049, 0, 0, 0.127, 0.011, 0, 36)
    ring(p.rubber, s * 0.037, 0, 0, 0.118, 0.026, 0, 36, 8)
    ring(p.edge, s * 0.055, 0, 0, 0.086, 0.012, 0, 32)
  }
  for (let i = 0; i < 26; i++) {
    const a = (2 * Math.PI * i) / 26
    at(0, 0, 0, [a, 0, 0], () => {
      for (const s of [-1, 1])
        box(rubber, s * 0.025, 0.147, 0, 0.053, 0.018, 0.019, 0, 0, [0, s * 0.253, s * -0.08])
    })
  }
  cylinder(p.iron, 0.056, 0, 0, 0.079, 0.023, 0, 28)
  cylinder(shell, 0.068, 0, 0, 0.067, 0.012, 0, 28)
  cylinder(p.edge, 0.077, 0, 0, 0.032, 0.017, 0, 16)
  cylinder(p.black, 0.087, 0, 0, 0.021, 0.008, 0, 8)
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 3
    cylinder(p.iron, 0.076, 0.051 * Math.cos(a), 0.051 * Math.sin(a), 0.008, 0.009, 0, 6)
  }
  zone('axle', true)
  box(p.iron, 0, 0.17, 0, 0.435, 0.146, 0.449, 0.048, -2)
  box(p.black, 0, 0.103, 0, 0.374, 0.072, 0.356, 0.029)
  for (const s of [-1, 1]) {
    cylinder(p.edge, 0, 0.155, s * 0.169, 0.049, 0.59, 0, 16)
    cylinder(p.slate, 0, 0.155, s * 0.169, 0.077, 0.454, 0, 16)
    for (const d of [-1, 1]) {
      const x = s * 0.199,
        z = d * 0.197
      cylinder(p.steel, x, 0.277, z, 0.026, 0.247, 1, 16)
      cylinder(dark, x, 0.228, z, 0.034, 0.094)
      const spiral = Array.from({ length: 45 }, (_, j) => {
        const a = j * Math.PI * 0.25
        return [x + 0.043 * Math.cos(a), 0.239 + j * 0.0034, z + 0.043 * Math.sin(a)]
      })
      hose(p.gold, spiral, 0.0072, 60)
    }
    box(p.edge, s * 0.21, 0.28, 0, 0.079, 0.116, 0.242, 0.019)
  }
  // Sprung shell. Its pivot is 39 cm above the road.
  zone('shell', true)
  box(p.black, 0, -0.045, 0, 0.523, 0.154, 0.588, 0.044, -2)
  box(orange, 0, 0.068, 0, 0.636, 0.178, 0.686, 0.061, -3)
  box(dark, 0, 0.087, 0, 0.64, 0.048, 0.69, 0.019, -2)
  box(orange, 0, 0.169, 0, 0.664, 0.167, 0.692, 0.057, -3)
  box(p.cream, 0, 0.259, 0, 0.628, 0.113, 0.656, 0.033, -2)
  box(p.iron, 0, 0.313, 0, 0.656, 0.066, 0.651, 0.022, -2)
  box(shell, 0, 0.356, 0, 0.669, 0.056, 0.665, 0.021, -2)
  box(p.black, 0, 0.383, 0, 0.582, 0.023, 0.511, 0.009)
  for (let i = 0; i < 8; i++) box(p.slate, 0, 0.397, (i - 3.5) * 0.06, 0.565, 0.01, 0.039, 0.004)
  // Forward optical pod.
  box(p.black, 0, 0.156, -0.34, 0.504, 0.187, 0.087, 0.04, -3)
  box(screen, 0, 0.162, -0.384, 0.461, 0.144, 0.041, 0.015, -2)
  for (const s of [-1, 1]) {
    cylinder(p.slate, s * 0.139, 0.161, -0.41, 0.062, 0.02, 2, 32)
    cylinder(p.black, s * 0.139, 0.161, -0.425, 0.052, 0.019, 2, 32)
    ring(lens, s * 0.139, 0.161, -0.439, 0.038, 0.0063, 2, 32)
    cylinder(screen, s * 0.139, 0.161, -0.435, 0.032, 0.015, 2, 32)
    cylinder(lens, s * 0.15, 0.177, -0.444, 0.008, 0.005, 2, 12)
    box(p.cold, s * 0.208, 0.01, -0.337, 0.106, 0.038, 0.021, 0.009)
    box(p.rubber, s * 0.147, -0.049, -0.309, 0.247, 0.079, 0.104, 0.021)
  }
  mark('logo', p.paper, 0, 0.149, -0.418, 0.083, 0.079, [0, Math.PI, 0])
  // Rear transom, lens, dampers and service stencil.
  box(p.black, 0, 0.122, 0.342, 0.48, 0.191, 0.077, 0.027, -2)
  box(orange, 0, 0.122, 0.38, 0.443, 0.154, 0.016, 0.007)
  box(p.paper, -0.115, 0.119, 0.394, 0.144, 0.148, 0.017, 0.006)
  mark('07', p.black, -0.115, 0.118, 0.404, 0.114, 0.103)
  for (let i = 0; i < 5; i++) box(p.iron, 0.097, 0.073 + i * 0.022, 0.395, 0.171, 0.014, 0.018, 0.005)
  box(p.iron, 0, -0.021, 0.319, 0.469, 0.115, 0.11, 0.032, -2)
  box(shell, 0, -0.016, 0.379, 0.431, 0.071, 0.019, 0.008)
  for (let i = 0; i < 6; i++)
    box(p.black, (i - 2.5) * 0.069, -0.016, 0.392, 0.034, 0.075, 0.009, 0, 0, [0, 0, -0.43])
  for (const s of [-1, 1]) {
    box(p.rubber, s * 0.259, 0.125, 0.328, 0.071, 0.2, 0.064, 0.02)
    box(rear, s * 0.26, 0.145, 0.367, 0.042, 0.114, 0.027, 0.011, -2)
    box(p.cream, s * 0.26, 0.066, 0.366, 0.045, 0.029, 0.023, 0.008)
    for (const d of [-1, 1]) {
      cylinder(p.steel, s * 0.207, 0.12 + d * 0.059, 0.397, 0.009, 0.015, 2, 8)
      box(p.iron, s * 0.317, 0.044, d * 0.214, 0.052, 0.108, 0.16, 0.021)
      for (const u of [-1, 1])
        cylinder(p.steel, s * 0.341, 0.041, d * 0.214 + u * 0.044, 0.011, 0.015, 0, 8)
      box(p.gold, s * 0.305, 0.394, d * 0.202, 0.049, 0.079, 0.124, 0.011)
      box(p.black, s * 0.281, 0.393, d * 0.202, 0.016, 0.056, 0.116, 0.007)
    }
    box(shell, s * 0.318, 0.169, 0, 0.064, 0.142, 0.34, 0.025)
    box(p.black, s * 0.352, 0.164, 0, 0.027, 0.098, 0.265, 0.012)
    mark('R-07', p.cream, s * 0.368, 0.168, 0, 0.168, 0.056, [0, s * H, 0])
    for (let j = 0; j < 3; j++) {
      box(p.black, s * 0.323, 0.25, (j - 1) * 0.083, 0.021, 0.053, 0.042, 0.006)
      box(p.go, s * 0.336, 0.25, (j - 1) * 0.083, 0.008, 0.032, 0.025, 0.003)
    }
    const a = s * 0.289
    hose(
      p.black,
      [
        [a, 0.109, 0.215],
        [s * 0.341, 0.11, 0.239],
        [s * 0.36, 0.212, 0.223],
        [s * 0.33, 0.29, 0.222],
        [a, 0.307, 0.221],
      ],
      0.014,
    )
    cylinder(p.iron, s * 0.271, 0.401, 0.271, 0.044, 0.041)
    cylinder(s === 1 ? p.lamp : p.cold, s * 0.271, 0.431, 0.271, 0.031, 0.035)
  }
}
