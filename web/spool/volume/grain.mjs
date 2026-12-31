import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'
import { seeded } from './form.mjs'

// A tile of dye variation, fine lint, paper flecks and wavy end grain. Keep
// detail in material space and let mipmaps take over at play size.
export function grain() {
  const n = 512
  const bytes = new Uint8ClampedArray(n * n * 4)
  const rand = seeded(6279)
  const id = (i, j) => (j & 511) * n + (i & 511)
  const field = new Float32Array(n * n)
  const fibers = new Float32Array(field.length)
  const ease = t => t * t * (3 - 2 * t)
  for (let cells = 4; cells <= 256; cells *= 2) {
    const tile = Float32Array.from({ length: cells * cells }, () => rand() - .5)
    const amplitude = cells <= 16 ? 68 : 38
    const x = new Uint16Array(n)
    const blend = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const u = i * cells / n
      x[i] = Math.floor(u)
      blend[i] = ease(u - x[i])
    }
    for (let j = 0; j < n; j++) {
      const a = x[j] * cells
      const b = ((x[j] + 1) % cells) * cells
      for (let i = 0; i < n; i++) {
        const l = x[i]
        const r = (l + 1) % cells
        const v = blend[i]
        const w = blend[j]
        field[id(i, j)] += amplitude * (
          (tile[a + l] * (1 - v) + tile[a + r] * v) * (1 - w)
          + (tile[b + l] * (1 - v) + tile[b + r] * v) * w
        )
      }
    }
  }
  for (let i = 0; i < 13800; i++) {
    let x = rand() * n
    let y = rand() * n
    let angle = rand() * 6.283
    const bent = .17 * (rand() - .5)
    const length = 3 + rand() * 23
    const value = 117 * (rand() - .49)
    for (let k = 0; k < length; k++) {
      angle += bent + .46 * (rand() - .5)
      x += Math.cos(angle)
      y += Math.sin(angle)
      const a = Math.floor(x), b = Math.floor(y)
      const u = x - a, v = y - b
      const d = value * Math.sin(Math.PI * k / length)
      fibers[id(a, b)] += d * (1 - u) * (1 - v)
      fibers[id(a + 1, b)] += d * u * (1 - v)
      fibers[id(a, b + 1)] += d * (1 - u) * v
      fibers[id(a + 1, b + 1)] += d * u * v
    }
  }
  for (let j = 0; j < n; j++) {
    const y = j / n * 2 * Math.PI
    for (let i = 0; i < n; i++) {
      const x = i / n * 2 * Math.PI
      const k = id(i, j)
      const ring = y + .081 * Math.sin(2 * x + Math.sin(y))
        + .013 * Math.sin(4 * x + 3 * y) + .0011 * field[k]
      const whorl = Math.sin(15 * ring + x + Math.sin(ring * 4))
      const pore = Math.sin(ring * 116 + Math.cos(29 * ring) * 2.03 + Math.sin(x * 9) * .71)
      bytes[k * 4] = 128 + field[k]
      bytes[k * 4 + 1] = 126 + fibers[k] * 2.55
      bytes[k * 4 + 2] = 255 * rand()
      bytes[k * 4 + 3] = 131 + 34 * whorl + 21 * Math.sin(ring * 39 - x)
        + 13 * pore + 16 * Math.cos(ring * 219) - 29 * (1 - Math.abs(pore)) ** 4
    }
  }
  const map = new DataTexture(new Uint8Array(bytes.buffer), n, n)
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.wrapS = map.wrapT = RepeatWrapping
  map.anisotropy = 4
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
