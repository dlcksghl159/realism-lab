import * as T from 'three'

// A periodic volume of independent gradients. Linear interpolation is handled by the GPU.
export function current() {
  let seed = 2751
  const size = 32,
    bytes = new Uint8Array(size ** 3 * 4)
  for (let i = 0; i < bytes.length; i++) {
    seed = (seed * 16807) % 2147483647
    bytes[i] = seed & 255
  }
  const t = new T.Data3DTexture(bytes, size, size, size)
  t.format = T.RGBAFormat
  t.type = T.UnsignedByteType
  t.minFilter = t.magFilter = T.LinearFilter
  t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping
  t.needsUpdate = true
  return t
}
