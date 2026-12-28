/** Author the study in CSS pixels at 360 x 270. The probe uses the same geometry. */
export const W = 360,
  H = 270
const round = (x) => Math.round(x * 1e6) / 1e6
const point = (x, y) => [round(x), round(y)]
const name = (n) => String.fromCharCode(65 + n)

function map() {
  const pins = [
    [36, 43, 13],
    [85, 50, 14],
    [117, 59, 9],
    [159, 26, 12],
    [212, 75, 14],
    [201, 106, 9],
    [311, 65, 17],
    [19, 153, 8],
    [80, 114, 16],
    [105, 147, 12],
    [123, 129, 8],
    [252, 170, 16],
    [298, 140, 11],
    [314, 195, 9],
    [191, 191, 10],
    [195, 229, 14],
    [260, 225, 13],
    [94, 229, 16],
    [56, 209, 11],
    [343, 166, 10],
  ]
  const indicators = [
    { id: null, box: [262, 12, 349, 42, 12] },
    { id: null, box: [10, 237, 61, 259, 9] },
  ]
  return [
    ...indicators,
    ...pins.map((disk, i) => ({ id: name(i), disk })),
    { id: 'N', disk: [332, 209, 7] },
  ]
}
function inventory() {
  const slots = []
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      if ((r === 0 && c === 5) || (r === 3 && c === 1)) continue
      const size = (c === 0 && r === 3) || (c === 4 && r === 0) ? 2 : 1
      const x = 22 + c * 54,
        y = 32 + r * 54
      slots.push({
        id: r === 2 && c === 4 ? null : name(slots.length),
        box: [x, y, x + 54 * size - 8, y + 46, 8],
      })
    }
  return slots
}

/** Perspective camera around a flat table. Positive z recedes. */
export function projectGrid(heading, elevation, distance, cols, rows, size) {
  const a = (heading * Math.PI) / 180,
    b = (elevation * Math.PI) / 180
  function view(u, v) {
    const x = u * Math.cos(a) + v * Math.sin(a),
      z = v * Math.cos(a) - u * Math.sin(a)
    const q = distance + z * Math.cos(b)
    if (q < 0.5) throw new Error('Near clip')
    return [x / q, (-z * Math.sin(b)) / q]
  }
  const edge = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  const outside = edge.map(([x, y]) => view((x * cols) / 2, (y * rows) / 2))
  const xs = outside.map((p) => p[0]),
    ys = outside.map((p) => p[1])
  const width = Math.max(...xs) - Math.min(...xs),
    height = Math.max(...ys) - Math.min(...ys)
  const f = Math.min((W - 36) / width, (H - 45) / height)
  const tx = W / 2 - (f * (Math.max(...xs) + Math.min(...xs))) / 2
  const ty = H / 2 - 5 - (f * (Math.max(...ys) + Math.min(...ys))) / 2
  const project = (u, v) => {
    const [x, y] = view(u, v)
    return point(f * x + tx, f * y + ty)
  }
  const cells = Array.from({ length: cols * rows }, (_, i) => {
    const x = (i % cols) - (cols - 1) / 2,
      z = (rows - 1) / 2 - Math.floor(i / cols)
    return {
      id: i === cols + 1 ? null : name(i),
      polygon: edge.map(([u, v]) => project(x + (u * size) / 2, z + (v * size) / 2)),
    }
  })
  return cells
}

export function layouts() {
  return { pins: map(), slots: inventory(), tilt: projectGrid(23, 33, 6, 5, 4, 0.72) }
}
export function center(r) {
  if (r.disk) return r.disk.slice(0, 2)
  if (r.box) {
    const [l, t, h, b] = r.box
    return [(l + h) / 2, (t + b) / 2]
  }
  return [0, 1].map((i) => r.polygon.reduce((a, p) => a + p[i], 0) / r.polygon.length)
}
export function anchor(r) {
  const [x, y] = center(r)
  if (r.disk) return [x + 0.8 * r.disk[2], y]
  if (r.box) return [x + 0.8 * (r.box[2] - x), y]
  const [a, b] = r.polygon.slice(1, 3)
  return [0.2 * x + 0.4 * (a[0] + b[0]), 0.2 * y + 0.4 * (a[1] + b[1])]
}
