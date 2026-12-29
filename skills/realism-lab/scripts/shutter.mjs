// Inspect a single visible feature in a resolved RGBA8 image. R = part ID,
// G = occlusion (0 clear, 255 opaque). Screen coordinates start at top left.
// Only in-bounds sample centers enter the denominator. Test framing separately.
export function patch(
  { bytes, width, height, stride = 4 * width, bottomUp = false, frame },
  request,
  x,
  y,
  radius,
  id,
) {
  if (
    !(bytes instanceof Uint8Array || bytes instanceof Uint8ClampedArray) ||
    ![width, height, stride, frame, id].every(Number.isSafeInteger) ||
    width <= 0 ||
    height <= 0 ||
    stride < 4 * width ||
    bytes.length < stride * height ||
    typeof bottomUp !== 'boolean' ||
    frame < 0 ||
    id < 1 ||
    id > 255 ||
    ![x, y, radius].every(Number.isFinite) ||
    radius <= 0
  )
    throw new RangeError('Invalid RGBA8 feature request')
  if (frame !== request) return null
  const inside = x >= 0 && x < width && y >= 0 && y < height
  let cells = 0,
    pixels = 0,
    transmission = 0
  if (inside) {
    for (
      let j = Math.max(0, Math.floor(y - radius));
      j <= Math.min(height - 1, Math.ceil(y + radius));
      j++
    ) {
      const row = (bottomUp ? height - 1 - j : j) * stride
      for (
        let i = Math.max(0, Math.floor(x - radius));
        i <= Math.min(width - 1, Math.ceil(x + radius));
        i++
      ) {
        if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 > radius * radius) continue
        const k = row + i * 4
        cells++
        if (bytes[k] !== id) continue
        pixels++
        transmission += 255 - bytes[k + 1]
      }
    }
  }
  return {
    inside,
    cells,
    pixels,
    fraction: cells ? transmission / (255 * cells) : 0,
    clear: pixels ? transmission / (255 * pixels) : 0,
  }
}
