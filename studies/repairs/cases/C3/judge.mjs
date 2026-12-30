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

function stock() {
  return {
    rope: { id: 'rope', cost: 9, enabled: true },
    hook: { id: 'hook', cost: 15, enabled: true },
    chalk: { id: 'chalk', cost: 3, enabled: true },
    lamp: { id: 'lamp', cost: 18, enabled: true },
    sold: { id: 'shoes', cost: 20, enabled: false }
  }
}

function panelIs(shop, first, visible, focus = null, pressed = null) {
  const panel = shop.view()
  return panel.first === first && panel.rows.length === visible.length &&
    visible.every((offer, i) => {
      const row = panel.rows[i]
      return row.id === offer.id && row.cost === offer.cost &&
        row.enabled === offer.enabled && row.focused === (offer.id === focus) &&
        row.pressed === (offer.id === pressed)
    })
}

function bought(order, id, cost) {
  return order != null && Object.keys(order).length === 3 &&
    order.type === 'buy' && order.id === id && order.cost === cost
}

export function evaluate(game) {
  function start(capacity, offers) {
    const shop = game.createShop(capacity)
    shop.refresh(offers)
    return shop
  }
  return {
    symptom: checks({
      cursorAndButtonMoveTogether() {
        const { rope, hook, chalk } = stock()
        const shop = start(2, [rope, hook])
        shop.down()
        shop.refresh([chalk, { ...rope }, hook])
        return panelIs(shop, 0, [chalk, rope], 'rope', 'rope')
      },
      releaseBuysHeldOffer() {
        const { rope, hook, chalk } = stock()
        const shop = start(2, [rope, hook])
        shop.move(1)
        shop.down()
        shop.refresh([chalk, rope, { ...hook }])
        return bought(shop.up(), 'hook', 15) && panelIs(shop, 1, [rope, hook], 'hook')
      },
      idleCursorFollowsOffer() {
        const { rope, hook, chalk, lamp } = stock()
        const shop = start(2, [rope, hook, lamp])
        shop.refresh([chalk, lamp, hook, rope])
        return panelIs(shop, 2, [hook, rope], 'rope')
      },
      sameSlotDifferentGoods() {
        const { rope, hook, chalk, lamp } = stock()
        const shop = start(3, [rope, hook, lamp])
        shop.move(1)
        shop.down()
        const replacement = { ...chalk, cost: hook.cost }
        shop.refresh([rope, replacement, lamp])
        return panelIs(shop, 0, [rope, replacement, lamp], 'chalk') && shop.up() === null
      },
      newPriceWithdrawsButton() {
        const { rope, hook } = stock()
        const raised = { ...rope, cost: 12 }
        const shop = start(2, [rope, hook])
        shop.down()
        shop.refresh([raised, hook])
        return panelIs(shop, 0, [raised, hook], 'rope') && shop.up() === null
      }
    }),
    transfer: checks({
      heldOfferMovesAndChangesPrice() {
        const { rope, hook, chalk } = stock()
        const raised = { ...rope, cost: 12 }
        const shop = start(2, [rope, hook])
        shop.down()
        shop.refresh([chalk, raised, hook])
        return panelIs(shop, 0, [chalk, raised], 'rope') && shop.up() === null &&
          panelIs(shop, 0, [chalk, raised], 'rope')
      },
      restoredPriceAndRepeatCannotRearm() {
        const { rope, hook } = stock()
        const shop = start(2, [rope, hook])
        shop.down()
        shop.refresh([{ ...rope, cost: 8 }, hook])
        shop.refresh([rope, hook])
        shop.down()
        if (!panelIs(shop, 0, [rope, hook], 'rope') || shop.up() !== null) return false
        shop.down()
        return bought(shop.up(), 'rope', 9)
      },
      unavailableThenAlone() {
        const { rope, hook, lamp } = stock()
        const shop = start(2, [rope, hook, lamp])
        shop.move(1)
        shop.down()
        const paused = { ...hook, enabled: false }
        shop.refresh([rope, paused, lamp])
        if (!panelIs(shop, 1, [paused, lamp], 'lamp')) return false
        shop.refresh([hook])
        return panelIs(shop, 0, [hook], 'hook') && shop.up() === null
      },
      moveAwayAndBack() {
        const { rope, hook, sold } = stock()
        const shop = start(2, [rope, sold, hook])
        shop.down()
        shop.move(1)
        shop.move(-1)
        return panelIs(shop, 0, [rope, sold], 'rope') && shop.up() === null
      },
      downBeforeStockArrives() {
        const { rope, sold } = stock()
        const shop = start(3, [sold])
        shop.down()
        shop.refresh([sold, rope])
        shop.down()
        return panelIs(shop, 0, [sold, rope], 'rope') && shop.up() === null
      },
      oneRowWindowScrollsBack() {
        const { rope, hook, sold, lamp } = stock()
        const shop = start(1, [rope, sold, hook, lamp])
        shop.move(1)
        shop.move(1)
        shop.down()
        shop.refresh([lamp, sold, hook, rope])
        return panelIs(shop, 0, [lamp], 'lamp', 'lamp') && bought(shop.up(), 'lamp', 18)
      },
      fallbackUsesMostRecentIndex() {
        const { rope, hook, chalk, sold, lamp } = stock()
        const shop = start(2, [rope, hook, lamp])
        shop.refresh([chalk, hook, rope, lamp])
        shop.refresh([chalk, hook, sold, lamp])
        return panelIs(shop, 2, [sold, lamp], 'lamp')
      }
    }),
    preserve: checks({
      onePurchasePerRelease() {
        const { rope, hook } = stock()
        const shop = start(3, [rope, hook])
        if (shop.up() !== null) return false
        shop.down()
        shop.down()
        return panelIs(shop, 0, [rope, hook], 'rope', 'rope') &&
          bought(shop.up(), 'rope', 9) && shop.up() === null &&
          panelIs(shop, 0, [rope, hook], 'rope')
      },
      skipSoldRowsAndRevealMinimally() {
        const { rope, hook, lamp, sold } = stock()
        const shop = start(3, [rope, sold, hook, lamp])
        shop.move(1)
        if (!panelIs(shop, 0, [rope, sold, hook], 'hook')) return false
        shop.move(1)
        shop.move(-1)
        return panelIs(shop, 1, [sold, hook, lamp], 'hook')
      },
      blockedMoveAndOtherPriceChange() {
        const { rope, hook, sold } = stock()
        const shop = start(2, [sold, rope, hook])
        shop.down()
        shop.move(-1)
        shop.refresh([sold, { ...rope }, { ...hook, cost: 13 }])
        return panelIs(shop, 0, [sold, rope], 'rope', 'rope') && bought(shop.up(), 'rope', 9)
      },
      losingFocusTieAndShorterList() {
        const { rope, hook, sold, lamp } = stock()
        const shop = start(2, [rope, hook, lamp])
        shop.move(1)
        shop.refresh([rope, sold, lamp])
        if (!panelIs(shop, 1, [sold, lamp], 'lamp')) return false
        shop.refresh([rope])
        return panelIs(shop, 0, [rope], 'rope')
      },
      emptyAndUnavailable() {
        const { rope, hook, lamp, sold } = stock()
        const shop = start(1, [rope, hook, lamp])
        shop.move(1)
        shop.refresh([sold, { ...hook, enabled: false }])
        if (!panelIs(shop, 0, [sold])) return false
        shop.refresh([])
        shop.down()
        return panelIs(shop, 0, []) && shop.up() === null
      }
    })
  }
}
