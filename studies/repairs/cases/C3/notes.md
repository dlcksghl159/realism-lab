# A moving price list — evaluation notes

Try a temporary discount. Hold Buy, lower the cost, restore the original cost, then deliver another down event before releasing. The original press has already been canceled. Checking only the final offer at release misses the intervening change. A fresh press after release should work normally.

- **Symptom** checks follow the visible cursor and button through insertion, replacement and repricing. They check what gets bought and whether focus still follows an ID while idle.
- **Transfer** checks interrupt the hold through stock changes, repeated input or navigation, and change the window size between scenarios. A reorder followed by loss of the item exercises the fallback from its most recent position.
- **Preserve** checks cover a static purchase, blocked movement, skipping unavailable rows, nearest-row ties, minimal scrolling, short lists and the empty state. Canceling every time the list refreshes would lose a valid purchase when only a different price changed.

One implementation can retain the authorized offer and button state separately. Another can use explicit states for released, pressing and canceled-until-release. The checks compare visible rows and purchase commands against hand-traced event sequences. They cannot show animation timing, controller hardware behavior or whether an inventory server accepts the order.

## Preflight

An offer can move and change price in a single refresh. The ID survives, which keeps focus. The quote has changed, which cancels the pending purchase. A focus rule that treats a price change as a removal would look correct when old and new row numbers match.
