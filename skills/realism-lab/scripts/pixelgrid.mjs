/**
 * One-dimensional pixel projection. Use twice for XY. Give all inputs in art
 * pixels except the positive integer zoom, viewport dimensions and output.
 * Keep gameplay and collisions in continuous world units.
 */
export const grids = Object.freeze(['world', 'view', 'remainder', 'output'])
// Treat values within 1e-9 of a half step as a tie. Choose the positive side on both sides of zero.
// Use local camera coordinates for large worlds. Rounding cannot recover a lost input fraction.
function snap(x) {
  const i = Math.floor(x + 0.500000001)
  if (!Number.isSafeInteger(i)) throw RangeError('Screen coordinate is out of range')
  return i
}
function positive(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw RangeError('Positive integer dimensions required')
  return n
}
export function pixelGrid(camera, scale, mode = 'output') {
  positive(scale)
  if (!Number.isFinite(camera) || !grids.includes(mode))
    throw RangeError('Invalid camera or projection mode')
  const offset = mode === 'world' ? snap(camera) * scale : snap(camera * scale)
  const project = (x) => {
    if (!Number.isFinite(x)) throw RangeError('Finite position required')
    let y
    if (mode === 'view') y = snap(x - camera) * scale
    else if (mode === 'output') y = snap((x - camera) * scale)
    else y = snap(x) * scale - offset
    if (!Number.isSafeInteger(y)) throw RangeError('Result is out of range')
    return y
  }
  // Half-open source intervals. The tile range includes the nearest extra tile on
  // both sides, even when the fractional camera remainder reveals a sliver at an edge.
  function tiles(viewport, span) {
    positive(viewport)
    positive(span)
    const first = Math.floor(camera / span) - 1
    const end = Math.ceil((camera + viewport / scale) / span) + 1
    if (!Number.isSafeInteger(first) || !Number.isSafeInteger(end))
      throw RangeError('Tile range is out of bounds')
    return { first, end }
  }
  return Object.freeze({ camera, scale, mode, project, tiles })
}

/** Largest integer zoom for a fixed frame in backing pixels. An odd spare
 * pixel stays on the right/bottom. A smaller screen needs another design. */
export function pixelFit(width, height, artWidth, artHeight) {
  for (const n of [width, height, artWidth, artHeight]) positive(n)
  const scale = Math.floor(Math.min(width / artWidth, height / artHeight))
  if (!scale) return null
  const w = artWidth * scale,
    h = artHeight * scale
  const left = Math.floor((width - w) / 2),
    top = Math.floor((height - h) / 2)
  function cell(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw RangeError('Finite pointer position required')
    return x < left || x >= left + w || y < top || y >= top + h
      ? null
      : [Math.floor((x - left) / scale), Math.floor((y - top) / scale)]
  }
  return Object.freeze({ width: w, height: h, left, top, scale, cell })
}
