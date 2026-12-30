// Controller-operated shop in a 2D climbing game. Call methods in event
// order. Events are synchronous, with no deadlines or implicit repeats.
// capacity is the number of complete rows on screen, an integer 1..8.
// The shop starts empty. refresh supplies a whole, ordered array of offers:
// { id: unique nonempty string, cost: positive integer, enabled: boolean }.
// IDs represent the same goods across refreshes. Input is read-only.
export function createShop(capacity) {
  let offers = []
  let focus = -1
  let first = 0
  // An interrupted press stays held until release, but loses its purchase.
  let held = false
  let pendingBuy = null

  // If focus is lost, choose the enabled row closest to the old
  // zero-based index. Prefer the later row on a tie. With no previous
  // focus, choose the first enabled row. Use -1 if none are enabled.
  function nearest(index) {
    let best = -1
    for (let i = 0; i < offers.length; i++) {
      if (!offers[i].enabled) continue
      if (best < 0 || Math.abs(i - index) <= Math.abs(best - index)) {
        best = i
      }
    }
    return best
  }

  // Keep the first visible index when possible. Clamp it so the window
  // stays full if there are enough rows. Then scroll the minimum number
  // of rows to reveal focus. With no enabled row, show the top.
  function reveal() {
    first = Math.min(first, Math.max(0, offers.length - capacity))
    if (focus < 0) first = 0
    else if (focus < first) first = focus
    else if (focus >= first + capacity) first = focus - capacity + 1
  }

  function setFocus(index) {
    focus = index
    const offer = offers[focus]
    if (pendingBuy && (!offer || offer.id !== pendingBuy.id || offer.cost !== pendingBuy.cost)) {
      pendingBuy = null
    }
    reveal()
  }

  function refresh(items) {
    const id = offers[focus]?.id
    offers = items.map(item => ({ ...item }))
    const retained = offers.findIndex(offer => offer.enabled && offer.id === id)
    setFocus(retained >= 0 ? retained : nearest(focus))
  }

  // direction is +1 (down) or -1 (up). Skip unavailable rows without
  // wrapping. A blocked direction leaves the selection alone.
  function move(direction) {
    if (focus < 0) return
    let next = focus + direction
    while (next >= 0 && next < offers.length) {
      if (offers[next].enabled) {
        setFocus(next)
        return
      }
      next += direction
    }
  }

  // Buy button. The device may send repeated down events while held.
  // up returns exactly { type: 'buy', id, cost } or null. Actually
  // spending coins and changing inventory are handled by the caller.
  function down() {
    if (held) return
    held = true
    if (focus < 0) return
    const { id, cost } = offers[focus]
    pendingBuy = { type: 'buy', id, cost }
  }

  function up() {
    const purchase = pendingBuy
    held = false
    pendingBuy = null
    return purchase
  }

  // view returns the first visible index and the visible rows, including
  // unavailable ones. focused draws the cursor. pressed draws a depressed
  // button on the offer that would be bought if released now.
  function view() {
    const rows = offers.slice(first, first + capacity).map((offer, i) => ({
      id: offer.id,
      cost: offer.cost,
      enabled: offer.enabled,
      focused: first + i === focus,
      pressed: pendingBuy !== null && first + i === focus
    }))
    return { first, rows }
  }

  return { refresh, move, down, up, view }
}
