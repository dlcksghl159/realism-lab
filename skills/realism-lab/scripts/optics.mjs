// Rectilinear framing and an ideal thin-lens defocus estimate. Equal units
// for the lens and scene. Gate dimensions are independent of output pixels.
const rad = Math.PI / 180
function check(...xs) {
  if (xs.some((x) => !Number.isFinite(x) || x <= 0))
    throw RangeError('Expected a positive finite measurement')
}
export function gate(width, height, mm = 24, fit = 'short') {
  check(width, height, mm)
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height))
    throw RangeError('Expected whole pixels')
  const side =
    fit === 'short'
      ? Math.min(width, height)
      : fit === 'vertical'
        ? height
        : fit === 'horizontal'
          ? width
          : 0
  check(side)
  const x = mm * (width / side),
    y = mm * (height / side)
  check(x, y, side / mm)
  return { x, y, pixelsPerUnit: side / mm }
}
export function angle(size, focal) {
  check(size, focal)
  const degrees = (2 * Math.atan((0.5 * size) / focal)) / rad
  if (!(degrees > 0 && degrees < 180)) throw RangeError('Unsupported field of view')
  return degrees
}
export function focalLength(size, degrees) {
  check(size, degrees)
  if (degrees >= 180) throw RangeError('Unsupported field of view')
  const value = (0.5 * size) / Math.tan(0.5 * degrees * rad)
  check(value)
  return value
}
// Positive behind focus, negative in front. Radius in output pixels.
// Use axial depth along the forward direction, never raw depth buffer values.
export function radius(focal, fNumber, focus, depth, pixelsPerUnit) {
  check(focal, fNumber, focus, depth, pixelsPerUnit)
  if (focus <= focal) throw RangeError('Focus must be beyond the focal length')
  const scale = 0.5 * (focal / fNumber) * (focal / (focus - focal))
  const r = scale * ((depth - focus) / depth) * pixelsPerUnit
  if (!Number.isFinite(r)) throw RangeError('Unsupported blur radius')
  return r
}
// A centered rectilinear pass with a fixed density and a guard in final
// pixels on every edge. Multiply projection X and Y rows by x and y.
// Sample at .5 + (uv - .5) * vec2(x,y) in the padded target.
export function padded(width, height, scale, border = 0, level = 0) {
  check(width, height, scale)
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    !Number.isFinite(border) ||
    border < 0 ||
    !Number.isInteger(level) ||
    level < 0 ||
    level > 20
  )
    throw RangeError('Invalid render target')
  const alignment = 2 ** (level + 1)
  const dimension = (n) => Math.ceil(((n + border * 2) * scale) / alignment) * alignment
  const w = dimension(width),
    h = dimension(height)
  if (![w, h].every(Number.isSafeInteger) || Math.min(w, h) <= 0)
    throw RangeError('Unsupported target size')
  return { width: w, height: h, x: (width * scale) / w, y: (height * scale) / h }
}
