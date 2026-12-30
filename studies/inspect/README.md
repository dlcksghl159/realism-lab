# Can you keep the price in view?

Hover over part A. Move toward its price, then onto **Check**. Once the whole price comes into view, try to keep it clear. On this shelf, taking the first opportunity to see the price can leave you with **no route to Check**. Approach from lower down and both cursors work.

![Two routes pass through the same gap. From the first stop the left hotspot has a 13-step way around the price and the middle hotspot has none. From the second stop either can reach Check in one step.](routes.svg)

## A suggestion from a player

In [a Fields of Mistria discussion, reply 7](https://steamcommunity.com/app/2142790/discussions/0/4520010593954705339/), a player using Microsoft Magnifier described leaving the inventory square while trying to see its description. They suggested keeping the description open until the pointer reaches another item. [Björn Chilla’s account in German](https://www.gamestar.de/artikel/blind-spielen-sehbehindert,3433572.html) describes how freeing the pointer in Fernbus Simulator let him inspect the interface with a magnifier.

We tried those ideas on an invented shelf. [W3C’s hover guidance](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) prompted a second question. Can a large cursor itself hide the detail? All results below come from geometry. We tested no game, device or player.

## Can the pointer get there?

Our system pointer moves a 13 × 9 view over a 39 × 21 board. The game cursor controls hover and Check. They start together on A. Move one cell horizontally or vertically. Each cursor covers a solid 3 × 2 rectangle with its active point, or hotspot, at the top left. Only the hotspot triggers hover.

A stop counts if A’s card has stayed open and its whole **A 17** field fits inside the view, clear of both cursors. Edges may touch. For Check, the pad must also fit in the view and the game cursor’s hotspot must be on it. The pad itself can be partly under the cursor.

The closed shelf has seven 3 × 3 items stacked in columns 12 to 14. Shift the top one four cells right to open the pictured gap. If we force the card open, both layouts offer the same 28 clear stops with the cursors together.

We searched all reachable positions. Each pair gives the fewest moves to **see the price / reach Check with the price clear**. Here the price may disappear between stops. Losing A’s card ends the attempt.

| Moves | Card rule | Closed shelf | With a gap |
| --- | --- | --- | --- |
| Both | Hover item or card | none / none | none / none |
| Both | Keep across blanks | none / none | 31 / 37 |
| Both | Pin A | 20 / 21 | 20 / 21 |
| Game only | Pin A | none / none | none / none |
| System only | Game stays on A | 20 / none | 20 / none |

Under Hover, the empty space between A and the card closes it. Keeping A across blanks allows the detour. Pinning A allows travel over other items. Moving just the system pointer exposes the price while the game cursor stays on A. Moving just the game cursor reaches the pad while the view stays behind.

[Windows Magnifier](https://support.microsoft.com/en-us/accessibility/windows/magnifier/chapter-2-choosing-view) offers pointer tracking and centering. [Unity’s virtual mouse](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/api/UnityEngine.InputSystem.UI.VirtualMouseInput.html#UnityEngine_InputSystem_UI_VirtualMouseInput_cursorMode) can draw a software cursor or move an available system cursor. The model assumes immediate centering, clamped to the board. Check which pointer actually moves the view.

## Can the price stay clear?

Keep A across blanks on the open shelf. Move both cursors together. This time, keep the price clear **from the first full view until Check**. First let the pointer cover nothing as a control. Then use the same solid rectangle with two different hotspots in its top row. The last two columns give total moves from A.

| Cursor | Clear stops | Via first sight at 31 | Via later sight at 36 |
| --- | --- | --- | --- |
| No coverage | 56 | 37 | 37 |
| Left hotspot | 28 | 44 | 37 |
| Middle hotspot | 24 | none | 37 |

At stop 1, go five down and one right. You reach Check at step 37, but either solid cursor covers part of the price on steps 32 through 35. With the left hotspot, go seven right, five down and one left to stay clear. With the middle hotspot every crossing is blocked. Both versions can instead take the lower branch to stop 2, then move right once.

To trace it by hand, start counting at (0, 0) in the top left. A is at (6, 10). The price occupies columns 25 to 30 and rows 9 to 11, with Check in the three rows below. Fitting the price requires a hotspot in columns 24 to 31 and rows 7 to 13. The detour through the gap must reach row 2 or higher. That makes (24, 7) the unique earliest view.

## A gap in a 3D shop

Keep the top tile centered at (17, 1). Bring it toward the camera along the same ray. The lower tiles end at x = 14.5. Can the pointer still slip between them and the top tile to reach Check while keeping A across blanks?

| Depth | Left edge | 1 cell | 1/2 cell | 1/4 cell |
| --- | --- | --- | --- | --- |
| 10 | 15.5 | yes | yes | yes |
| 7.5 | 15 | no | no | yes |
| 6 | 14.5 | no | no | no |

At depth 7.5 a finer step restores the route through x = 14.75. At depth 6 the edges meet. The camera’s focal length is ten cells. A square three units wide faces it, so the projected left edge is 17 − 15 / depth. A legal column must lie strictly between the edges. These synthetic moves all start at the same point.

## What to ask during play

Try the direct path and a detour with the player’s own setup. Ask when the detail first became useful and whether it needed to stay in view. Record both pointers, the displayed crop, the active item and which control receives a press. Test switching to the next item as well.

Change the price while the card is pinned. Our Check accepts A at 17, rejects A at 18, rejects B at 17 and rejects a missing item. Nothing buys an item. The route lengths say nothing about reading time or comfort.

From the repository root, run Python 3.10 or later.

```sh
python -B -S studies/inspect/check.py
```

The [offline check](check.py) verifies the [routes](routes.py), projected hit areas, quote changes, tables and [drawing](drawing.py). Add `--tables` to print the results.

Code is [MIT](../../LICENSE). Original writing, diagram and results are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Linked materials remain with their owners.
