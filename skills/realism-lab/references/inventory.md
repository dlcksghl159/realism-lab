# What did the player actually spend?

Start with one action the player cares about. Find the latest moment they can still change their mind. Trace an item from preview, reservation and settlement to [a saved game](history.md). Include the first cancellation and the first failure.

## A ledger small enough to inspect

Keep counts in the smallest whole unit the game needs. Identify the item definition, individual instance or stack, owner, location, quantity and durability where relevant. The same sword in two hands can mean a duplicate draw or two physical copies. Inspect both state and presentation.

| At this step | In store | Held there | In transit | Delivered | Free in store |
| --- | ---: | ---: | ---: | ---: | ---: |
| Quote six of ten | 10 | 0 | 0 | 0 | 10 |
| Hold | 10 | 6 | 0 | 0 | 4 |
| Move onto cart | 4 | 0 | 6 | 0 | 4 |
| Arrive at workshop | 4 | 0 | 0 | 6 | 4 |

Held is part of store. Free excludes held. Total copies count store, transit and delivered exactly once. Mark minting, destruction or a conversion as a separate event. Reconcile after every step. Interrupt the cart, fill the destination and cancel a second order for the same stock.

## Show a shortage a player can check

Suppose a shop owes each guest one item, and some guests accept alternatives. Item totals alone can mislead. If two people will take citrus or mint but neither wants flowers, the last citrus and mint must stay available even if neither person demands citrus specifically.

Copy this into an ES module beside `SKILL.md`. A ticket lists the bin numbers it accepts. A guest takes one unit from exactly one of them.

```js
import { checkStock } from './scripts/stock.mjs'
const orders = [[0, 1], [0, 1]]
const shelf = checkStock([1, 1, 3], orders)
console.assert(shelf.possible && shelf.spare.join() === '0,0,3')
const after = checkStock([0, 1, 3], orders)
console.assert(!after.possible && after.short.need === 2)
console.assert(after.short.supply === 1 && after.short.bins.join() === '0,1')
const oneGuest = checkStock([1, 1], [[0, 1]])
console.assert(oneGuest.spare.join() === '1,1')
console.assert(!checkStock([0, 0], [[0, 1]]).possible)
```

- Report the actual group. “Two guests need citrus or mint. You would have one.” Let the player inspect those tickets. In a deduction game, put the explanation behind an optional hint. Compare [how much information the player needs](economy.md).
- Each value of `spare` is an individual allowance if every other bin stays fixed. **Recheck the final basket.** For infeasible inputs `short` names a group with the largest deficit and `spare` is null. In a tie the helper prefers fewer bins and then the smaller bit mask. Each `limits[i]` gives the tightest group containing bin i.
- In Godot 4 copy [stock.gd](../scripts/stock.gd) into the project and call the static `check_stock(stock, requests)` with integer Arrays. Check for an `error` key before reading the result. The [JavaScript module](../scripts/stock.mjs) throws on invalid inputs. Neither helper places a hold or predicts future arrivals.
- The helpers count all groups of up to twelve item types. Runtime grows with the number of types times two to that power, plus the number of options. Run on a changed quote. For a larger inventory, solve just the affected group when independent, or use a capacity matching or flow solver. Multi-item recipes, costs, substitutions at different ratios and deadlines need their actual constraints.

## Settle the preview once

1. Quote the recipe and compute a candidate state without changing the live store. Check permissions, prices, ingredients, tool state, capacity after consumption, destination stacking, output units and any queued claims. A full bag might fit the result after the recipe frees a slot. Preview the same calculation used at commit.
2. On acceptance validate the current revision and offer identity. On conflict refresh the state and show what changed before another commitment. A stale quote and a retry of a committed request require different responses.
3. Apply one complete transition. Persist the receipt and the settled result together where the system supports it. Use the project's authoritative transaction or reconciliation path for networked inventory. Follow its documented identity, retry, expiration and consistency rules. A retry of the same operation keeps the same identity. A second intentional purchase needs its own identity.
4. Animate what settled. Block a second commit from a held input. On load, reconstruct the presentation from the committed state. A sparkle, item flight or sound ending must never mint a second reward. See [event ownership](markers.md).

## Break it

- Repeat confirm on the first and last animation frames. Close the window and reload after acceptance but before the receipt arrives. Confirm in another tab. Compare the number of accepted actions, rewards and receipts.
- Stack a damaged copy with a new one, merge in several orders and split again. Decide how the instance attributes, age and rounding survive. Add a yield bonus to a recipe that returns a mold. Count the molds after ten batches.
- Remove the selected row while its details are open. Preserve identity through sorting and filtering. If it is gone, move to a predictable neighbor or the list heading. [Return focus](menus.md) without immediately firing another action.
- Rehearse a bad configuration with the right amount and the wrong unit. Inspect the receipt and actual change in the same frame. Test an unavailable item with the longest [translated name](locale.md).

For concrete service examples see [PlayFab inventory operations](https://learn.microsoft.com/en-us/gaming/playfab/economy-monetization/economy-v2/inventory/) and [retry identity](https://learn.microsoft.com/en-za/gaming/playfab/economy-monetization/economy-v2/tutorials/idempotent-transactions-and-retries). Verify the API and limits used by the project before adopting the pattern.
