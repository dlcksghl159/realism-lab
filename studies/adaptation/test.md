# Two approaches to one marker

Recorded on 30 December 2026 after reading the manuals and before running the model. See the [source plan](plan.md) and [what changed the test](reading.md).

The original idea was a parked view versus one that follows the pointer. The manuals distinguish moving at the edge from staying near the center. That adds a third case whose history can survive the return trip. Mouse tracking, focus tracking and a game's own cursor may be different things.

## Claim to challenge

Keep the game frame, pointer and readout identical at a stop. Can two ways of approaching it produce different clipping after an external full-screen enlargement? Would stacking two cells help in both directions?

Construct the dimensions **by hand** to put each alternative near an edge. Expect a stationary view to help at the center, a tracking view to help at distant stops and a reversal for the two cell layouts on perpendicular routes. A match is a constructed witness. It gives no estimate of how often this happens.

## One small task

Select a location. Check its marker and two fields at the same instant, before moving again. Think of a bin ID and quantity. They must all fit, including the box around each field. The game draws the information only for the active location. It never scrolls under the pointer. Keep the selection logic, positions, displayed data and pixel sizes constant when changing the arrangement. Ignore occlusion, lettering, outlines outside the boxes and motion between stops.

Use a 960 × 540 output and integer **source pixel edges**. Positive y goes down. The middle location is (480, 270). Mark it with a centered 16 × 16 square. The far locations use the same marker. Each of the two cells measures 56 × 24. No gap between cells. A row is 112 × 24. A stack is 56 × 48. These numbers define the drawing, with no claim about text size or readability.

| Route | Absolute excursion from middle | Absolute offset of far stop | Position of both layouts at each stop |
| --- | --- | --- | --- |
| Across | 280 in x | 192 in x | Center horizontally, top 16 below pointer |
| Along a column | 164 in y | 108 in y | Center vertically, left 16 after pointer |

Run both signs. Start at the middle, move out to the excursion, come partway back to select the far location, then select the middle. Only the two selections count. A large excursion sets the history. There is no requirement to read, acquire or control a target at the turning point.

Use a flat 2D board and a 3D shelf. Cross **both routes with both scenes** to keep scene type separate from direction. For the board use pixel coordinates. For the shelf use camera coordinates and project to (480 + 432 X/Z, 270 − 432 Y/Z). Use (0, 0, 10) at the middle. The other anchors are (−4, 0, 9), (8, 0, 18), (0, 3, 12) and (0, −2, 8). The pointer travels in screen space. Score the projected marker and label in that space. No other 3D geometry is required.

## Who controls the second view?

- **Whole.** Keep the whole game output. This catches a bad layout before any external enlargement.
- **Parked.** Keep one 320 × 180 rectangle centered on the middle location. Also try a stationary rectangle centered halfway between the two stops with advance knowledge of the route. Can a single stationary rectangle of this size serve both choices of sign?
- **Centered.** Center the same size rectangle on the pointer at each step. Keep every edge on the screen.
- **Edge.** Start like Parked. For each point, including the excursion, shift by the minimum distance along each axis that puts the pointer inside. Count touching as contained. Start with no pointer inset, then try **all integer insets from 0 through 72** on both axes. The inset constrains the pointer only. Keep every crop on the screen.

These are idealizations. No lag, input capture, camera assist, display scaling, overshoot or operating system implementation is being measured. We supply the pointer track, including any off-crop point in stationary cases. A crop showing both stops does not establish that someone could follow the whole route.

## What would overturn the example?

At each selection record the crop, the marker fit and all four amounts missing from the readout. A pass needs full containment of both marker and readout. Measure how much manual pan would bring them back if the selection could stay active. Verify the crop by an independent search over legal integer origins. Keep the edge cases in which the marker itself is clipped.

At the middle, intersect the two possible Edge views for each route. Test whether either arrangement could fit even if the game could place it anywhere. Also inspect the common region across all four approaches. If it can hold both fields plus the marker, the proposed impossibility needs more work. A card may remember the route or move with a known external view. No claim about a single placement survives such a change of assumptions.

Report the smallest witness and the conditions where it disappears. If the rotation check differs between 2D and 3D after matching their projected footprints, first check the camera transform.
