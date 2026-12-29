/** Convert the linear Cycles capture into eleven individually wrapped roughness levels. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { direction, panorama, rgb9e5 } from '../../skills/realism-lab/scripts/radiance.mjs'

const dir = new URL('../../.local/line/', import.meta.url)
export async function input() {
  const file = await readFile(new URL('workroom.rgbf', dir))
  const width = 1536,
    height = 768
  if (file.length !== width * height * 12) throw Error('Expected 1536 × 768 scene-linear float32 RGB')
  const bytes = new DataView(file.buffer, file.byteOffset, file.byteLength)
  return Float32Array.from({ length: file.length / 4 }, (_, i) => bytes.getFloat32(i * 4, true))
}

export function tile(i) {
  if (!i) return [0, 0, 512]
  if (i < 3) return [(i - 1) * 258, 258, 256]
  if (i < 7) return [(i - 3) * 130, 388, 128]
  return [(i - 7) * 66, 454, 64]
}

async function generate() {
  const pixels = await input()
  const sky = panorama(pixels, 1536, 768)
  const atlas = new DataView(new ArrayBuffer(520 * 488 * 4))
  const quick = process.argv.includes('--quick')
  const counts = [1, 192, 256, 384, 512, 576, 640, 816, 1024, 1280, 1536]
  for (let i = 0; i <= 10; i++) {
    const [x0, y0, w] = tile(i),
      h = w / 2
    const k = sky.kernel(i / 10, { samples: quick ? 24 : counts[i] })
    const words = new Uint32Array(w * h)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let color
        if (!i) {
          // Exact area of the nine source texels covered by a sharp cell.
          const value = [0, 0, 0]
          let weight = 0
          for (let j = y * 3; j < y * 3 + 3; j++) {
            const q = Math.sin((Math.PI * (j + 0.5)) / 768)
            for (let u = 0; u < 3; u++) {
              const p = (j * 1536 + 3 * x + u) * 3
              for (let c = 0; c < 3; c++) value[c] += q * pixels[p + c]
              weight += q
            }
          }
          color = value.map((t) => t / weight)
        } else {
          color = k(direction((x + 0.5) / w, (y + 0.5) / h))
        }
        words[x + w * y] = rgb9e5(color)
      }
    // A whole texel of padding keeps bilinear taps in the right level.
    for (let y = -1; y <= h; y++)
      for (let x = -1; x <= w; x++) {
        const a = (x + w) % w,
          b = Math.min(h - 1, Math.max(0, y))
        atlas.setUint32(4 * ((y0 + 1 + y) * 520 + x0 + 1 + x), words[b * w + a], true)
      }
    console.log(i, w, quick ? 24 : counts[i])
  }
  await mkdir(new URL('site/gear/', dir), { recursive: true })
  await writeFile(new URL('site/gear/room.bin', dir), new Uint8Array(atlas.buffer))
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await generate()
