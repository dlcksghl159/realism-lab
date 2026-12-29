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
// A physical image plane moves when we focus. With fixed game framing,
// enlarge the sampled disk instead so the projected blur radius still agrees.
export function pupil(focal, fNumber, focus, framing = 'fixed') {
  check(focal, fNumber, focus)
  if (focus <= focal) throw RangeError('Focus must be beyond the focal length')
  if (!['fixed', 'thin'].includes(framing)) throw RangeError('Choose fixed or thin framing')
  const ratio = focus / (focus - focal)
  const image = focal * ratio
  const aperture = focal / (2 * fNumber)
  const projection = framing === 'fixed' ? focal : image
  const sampleRadius = framing === 'fixed' ? aperture * ratio : aperture
  check(ratio, image, aperture, projection, sampleRadius)
  return { image, aperture, projection, sampleRadius }
}

// Equal-area radial strata and a golden-angle spiral. Turn is in revolutions.
export function disk(i, count, turn = 0) {
  if (
    !Number.isSafeInteger(count) ||
    !Number.isSafeInteger(i) ||
    i < 0 ||
    i >= count ||
    !Number.isFinite(turn)
  )
    throw RangeError('Invalid sample')
  const r = Math.sqrt((i + 0.5) / count),
    a = Math.PI * 2 * ((i * 0.3819660112501051 + (turn % 1)) % 1)
  return [Math.cos(a) * r, Math.sin(a) * r]
}

// Move the camera in its local XY plane by (x,y) using the same units as focus.
// Return a NEW column-major 4x4 projection. The camera looks along local -Z.
// Optional image displacement in NDC uses +Y up. Keep the orientation fixed.
export function offAxis(matrix, focus, x, y, dx = 0, dy = 0) {
  check(focus)
  if (matrix?.length !== 16 || ![x, y, dx, dy].every(Number.isFinite))
    throw RangeError('Invalid camera shift')
  const p = Array.from(matrix)
  if (!p.every(Number.isFinite)) throw RangeError('Invalid projection')
  for (let j = 0; j < 4; j++) p[j + 8] -= (x * p[j] + y * p[j + 4]) / focus
  for (let j = 0; j < 16; j += 4) {
    p[j] += dx * p[j + 3]
    p[j + 1] += dy * p[j + 3]
  }
  if (!p.every(Number.isFinite)) throw RangeError('Projection overflow')
  return p
}
