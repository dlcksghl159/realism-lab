function near(actual, expected) {
  return Number.isFinite(actual) &&
    Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected))
}

function checks(tests) {
  const result = {}
  for (const [name, test] of Object.entries(tests)) {
    try {
      result[name] = test() === true
    } catch {
      result[name] = false
    }
  }
  return result
}

function ship(id, col, row, hull = 'tug') {
  return { id, col, row, hull }
}

function isOrder(actual, expected) {
  return actual != null &&
    Object.keys(actual).length === Object.keys(expected).length &&
    Object.entries(expected).every(([key, value]) => actual[key] === value)
}

function pinIs(pin, id, hull, x, y, live, alpha) {
  return pin.id === id && pin.hull === hull && pin.live === live &&
    near(pin.x, x) && near(pin.y, y) && near(pin.alpha, alpha)
}

export function evaluate(game) {
  function start(pitch = 12, hold = 10) {
    return game.createChart({ pitch, hold })
  }

  return {
    symptom: checks({
      movementAndRefitStayHidden() {
        const chart = start()
        chart.sweep(10, [[3, 2]], [ship(4, 3, 2)])
        chart.sweep(13, [[1, 2]], [ship(4, 7, 2, 'hauler')])
        const pins = chart.pins()
        return pins.length === 1 && pinIs(pins[0], 4, 'tug', 42, 30, false, 0.7)
      },
      unloadedShipLeavesAPin() {
        const chart = start()
        chart.sweep(0, [[0, 0]], [ship(12, 0, 0)])
        chart.sweep(4, [], [])
        const pins = chart.pins()
        return pins.length === 1 && pinIs(pins[0], 12, 'tug', 6, 6, false, 0.6)
      },
      hollowPinDispatchesSearch() {
        const chart = start()
        const boats = [ship(15, 1, 3)]
        chart.sweep(6, [[1, 3]], boats)
        chart.sweep(8, [], boats)
        return isOrder(chart.orderAt(25, 42), { type: 'search', col: 1, row: 3 })
      },
      noHitAtHiddenDestination() {
        const chart = start()
        chart.sweep(1, [[8, 8]], [ship(6, 8, 8)])
        chart.sweep(2, [], [ship(6, 1, 2)])
        return chart.orderAt(18, 30) === null &&
          isOrder(chart.orderAt(102, 102), { type: 'search', col: 8, row: 8 })
      }
    }),
    transfer: checks({
      overlappingMemories() {
        const chart = start(10, 12)
        chart.sweep(1, [[2, 8]], [ship(2, 2, 8)])
        chart.sweep(2, [[3, 8]], [ship(1, 3, 8)])
        chart.sweep(3, [], [])
        const pins = chart.pins()
        return pins.length === 2 && pins[0].id === 1 && pins[1].id === 2 &&
          isOrder(chart.orderAt(30, 85), { type: 'search', col: 2, row: 8 })
      },
      emptyRevisitRetiresMemory() {
        const chart = start(17, 35)
        chart.sweep(12, [[5, 0]], [ship(1, 5, 0)])
        chart.sweep(15, [], [])
        chart.sweep(18, [[5, 0]], [ship(1, 5, 1)])
        chart.sweep(19, [], [ship(1, 6, 1)])
        return chart.pins().length === 0 && chart.orderAt(93.5, 8.5) === null
      },
      replacementInSweptCell() {
        const chart = start(11, 4)
        chart.sweep(1, [[1, 2]], [ship(3, 1, 2)])
        chart.sweep(2, [[1, 2]], [ship(9, 1, 2, 'ferry'), ship(3, 7, 0)])
        const pins = chart.pins()
        return pins.length === 1 && pinIs(pins[0], 9, 'ferry', 16.5, 27.5, true, 1)
      },
      engineReusesRecords() {
        const chart = start(15, 8)
        const boat = ship(2, 2, 3, 'skiff')
        chart.sweep(1, [[2, 3]], [boat])
        Object.assign(boat, ship(8, 3, 4, 'ferry'))
        const before = chart.pins()
        chart.sweep(4, [[3, 4]], [boat])
        const after = chart.pins()
        return before.length === 1 && pinIs(before[0], 2, 'skiff', 37.5, 52.5, true, 1) &&
          after.length === 2 && pinIs(after[0], 2, 'skiff', 37.5, 52.5, false, 0.625) &&
          pinIs(after[1], 8, 'ferry', 52.5, 67.5, true, 1)
      },
      staleDiskUnderLiveDisk() {
        const chart = start(10, 25)
        chart.sweep(6, [[2, 8]], [ship(99, 2, 8)])
        chart.sweep(8, [[3, 8]], [ship(1, 3, 8)])
        return isOrder(chart.orderAt(30, 85), { type: 'follow', id: 1 }) &&
          isOrder(chart.orderAt(24, 85), { type: 'search', col: 2, row: 8 })
      },
      laterSightingResetsOneClock() {
        const chart = start(20, 6)
        chart.sweep(0, [[2, 2], [4, 4]], [ship(5, 2, 2), ship(7, 4, 4)])
        chart.sweep(3, [[0, 1]], [ship(5, 0, 1, 'raft')])
        chart.sweep(6, [], [])
        const pins = chart.pins()
        return pins.length === 1 && pinIs(pins[0], 5, 'raft', 10, 30, false, 0.5) &&
          chart.orderAt(50, 50) === null && chart.orderAt(90, 90) === null
      }
    }),
    preserve: checks({
      liveUpdatesAndFollows() {
        const chart = start(14)
        chart.sweep(1, [[1, 2]], [ship(3, 1, 2)])
        chart.sweep(3, [[1, 2], [3, 5]], [ship(3, 3, 5, 'barge')])
        const pins = chart.pins()
        return pins.length === 1 && pinIs(pins[0], 3, 'barge', 49, 77, true, 1) &&
          isOrder(chart.orderAt(49, 77), { type: 'follow', id: 3 })
      },
      unobservedShipsNeverAppear() {
        const chart = start()
        chart.sweep(4, [[2, 0]], [ship(2, 0, 0)])
        return chart.pins().length === 0 && chart.orderAt(6, 6) === null
      },
      fadeEndsExactlyOnTime() {
        const chart = start(13, 9)
        const boats = [ship(11, 0, 4)]
        chart.sweep(4, [[0, 4]], boats)
        chart.sweep(12, [], boats)
        const pins = chart.pins()
        chart.sweep(13, [], boats)
        return pins.length === 1 && pinIs(pins[0], 11, 'tug', 6.5, 58.5, false, 1 / 9) &&
          chart.pins().length === 0 && chart.orderAt(6.5, 58.5) === null
      },
      paintOrderAndBoundaryHit() {
        const chart = start()
        chart.sweep(5, [[2, 0], [3, 0]], [ship(8, 3, 0), ship(2, 2, 0)])
        const pins = chart.pins()
        return pins.length === 2 && pins[0].id === 2 && pins[1].id === 8 &&
          isOrder(chart.orderAt(34, 6), { type: 'follow', id: 8 }) &&
          chart.orderAt(24, 12) === null
      }
    })
  }
}
