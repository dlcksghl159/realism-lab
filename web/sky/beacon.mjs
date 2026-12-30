import { seed, tint } from './paper.mjs'
const tau = 2 * Math.PI
const vermilion = 'b43a42',
  pink = 'fb8860',
  iron = '252640',
  linen = 'e5af8c',
  slate = '46405b'
export function beacon(m) {
  const { tube, brick, quad, tri } = m
  const x = 18.2,
    z = 47
  const drum = (lo, hi, r, R, col, n = 20) => tube(x, lo, z, r, R, hi - lo, col, n, 0.01)
  const rng = seed(2410)
  const at = (a, d, h) => [x + Math.sin(a) * d, h, z + Math.cos(a) * d]
  for (let j = 0; j < 100; j++) {
    const a = rng(0, tau),
      d = rng(3, 9.5)
    const [u, , v] = at(a, d, 0),
      b = rng(1.5, 3.6)
    const t = (10 - d) * 0.62 + rng(0.2, 1.6)
    tube(u, -16, v, b, b * rng(0.28, 0.8), t, rng() > 0.65 ? '785963' : '493955', 6, a)
  }
  drum(-15, -9.94, 8, 6, '52435c')
  drum(-10, -9.25, 6.23, 6.19, '4a3c52')
  drum(-9.25, -8.84, 6.16, 5.72, 'd09271')
  drum(-8.84, -8.18, 3.5, 3.28, slate)
  drum(-8.2, -7.42, 3.04, 2.99, iron)
  // Painted cast iron shells. Narrower at each band.
  const radius = (h) => 2.32 - (h + 7.4) * 0.056
  for (let i = 0; i < 5; i++) {
    const lo = -7.42 + 2.42 * i
    const col = i % 2 ? 'd4a588' : vermilion
    drum(lo, lo + 2.42, radius(lo), radius(lo + 2.42), col)
    drum(lo - 0.03, lo + 0.05, radius(lo) + 0.05, radius(lo) + 0.05, tint(col, 0.7))
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6
      const [u, , v] = at(a, radius(lo + 1.19) + 0.01, 0)
      // A recessed port with its bright lintel.
      const pt = (dx, dy, d) => [
        u + dx * Math.cos(a) + d * Math.sin(a),
        lo + 1.18 + dy,
        v - dx * Math.sin(a) + d * Math.cos(a),
      ]
      function pane(w, h, d, col, y = 0) {
        quad(pt(-w, -h + y, d), pt(w, -h + y, d), pt(w, h + y, d), pt(-w, h + y, d), col)
      }
      pane(0.28, 0.54, 0.05, '5a3e4c')
      pane(0.18, 0.46, 0.065, j % 3 === 1 ? 'ffd279' : iron)
      pane(0.33, 0.064, 0.088, 'f5ba73', 0.59)
    }
  }
  drum(4.68, 5.26, 1.68, 2.48, iron)
  drum(5.26, 5.45, 2.7, 2.7, vermilion)
  drum(5.45, 5.59, 2.72, 2.7, 'ffab61')
  drum(5.59, 6.18, 1.51, 1.43, vermilion)
  drum(6.18, 6.37, 1.71, 1.68, iron)
  drum(6.37, 8.41, 1.23, 1.23, '754857')
  drum(6.85, 8.26, 1.37, 1.37, 'ffc56b')
  drum(7.13, 8.01, 1.38, 1.38, 'fff4be')
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    const [u, , v] = at(a, 1.37, 0)
    brick(u, 6.25, v, 0.127, 2.18, 0.127, iron)
  }
  for (let i = 0; i < 25; i++) {
    const a = (i * tau) / 25,
      b = ((i + 1) * tau) / 25
    const [u, , v] = at(a, 2.48, 0)
    brick(u, 5.54, v, 0.076, 1.06, 0.076, '49273e')
    for (const h of [6.07, 6.54])
      quad(at(a, 2.49, h), at(a, 2.49, h + 0.077), at(b, 2.49, h + 0.077), at(b, 2.49, h), iron)
  }
  drum(8.38, 8.62, 1.76, 1.79, iron)
  drum(8.62, 8.78, 1.86, 1.8, pink)
  drum(8.78, 9.88, 1.8, 0.24, '9d2f44')
  drum(9.88, 10.29, 0.24, 0.24, iron)
  drum(10.29, 10.58, 0.36, 0.26, 'e28542')
  drum(10.58, 11.77, 0.14, 0.061, iron)
  const p = (dx, y, dz = 0) => [x + dx, y, z + dz]
  tri(p(0, 11.75), p(0, 10.87), p(2.15, 11.52, -0.3), 'eb4c3e', pink, 'b83648')
  tri(p(0, 11.52), p(0, 11.34), p(1.86, 11.47, -0.32), 'ffe2a9')
  // Tool shed and steps at the foot.
  brick(x - 3.48, -8.84, z, 3.4, 2.7, 3.07, linen)
  brick(x - 3.53, -6.19, z, 4.07, 0.38, 3.48, iron, slate)
  for (const dx of [-4.3, -3.14]) {
    brick(x + dx, -7.91, z - 1.58, 0.61, 0.89, 0.07, iron)
    brick(x + dx, -7.86, z - 1.67, 0.48, 0.64, 0.06, 'ffc574')
  }
  for (let i = 0; i < 10; i++)
    brick(x + 1.87, -10.96 + 0.22 * i, z - 7.52 + i * 0.28, 2.45, 0.24, 0.31, slate, linen)
  // A breakwater. A warm rim separates it from its reflection.
  brick(37.5, -16, 47.62, 28, 2.09, 2.28, '503956')
  brick(37.5, -13.91, 47.62, 28.2, 0.22, 2.48, 'b66858', linen)
  for (let i = 0; i < 12; i++) {
    const s = 24.9 + 2.31 * i
    brick(s, -15.99, 46.33, 0.67, 2.7, 0.82, '372c47')
    brick(s, -13.3, 46.33, 0.78, 0.17, 0.92, 'da916d')
  }
}
