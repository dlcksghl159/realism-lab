// The helm's top-down sonar chart. Coordinates use the chart's top left
// as origin. Columns increase to the right and rows increase downward.
const RADIUS = 8 // pixels, shared by the renderer and pointer input

function cell(col, row) {
  return col + ',' + row
}

function comparePins(a, b) {
  return Number(a.live) - Number(b.live) || a.id - b.id
}

// pitch is the integer width of a square cell in pixels (10..40).
// hold is the lifetime of a contact in integer ticks (1..100).
// Each chart starts empty. It accepts a sweep before the first draw.
export function createChart({ pitch, hold }) {
  let now = 0
  let fleet = []
  const lastTick = new Map()

  // Call once per sweep. tick is a strictly increasing nonnegative integer.
  // swept is an array of [col, row] pairs. Each cell in that sweep has
  // complete coverage, even when it contains no ship. No other cell does.
  //
  // ships are engine records { id, col, row, hull }. IDs are positive
  // integers, stable and unique. Grid indices are integers 0..255, with
  // at most one ship per cell. hull names the sprite to draw (a string).
  // The engine can include or omit any ship outside the sweep. It can
  // recycle records or modify their fields between calls. Treat input
  // as read-only. Only a new sweep changes the chart.
  function sweep(tick, swept, ships) {
    now = tick
    fleet = ships
    const coverage = new Set(swept.map(([x, y]) => cell(x, y)))
    for (const ship of fleet) {
      if (coverage.has(cell(ship.col, ship.row))) {
        lastTick.set(ship.id, tick)
      }
    }
    for (const [id, seen] of lastTick) {
      if (tick - seen >= hold) lastTick.delete(id)
    }
  }

  // New array in paint order, oldest layer first. Live pins paint over
  // memories, higher IDs paint over lower IDs in the same layer.
  // Pin fields: id, hull, x, y (cell center in pixels), live (boolean),
  // alpha (1 when observed, fades linearly to 0 over hold ticks).
  // Omit pins once their age reaches hold. Memory pins use a hollow icon.
  function pins() {
    const result = []
    for (const ship of fleet) {
      if (!lastTick.has(ship.id)) continue
      const age = now - lastTick.get(ship.id)
      const live = age === 0
      result.push({
        id: ship.id,
        hull: ship.hull,
        x: (ship.col + 0.5) * pitch,
        y: (ship.row + 0.5) * pitch,
        live,
        alpha: 1 - age / hold
      })
    }
    return result.sort(comparePins)
  }

  // Issue an order at chart pixel (x, y), both finite numbers.
  // Select the topmost closed disk of radius RADIUS. Empty water gives
  // null. Orders are exactly { type: 'follow', id } for a live ship or
  // { type: 'search', col, row } for a remembered cell.
  function orderAt(x, y) {
    const list = pins()
    for (let i = list.length - 1; i >= 0; i--) {
      const pin = list[i]
      if (Math.hypot(pin.x - x, pin.y - y) > RADIUS) continue
      return { type: 'follow', id: pin.id }
    }
    return null
  }

  return { sweep, pins, orderAt }
}
