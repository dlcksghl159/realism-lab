// Polished quarter-sawn oak. Generate a tile in material space once, so
// the scratches and the grain travel a fixed distance with the work surface.
import { randomFrom, repeatingTexture } from './wool.mjs'

export function oak() {
  const rand = randomFrom(31415)
  const w = 512
  const h = 512
  const tile = new Uint8ClampedArray(w * h * 4)
  const tau = 2 * Math.PI
  const at = (x, y) => (y & (h - 1)) * w + (x & (w - 1))
  const pores = new Float32Array(w * h)
  for (let i = 0; i < 12800; i++) {
    const x = Math.floor(rand() * w)
    const y = Math.floor(rand() * h)
    const length = 2 + Math.floor(rand() ** 2 * 15)
    const drift = rand() - .5
    const value = (rand() - .63) * 58
    for (let j = 0; j <= length; j++) {
      const t = j / length
      pores[at(x + j, y + Math.round(t * drift * 1.8))] += value * Math.sin(Math.PI * t)
    }
  }
  const data = new Float32Array(w * h)
  for (let x = 0; x < w; x++) {
    const u = tau * x / w
    const curl = .135 * Math.sin(u + .4) + .046 * Math.sin(u * 3 - .92)
    const ripple = .047 * Math.sin(4 * u) + .027 * Math.cos(9 * u + 1.1)
    for (let y = 0; y < h; y++) {
      const v = tau * y / h
      const line = v + curl * Math.sin(v * 2) + ripple * Math.sin(v * 3 + .41)
      const offset = line + .01 * Math.cos(line * 18 + u * 7) + .003 * Math.sin(35 * v + 12 * u)
      const fiber = 216 * offset + 4.7 * Math.sin(offset * 18 + 2 * u)
      const ring = (1 - Math.abs(Math.sin(16 * line + Math.cos(u * 2 + v)))) ** 4
      const index = at(x, y)
      data[index] = 132 + 16 * Math.sin(8 * line + Math.sin(u))
        + 6 * Math.cos(51 * offset - 2 * u) + 8 * Math.cos(24 * offset)
        - 28 * ring + 8 * Math.sin(fiber) + 4 * Math.cos(2 * fiber)
        + pores[index] + 13 * (rand() - .5)
      tile[4 * index + 1] = 122 + Math.max(-70, 2.5 * pores[index]) + (rand() - .5) * 31
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = 4 * at(x, y)
      tile[i] = data[at(x, y)]
      tile[i + 2] = 128 + 2.5 * (data[at(x - 1, y)] - data[at(x + 1, y)])
      tile[i + 3] = 128 + 2 * (data[at(x, y - 1)] - data[at(x, y + 1)])
    }
  }
  const map = repeatingTexture(new Uint8Array(tile.buffer), w, h)
  map.anisotropy = 4
  return map
}
