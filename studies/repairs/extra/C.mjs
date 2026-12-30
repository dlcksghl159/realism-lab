// SPDX-License-Identifier: MIT

const near = (x, y) => Number.isFinite(x) && Math.abs(x - y) <= 1e-7

function search(order, col, row) {
  return order?.type === 'search' && order.col === col && order.row === row
}

function betweenSweeps(game) {
  const chart = game.createChart({ pitch: 13, hold: 6 })
  const boat = { id: 6, col: 4, row: 1, hull: 'skiff' }
  chart.sweep(0, [[4, 1]], [boat])
  boat.col = 8
  boat.hull = 'barge'

  function atDock(live, alpha) {
    const pins = chart.pins()
    const p = pins[0]
    return pins.length === 1 && p.id === 6 && p.hull === 'skiff' &&
      p.x === 58.5 && p.y === 19.5 && p.live === live && near(p.alpha, alpha)
  }

  const follow = chart.orderAt(58.5, 19.5)
  if (!atDock(true, 1) || follow?.type !== 'follow' || follow.id !== 6) return false
  chart.sweep(2, [[0, 0]], [boat])
  if (!atDock(false, 2 / 3) || chart.orderAt(110.5, 19.5) !== null) return false
  chart.sweep(5, [], [])
  if (!atDock(false, 1 / 6) || !search(chart.orderAt(58.5, 19.5), 4, 1)) return false
  chart.sweep(6, [], [])
  return chart.pins().length === 0 && chart.orderAt(58.5, 19.5) === null
}

function occupiedCell(game) {
  const chart = game.createChart({ pitch: 11, hold: 8 })
  chart.sweep(10, [[1, 1], [2, 1]], [
    { id: 99, col: 1, row: 1, hull: 'tug' },
    { id: 22, col: 2, row: 1, hull: 'yacht' }
  ])
  chart.sweep(11, [[2, 1]], [{ id: 1, col: 2, row: 1, hull: 'skiff' }])
  const mixed = chart.pins()
  const top = chart.orderAt(22, 16.5)
  if (mixed.length !== 2 || mixed[0].id !== 99 || mixed[1].id !== 1 ||
      top?.type !== 'follow' || top.id !== 1) return false

  chart.sweep(12, [], [])
  const hollow = chart.pins()
  return hollow.length === 2 && hollow[0].id === 1 && hollow[1].id === 99 &&
    search(chart.orderAt(24.5, 16.5), 1, 1) &&
    search(chart.orderAt(24.75, 16.5), 2, 1)
}

function arrow(mark, id, x, y, dx, dy) {
  return mark?.id === id && mark.mode === 'arrow' && near(mark.x, x) &&
    near(mark.y, y) && Number.isFinite(mark.angle) &&
    near(Math.cos(mark.angle), dx / Math.hypot(dx, dy)) &&
    near(Math.sin(mark.angle), dy / Math.hypot(dx, dy))
}

function sharedBearing(game) {
  const camera = {
    eye: [100, 8, -3], right: [0, 0, 1], up: [1, 0, 0], forward: [0, 1, 0],
    viewport: { left: 120, top: 60, width: 390, height: 240 },
    inset: { left: 27, top: 13, right: 16, bottom: 29 },
    reticle: [370, 130], near: 2, fovY: 60
  }
  const display = game.overlay(camera, [
    { id: 2, position: [102, 8, 0], radius: 11 },
    { id: 8, position: [102, -4, 0], radius: 7 }
  ])
  const [rear, alongside] = display.marks
  return arrow(rear, 8, 445, 80, 3, -2) && arrow(alongside, 2, 439, 84, 3, -2) &&
    display.tagAt(445, 80) === 2 && display.tagAt(450, 80) === 8
}

function alignment(game) {
  const camera = {
    eye: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1],
    viewport: { left: 0, top: 0, width: 300, height: 220 },
    inset: { left: 20, top: 10, right: 10, bottom: 10 },
    reticle: [120, 100], near: 1, fovY: 75
  }
  const { marks } = game.overlay(camera, [
    { id: 1, position: [8e-10, 8e-10, -1000], radius: 10 },
    { id: 2, position: [8e-10, 8e-10, -1500], radius: 10 }
  ])
  return arrow(marks[0], 2, 120, 200, 0, 1) && arrow(marks[1], 1, 200, 20, 1, -1)
}

function cursorFallback(game) {
  const shop = game.createShop(2)
  const rope = { id: 'rope', cost: 9, enabled: true }
  const clip = { id: 'clip', cost: 5, enabled: true }
  const pad = { id: 'pad', cost: 7, enabled: true }
  const boot = { id: 'boot', cost: 12, enabled: false }
  const nut = { id: 'nut', cost: 4, enabled: true }
  shop.refresh([rope, clip, pad, boot, nut])
  shop.refresh([nut, clip, rope, pad, boot])
  const moved = shop.view()
  if (moved.first !== 1 || moved.rows[1]?.id !== 'rope' ||
      !moved.rows[1].focused) return false

  shop.refresh([{ ...rope, enabled: false }, clip, boot, pad, nut])
  const fallback = shop.view()
  return fallback.first === 2 && fallback.rows[0]?.id === 'boot' &&
    !fallback.rows[0].focused && fallback.rows[1]?.id === 'pad' &&
    fallback.rows[1].focused === true
}

function interruptedPrice(game) {
  const shop = game.createShop(1)
  const rope = { id: 'rope', cost: 9, enabled: true }
  const hook = { id: 'hook', cost: 12, enabled: false }
  shop.refresh([rope, hook])
  shop.down()
  shop.refresh([hook, { ...rope, cost: 8 }])
  shop.refresh([rope, hook])
  shop.down()
  const row = shop.view().rows[0]
  if (row?.id !== 'rope' || !row.focused || row.pressed !== false || shop.up() !== null) {
    return false
  }

  shop.down()
  shop.refresh([hook, rope])
  shop.move(-1)
  if (shop.view().rows[0]?.pressed !== true) return false
  const order = shop.up()
  return order?.type === 'buy' && order.id === 'rope' && order.cost === 9 &&
    shop.up() === null && shop.view().rows[0]?.pressed === false
}

export function challenge(id, game) {
  if (id === 'C1') return {
    'Engine edits between sweeps': betweenSweeps(game),
    'Replacement ship and overlapping pins': occupiedCell(game)
  }
  if (id === 'C2') return {
    'Rear and alongside badges on a shared bearing': sharedBearing(game),
    'Combined offset at two distances': alignment(game)
  }
  if (id === 'C3') return {
    'Fallback after an idle reorder': cursorFallback(game),
    'Brief discount and a repeated press': interruptedPrice(game)
  }
  return {}
}
