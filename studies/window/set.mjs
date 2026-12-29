/** A compact 3D stage. +Z recedes, Y points up. All distances in world units. */
export const width = 256,
  height = 144,
  focal = 128
function corners(depth, [left, top, right, bottom]) {
  return [
    ((left + 0.125 - width / 2) * depth) / focal,
    ((height / 2 - bottom - 0.125) * depth) / focal,
    ((right + 0.125 - width / 2) * depth) / focal,
    ((height / 2 - top - 0.125) * depth) / focal,
  ]
}
function plane(id, depth, box, ...holes) {
  return { id, depth, box: corners(depth, box), holes: holes.map((h) => corners(depth, h)) }
}
// The slits, a thin wire, a split object and an item with its own hole.
export const layers = [
  plane(2, 8, [35, 37, 118, 113], [65, 50, 103, 81]),
  plane(3, 8, [142, 49, 203, 125]),
  plane(1, 4, [12, 15, 58, 101], [19, 23, 52, 58]),
  plane(4, 8, [78, 21, 98, 35]),
  plane(8, 8, [205, 21, 207, 128]),
  plane(5, 4, [132, 75, 173, 137], [141, 82, 164, 125]),
  plane(6, 4, [184, 31, 223, 75]),
  plane(6, 4, [232, 52, 245, 89]),
  plane(7, 8, [87, 115, 90, 121]),
  plane(9, 8, [109, 116, 112, 121]), // covered at every requested pose
  plane(
    -1,
    2,
    [48, 5, 235, 107],
    [60, 19, 100, 96],
    [118, 16, 139, 85],
    [151, 9, 200, 92],
    [209, 12, 230, 76],
  ),
  plane(-1, 2, [10, 115, 63, 139]),
  plane(-1, 2, [172, 16, 173, 95]),
  plane(-1, 2, [99, 87, 122, 142]),
]
export const frame = (x, y) => ({ x: x / 64, y: y / 64 })
export const states = []
for (const speed of [0, 1, 4, 12]) {
  for (const heading of [-1, 1]) {
    for (const pan of [-12, -9, -6, -3, 0, 3, 6, 9, 12]) {
      const rise = pan / 3
      states.push({
        speed,
        heading,
        pan,
        now: frame(pan, rise),
        prior: frame(pan - heading * speed, rise),
      })
    }
  }
}

function inside(x, y, [l, b, r, t]) {
  return l <= x && x < r && b <= y && y < t
}
export function rays(w, h, cam, ignoreHoles = false) {
  const result = new Int32Array(w * h)
  const front = layers.slice().sort((a, b) => a.depth - b.depth)
  for (let j = 0; j < h; j++) {
    const dy = (height / 2 - ((j + 0.5) * height) / h) / focal
    for (let i = 0; i < w; i++) {
      const dx = (((i + 0.5) * width) / w - width / 2) / focal
      for (const item of front) {
        const x = cam.x + item.depth * dx,
          y = cam.y + item.depth * dy
        if (!inside(x, y, item.box)) continue
        if (!ignoreHoles && item.holes.some((rect) => inside(x, y, rect))) continue
        result[j * w + i] = item.id
        break
      }
    }
  }
  return result
}
/** Wrong on purpose. Include every projected item that would be in reach,
 * through masks and all other layers. Compare ID visibility before acting. */
export function uncut(cam, x, y, r) {
  const px = x + 0.5,
    py = y + 0.5
  let best = Infinity,
    choice = 0
  for (const layer of layers) {
    if (layer.id < 1) continue
    const s = focal / layer.depth
    const [l, b, right, t] = layer.box
    const dx = Math.max(0, width / 2 + (l - cam.x) * s - px, px - (width / 2 + (right - cam.x) * s))
    const dy = Math.max(0, height / 2 - (t - cam.y) * s - py, py - (height / 2 - (b - cam.y) * s))
    const d = dx ** 2 + dy ** 2
    if (d <= r * r && d < best) {
      best = d
      choice = layer.id
    }
  }
  return choice
}
