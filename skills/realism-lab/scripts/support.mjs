/** Geometry-only support queries. The points include the initial scene's transforms already. */
export function readSupport(record) {
  if (
    record?.version !== 1 ||
    record.units !== 'm' ||
    record.space !== 'initial glTF scene, Y up' ||
    !Number.isSafeInteger(record.count) ||
    record.count < 1 ||
    !Array.isArray(record.xyz) ||
    record.xyz.length !== record.count * 3 ||
    !record.xyz.every(Number.isFinite)
  ) {
    throw new Error('Invalid support export')
  }
  return Float64Array.from(record.xyz)
}

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
const GROUND = [0, 1, 0]

/**
 * Return signed world distance to n dot X = height, with n normalized here.
 * Positive means hovering. Apply -(gap * n) in world coordinates for first contact.
 * Pass the column-major transform applied *after* the original scene. For Three.js,
 * use the enclosing wrapper's matrixWorld.elements, after updating world matrices.
 * One common affine transform is required. Rebuild points when internal poses change.
 */
export function supportGap(xyz, normal = GROUND, height = 0, matrix = IDENTITY) {
  if (
    !(xyz instanceof Float64Array) ||
    !xyz.length ||
    xyz.length % 3 ||
    matrix.length !== 16 ||
    matrix[3] !== 0 ||
    matrix[7] !== 0 ||
    matrix[11] !== 0 ||
    matrix[15] !== 1 ||
    !matrix.every(Number.isFinite) ||
    normal.length !== 3 ||
    !normal.every(Number.isFinite) ||
    !Number.isFinite(height)
  )
    throw new TypeError('Expected finite plane and affine pose')
  const length = Math.hypot(normal[0], normal[1], normal[2])
  if (length < 1e-12 || !Number.isFinite(length)) throw new RangeError('Invalid plane normal')
  const x = normal[0] / length,
    y = normal[1] / length,
    z = normal[2] / length
  // n dot (A p + t) = (transpose(A) n) dot p + n dot t.
  const a = x * matrix[0] + y * matrix[1] + z * matrix[2]
  const b = x * matrix[4] + y * matrix[5] + z * matrix[6]
  const c = x * matrix[8] + y * matrix[9] + z * matrix[10]
  const offset = x * matrix[12] + y * matrix[13] + z * matrix[14] - height
  let minimum = Infinity
  for (let i = 0; i < xyz.length; i += 3) {
    const d = a * xyz[i] + b * xyz[i + 1] + c * xyz[i + 2]
    minimum = Math.min(minimum, d)
  }
  const gap = minimum + offset
  if (!Number.isFinite(gap)) throw new RangeError('Nonfinite geometry')
  return gap
}
