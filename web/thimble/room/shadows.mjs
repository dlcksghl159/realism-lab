import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat } from 'three'

// A low-frequency occlusion map for the tools on the two lower shelves. Keep
// these marks in the wood, so the whole workbench can slide under the mouse.
export function shelfShadows() {
  const w = 1080
  const h = 696
  const data = new Uint8ClampedArray(w * h)
  function stamp(x, z, rx, rz, blur, strength, box) {
    const a = Math.max(0, Math.floor((x - rx - blur) / 1.5 + w / 2))
    const b = Math.min(w, Math.ceil((x + rx + blur) / 1.5 + w / 2))
    const c = Math.max(0, Math.floor((z - rz - blur) / 1.5 + h / 2))
    const d = Math.min(h, Math.ceil((z + rz + blur) / 1.5 + h / 2))
    for (let j = c; j < d; j++) {
      for (let i = a; i < b; i++) {
        const dx = Math.abs((i + .5 - w / 2) * 1.5 - x)
        const dz = Math.abs((j + .5 - h / 2) * 1.5 - z)
        const gap = box ? Math.max(dx - rx, dz - rz)
          : Math.hypot(dx, dz) - rx
        const t = Math.max(0, Math.min(1, 1 - gap / blur))
        data[j * w + i] += strength * t * t * (3 - 2 * t)
      }
    }
  }
  function rest(x, z, rx, rz = rx, box = false) {
    stamp(x, z, rx, rz, 8, 125, box)
    stamp(x - 7, z - 5, rx, rz, 32, 81, box)
    stamp(x + 3, z + 5, rx * .89, rz * .89, 58, 48, box)
  }
  const shade = new DataTexture(new Uint8Array(data.buffer), w, h, RedFormat)
  shade.minFilter = LinearMipmapLinearFilter
  shade.magFilter = LinearFilter
  shade.generateMipmaps = true
  shade.needsUpdate = true
  return { shade, rest }
}
