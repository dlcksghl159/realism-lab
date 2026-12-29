/** Linear sRGB calculations. Coordinates are original image pixels with a top-left origin. */
const decode = Float64Array.from({ length: 256 }, (_, i) => {
  const c = i / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
})
export function encode(y) {
  const c = y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055
  return Math.min(255, Math.max(0, Math.round(255 * c)))
}
export function luminance(r, g, b) {
  return 0.2126 * decode[r] + 0.7152 * decode[g] + 0.0722 * decode[b]
}
export function ratio(a, b) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
export function point(image, x, y) {
  const { width, height, data } = image
  if (!(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < width && y >= 0 && y < height))
    throw RangeError('Point outside image')
  const i = 4 * (x + y * width)
  const rgb = [data[i], data[i + 1], data[i + 2]]
  return {
    x,
    y,
    hex:
      '#' +
      rgb
        .map((c) => c.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase(),
    luminance: luminance(...rgb),
  }
}
export function valueView(image, steps = 256) {
  const data = image.data
  for (let i = 0; i < data.length; i += 4) {
    let c = encode(luminance(data[i], data[i + 1], data[i + 2]))
    if (steps === 4) c = Math.round(c / 85) * 85
    data[i] = data[i + 1] = data[i + 2] = c
  }
}
// Symmetric box, with edge replication. Use a transposed intermediate to keep input reads local.
function filter(a, b, w, h, r) {
  for (let y = 0; y < h; y++) {
    const start = y * w
    let sum = (r + 1) * a[start]
    for (let x = 1; x <= r; x++) sum += a[start + Math.min(x, w - 1)]
    for (let x = 0; x < w; x++) {
      b[x * h + y] = sum / (2 * r + 1)
      sum += a[start + Math.min(x + r + 1, w - 1)] - a[start + Math.max(x - r, 0)]
    }
  }
}
export function soften(image) {
  const { data, width, height } = image
  const r = Math.max(1, Math.round(Math.min(width, height) / 88))
  const a = new Float32Array(width * height),
    b = new Float32Array(a.length)
  for (let c = 0; c < 3; ++c) {
    for (let i = 0; i < a.length; i++) a[i] = decode[data[4 * i + c]]
    for (let j = 0; j < 2; j++) {
      filter(a, b, width, height, r)
      filter(b, a, height, width, r)
    }
    for (let i = 0; i < a.length; i++) data[4 * i + c] = encode(a[i])
  }
  return r
}
// Phase 1 pads the left or top edge by one original pixel. Replicate a missing neighbor.
export function reduce(source, phase) {
  const { data: a, width: w, height: h } = source
  const dx = phase & 1,
    dy = phase >> 1
  const W = Math.ceil((w + dx) / 2),
    H = Math.ceil((h + dy) / 2)
  const image = new ImageData(W, H)
  const b = image.data
  for (let j = 0; j < H; j++) {
    const y = 2 * j - dy
    const top = 4 * Math.max(0, y) * w,
      bottom = 4 * Math.min(h - 1, y + 1) * w
    for (let i = 0; i < W; i++) {
      const x = 2 * i - dx
      const left = 4 * Math.max(0, x),
        right = 4 * Math.min(w - 1, x + 1)
      const k = (j * W + i) * 4
      for (let c = 0; c < 3; c++)
        b[k + c] = encode(
          (decode[a[top + left + c]] +
            decode[a[top + right + c]] +
            decode[a[bottom + left + c]] +
            decode[a[bottom + right + c]]) *
            0.25,
        )
      b[k + 3] = 255
    }
  }
  return image
}
