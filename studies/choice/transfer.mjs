/** These layouts change spacing, size and view after the first run. */
import { projectGrid, W, H } from './layouts.mjs'

function map(sx, sy, base, delta, index) {
  const rows = [{ id: null, box: [11, 10, 112, 33, 10] }]
  for (let i = 0; i < 20; i++) {
    const row = (i / 5) | 0
    const cx = W / 2 + sx * ((i % 5) - 2) + ((i * 37 + index) % 5) - 2
    const cy = H / 2 + 9 + sy * (row - 1.5) + ((i * 71 + index) % 5) - 2
    rows.push({ id: String.fromCharCode(65 + i), disk: [cx, cy, base + ((i * 13 + index) % 4) * delta] })
  }
  return rows
}

function slots(width, height, space, round, cols, rows) {
  const result = []
  const tx = (W - (width + space) * cols + space) / 2,
    ty = (H - (height + space) * rows + space) / 2
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = tx + (width + space) * i,
        y = ty + (height + space) * j
      const k = i + j * cols
      result.push({
        id: k === cols + 2 ? null : String.fromCharCode(65 + k),
        box: [x, y, x + width, y + height, round],
      })
    }
  return result
}
export function transfer() {
  return {
    pinsTight: map(25, 26, 6, 1, 7),
    pinsUneven: map(46, 47, 8, 4, 9),
    pinsWide: map(69, 54, 14, 2, 2),
    slotsTight: slots(34, 32, 2, 2, 6, 4),
    slotsTall: slots(33, 64, 12, 14, 7, 3),
    slotsWide: slots(62, 39, 20, 18, 4, 4),
    tiltLow: projectGrid(-37, 16, 5, 6, 4, 0.84),
    tiltAcross: projectGrid(96, 49, 8, 4, 5, 0.6),
    tiltHigh: projectGrid(-4, 74, 12, 5, 5, 0.94),
  }
}
