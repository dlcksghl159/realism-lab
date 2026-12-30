# Check the action without trapping the player

[Study](README.md) · [Practice card](practice.svg) · [What the engine can observe](reading.md)

This card is a static example. It receives no input. Adapt the words to the real controls. In the example, **N** and **W** stand for north and west, and **M** shows labels while held. Use this exercise only if the game intends to support those actions together.

![Try the commands separately. Hold north, add west, add labels, release labels and release the directions. At step three check both movement and labels. Repeat with an alternate binding.](practice.svg)

## Build a quiet test

1. Start from an empty practice area with a known target. Preserve the current binding. Offer an independent **Next**, **Skip** and **Back** before the first request. Keep the test unhurried and free of purchases, attacks and automatic retries. Someone who cannot use a chord should be able to choose another route immediately.
2. Show the next requested action in text with the actual binding. Separately show what the game received. For example, keep a steady indicator for each movement direction and another for the label command. Show the overlay itself too. Do not animate a success just because the instruction appeared.
3. Try each control alone. Hold two directions without the action as a negative control. Then follow the card. Keep the result on screen until the next step is chosen. If the label never appears, offer **Try another binding** without requiring the very key being tested.
4. Try every diagonal. Repeat with the action first and check both directions. Release the keys in different orders. Watch for a late overlay, a second activation or movement left behind. Return to neutral before switching bindings. Include the route back to the previous settings.
5. If the task allows it, try a toggle, a sequential command or another input device. Repeat the same movement and cancellation. A different binding can still be hard to reach. The fit of a control scheme needs a separate usability check.

Test actual switches where the game runs. Synthetic inputs delivered directly to an engine start later in the chain. On a shared machine, restrict the exercise to the practice surface and its named actions. There is no need to save typed keys, device identifiers or background input.

## Check the picture

- **On a 2D map**, put one marked bin on a diagonal pan. Verify both map axes keep moving and the right label appears on the bin. Leave another bin nearby to catch stale selection.
- **In a 3D scene**, fix the starting camera and pick a post on a clear floor. Walk forward and sideways while showing its name. Check the two ground components, the projected anchor and the first visible label. Repeat with a second post at a different depth.

A visible name with one lost direction still fails this task. If a game deliberately stops movement to inspect an object, choose a different task.

## Record a requested check before waiting for an event

Copy one row per planned case into a local test sheet. The physical column can remain unknown. A missing event must never prevent moving on.

| Requested case | Physical command independently established? | Directions received | Label action received | Overlay on correct target | Clean release | Next check |
| --- | --- | --- | --- | --- | --- | --- |
| Two directions alone | | | | | | |
| Directions, then current action | | | | | | |
| Directions, then alternative | | | | | | |
| Alternative, then directions | | | | | | |

If neither the engine's key state nor its mapped action shows a change, record **no report observed**. Leave a skipped or interrupted case unresolved. If the key reaches the game and the action does not, inspect the active map and input owner. If both arrive, follow the overlay through the camera and UI. Only a separate observation before the suspected loss can establish the missing physical event.
