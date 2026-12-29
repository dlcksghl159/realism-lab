/** Against the original radiance, visit every input cell for each query direction.
 * No half-vector samples, mip selection, tangent frame or random reference.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { input, tile } from './filter.mjs'
import { path } from './solids.mjs'
import { coordinates, linearRGB } from '../../skills/realism-lab/scripts/radiance.mjs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export function probes(n) {
  return Array.from({ length: n }, (_, k) => {
    const t = (2 * (k + 0.5)) / n - 1,
      s = Math.sqrt(1 - t * t),
      a = k * 2.399963229728653
    return [Math.cos(a) * s, t, Math.sin(a) * s]
  })
}
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t)
}
function bilinear(point, w, get) {
  const [u, v] = coordinates(point)
  const h = w * 0.5
  const x = u * w - 0.5,
    y = Math.max(0, Math.min(v * h - 0.5, h - 1))
  const i = Math.floor(x),
    j = Math.floor(y)
  const row = (k) => mix(get(i, k), get(i + 1, k), x - i)
  return mix(row(j), row(Math.min(j + 1, h - 1)), y - j)
}
export async function source() {
  const bytes = await readFile(new URL('room.bin', path))
  assert.equal(bytes.length, 520 * 488 * 4)
  const texel = (x, y) => linearRGB(bytes.readUInt32LE((y * 520 + x) * 4))
  const level = (p, i) => {
    const [x, y, w] = tile(i)
    return bilinear(p, w, (a, b) => texel(x + 1 + a, y + 1 + b))
  }
  for (let i = 0; i <= 10; i++) {
    const [x, y, w] = tile(i)
    for (let b = 0; b < w / 2; b++) {
      assert.deepEqual(texel(x, y + 1 + b), texel(x + w, y + 1 + b))
      assert.deepEqual(texel(x + w + 1, y + 1 + b), texel(x + 1, y + 1 + b))
    }
  }
  return (p, r) => {
    const x = 10 * r,
      i = Math.min(Math.floor(x), 9)
    return mix(level(p, i), level(p, i + 1), x - i)
  }
}

const w = 1536,
  h = 768
function boxes(src) {
  const images = [{ pixels: src, width: w }]
  for (let width = w / 2; width >= 6; width /= 2) {
    const step = w / width,
      prev = images.at(-1).pixels
    const pixels = new Float64Array(width * width * 1.5)
    // Area weights from row centres. The common sine factor cancels.
    for (let j = 0; j < width / 2; j++) {
      const a = Math.sin((Math.PI * (j + 0.25) * step) / h),
        b = Math.sin((Math.PI * (j + 0.75) * step) / h)
      for (let i = 0; i < width; i++) {
        const index = (j * width + i) * 3
        const lo = (j * width * 4 + 2 * i) * 3,
          hi = lo + 6 * width
        for (let k = 0; k < 3; k++) {
          pixels[index + k] =
            (0.5 * ((prev[lo + k] + prev[lo + 3 + k]) * a + (prev[hi + k] + prev[hi + 3 + k]) * b)) /
            (a + b)
        }
      }
    }
    images.push({ pixels, width })
  }
  return (p) =>
    images.map(({ pixels, width: n }) =>
      bilinear(p, n, (x, y) => {
        const start = (y * n + ((x + n) % n)) * 3
        return Array.from(pixels.subarray(start, start + 3))
      }),
    )
}
function oracle(src, rs) {
  const weights = rs.map((r) => 0.5 * (r ** 4 - 1))
  const xx = new Float64Array(w),
    zz = new Float64Array(w)
  for (let i = 0; i < w; i++) {
    const a = 2 * Math.PI * ((i + 0.5) / w - 0.5)
    xx[i] = Math.sin(a)
    zz[i] = -Math.cos(a)
  }
  return ([x, y, z]) => {
    const sums = new Float64Array(rs.length * 4)
    for (let j = 0; j < h; j++) {
      const t = (Math.PI * (j + 0.5)) / h
      const ring = Math.sin(t),
        up = -Math.cos(t) * y
      let k = 3 * w * j
      for (let i = 0; i < w; i++, k += 3) {
        const dot = up + ring * (x * xx[i] + z * zz[i])
        if (dot <= 0) continue
        const red = src[k],
          green = src[k + 1],
          blue = src[k + 2]
        for (let r = 0, q = 0; r < weights.length; r++, q += 4) {
          const den = 1 + weights[r] * (1 + dot)
          const s = (dot * ring) / (den * den)
          sums[q] += s
          sums[q + 1] += s * red
          sums[q + 2] += s * green
          sums[q + 3] += s * blue
        }
      }
    }
    return rs.map((_, i) => [1, 2, 3].map((k) => sums[4 * i + k] / sums[4 * i]))
  }
}
function diff(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])
}
async function run() {
  const src = await input()
  const lookup = await source()
  const cheap = boxes(src)
  const n = process.argv.includes('--quick') ? 24 : 192
  const roughness = Array.from({ length: 19 }, (_, i) => (i + 2) / 20)
  const reference = oracle(src, roughness)
  const data = roughness.map((r) => ({
    r,
    better: 0,
    signal: 0,
    sharp: 0,
    boxError: new Array(9).fill(0),
    filtered: 0,
    worst: 0,
  }))
  for (const p of probes(n)) {
    const ref = reference(p),
      mips = cheap(p),
      flat = lookup(p, 0)
    ref.forEach((goal, i) => {
      const entry = data[i],
        out = lookup(p, entry.r),
        error = diff(out, goal)
      entry.signal += goal.reduce((a, b) => a + b)
      entry.worst = Math.max(entry.worst, error)
      entry.filtered += error
      const raw = diff(goal, flat)
      entry.sharp += raw
      if (error < raw) entry.better++
      for (let k = 0; k < mips.length; k++) entry.boxError[k] += diff(mips[k], goal)
    })
  }
  const table = data.map((row) => {
    const { signal, r, boxError } = row
    const ratio = (n) => +(n / signal).toFixed(6)
    const best = Math.min(...boxError)
    return {
      r,
      raw: ratio(row.sharp),
      best: boxError.indexOf(best),
      box: ratio(best),
      filtered: ratio(row.filtered),
      better: row.better,
      peak: +row.worst.toFixed(4),
    }
  })
  console.table(table)
  if (n === 192 && process.argv.includes('--write')) {
    await writeFile(
      new URL('light.json', import.meta.url),
      JSON.stringify({ w, h, n, table, data }, null, 2) + '\n',
    )
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await run()
