/** Compare area calibration with a different sample grid and with moving, minified cards.
 * Deterministic CPU texture model, linear values, a single fragment sample and no TAA.
 */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { cutoutMips, coverage } from '../../skills/realism-lab/scripts/cutout.mjs'
import { sprig } from '../../web/line/sprig.mjs'

const N = 128,
  cut = 128
const round = (n) => +n.toFixed(7)
const make = (f) =>
  Uint8Array.from({ length: N * N }, (_, i) =>
    f(((i % N) + 0.5) / N, (Math.floor(i / N) + 0.5) / N) ? 255 : 0,
  )
const patterns = {
  orchard: sprig(N).mask,
  twigs: make(
    (x, y) =>
      Math.abs(y - 0.5) < 0.033 ||
      Math.abs(x - 0.5) < 0.026 ||
      (Math.abs(y - 0.5) < 0.396 &&
        Math.abs(x - 0.5) < 0.431 &&
        Math.abs(Math.sin(22 * (x - 0.5) - Math.abs(y - 0.5) * 9)) < 0.323),
  ),
  grate: make(
    (x, y) =>
      x > 0.024 &&
      x < 0.976 &&
      y > 0.024 &&
      y < 0.976 &&
      (Math.abs(Math.sin(x * 19)) < 0.398 || Math.abs(Math.cos(y * 29)) < 0.227),
  ),
  badge: make((x, y) => {
    const r = Math.hypot(x - 0.5, y - 0.5)
    return (
      (r > 0.36 && r < 0.458) ||
      (r > 0.288 && r < 0.319) ||
      (Math.abs(x - 0.5) < 0.144 &&
        Math.abs(y - 0.5) < 0.213 &&
        (Math.abs(x - 0.5) > 0.089 || Math.abs(y - 0.42) < 0.031))
    )
  }),
}
function linear(data, w, u, v) {
  const x = Math.min(w - 1, Math.max(0, u * w - 0.5)),
    y = Math.min(w - 1, Math.max(0, v * w - 0.5))
  const i = Math.floor(x),
    j = Math.floor(y)
  const k = Math.min(w - 1, i + 1),
    l = Math.min(w - 1, j + 1)
  const p = data[i + j * w] + (data[k + j * w] - data[i + j * w]) * (x - i)
  const q = data[i + l * w] + (data[k + l * w] - data[i + l * w]) * (x - i)
  return p + (q - p) * (y - j)
}
// Move a square along two subpixel paths. Every fragment sees the same
// coverage target, estimated at 12x12 subpoints without mipmaps.
function sweep(mips, sizes, step = 12) {
  const sample = (m, k, u, v) => linear(m[k], m.width, u, v)
  const weights = ['base', 'raw', 'data', 'smooth']
  const totals = weights.map(() => ({ mass: 0, abs: 0, motion: 0 }))
  let ref = 0,
    turn = 0,
    count = 0
  for (const w of sizes)
    for (const a of [0, 0.461])
      for (const path of [0, 1]) {
        const c = Math.cos(a) / w,
          s = Math.sin(a) / w
        const lod = Math.log2(N / w)
        const level = Math.floor(lod)
        const l = mips[level],
          h = mips[level + 1],
          f = lod - level
        const r = Math.ceil(w * 0.723 + 2)
        const prev = new Float64Array((2 * r + 1) ** 2 * 4)
        let last = 0
        for (let frame = 0; frame < 8; frame++) {
          const dx = path ? 0.089 : frame * 0.2361 - 0.76
          const dy = path ? frame * 0.1928 - 0.519 : -0.207
          let index = 0,
            area = 0
          for (let y = -r; y <= r; y++)
            for (let x = -r; x <= r; x++) {
              const u = 0.5 + (x - dx) * c + (y - dy) * s
              const v = 0.5 + (y - dy) * c - (x - dx) * s
              let hits = 0
              for (let i = 0; i < step; i++)
                for (let j = 0; j < step; j++) {
                  const a = (i + 0.5) / step - 0.5,
                    b = (j + 0.5) / step - 0.5
                  const p = u + c * a + s * b,
                    q = v - s * a + c * b
                  if (p >= 0 && q >= 0 && p < 1 && q < 1 && sample(mips[0], 'raw', p, q) >= cut) hits++
                }
              const goal = hits / (step * step)
              const inBounds = u >= 0 && v >= 0 && u < 1 && v < 1
              const tri = (k) =>
                inBounds ? (sample(l, k, u, v) * (1 - f) + sample(h, k, u, v) * f) / 255 : 0
              const plain = tri('raw')
              const values = [
                +(inBounds && sample(mips[0], 'raw', u, v) >= cut),
                +(plain >= cut / 255),
                +(tri('data') >= cut / 255),
                plain,
              ]
              for (let i = 0; i < 4; i++) {
                const e = values[i] - goal
                totals[i].mass += values[i]
                totals[i].abs += Math.abs(e)
                if (frame) totals[i].motion += Math.abs(prev[index] - e)
                prev[index++] = e
              }
              count++
              area += goal
            }
          if (frame) turn += 0.5 * (last + area)
          ref += area
          last = area
        }
      }
  return {
    count,
    ref: round(ref),
    ...Object.fromEntries(
      totals.map(({ mass, abs, motion }, i) => [
        weights[i],
        [round(mass / ref - 1), round(abs / ref), round(motion / turn)],
      ]),
    ),
  }
}
function test() {
  const result = {}
  for (const [name, source] of Object.entries(patterns)) {
    const mips = cutoutMips(source, N, N)
    const hold = ({ width: w, data }) => coverage(data, w, w, { sub: 11 })
    const target = hold(mips[0])
    const levels = mips.map((m) => {
      assert.ok(m.error <= Math.abs(mips[0].area - m.unadjusted))
      return [m.width, m.pivot, round(hold({ ...m, data: m.raw })), round(hold(m))]
    })
    const mae = (i) =>
      round(levels.slice(1, -1).reduce((a, b) => a + Math.abs(b[i] - target), 0) / (levels.length - 2))
    const avg = [mae(2), mae(3)]
    const near = sweep(mips, [51.1, 34.79, 24.8, 14.1])
    const far = sweep(mips, [8.9, 6.1, 4.34, 2.82])
    result[name] = { levels, avg, near, far }
    console.log(name, avg, near.raw, near.data, far.raw, far.data)
  }
  return result
}
const data = test()
const path = new URL('coverage.json', import.meta.url)
if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(data, null, 2) + '\n')
else assert.deepEqual(data, JSON.parse(await readFile(path)))
