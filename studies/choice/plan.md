# How far should a tap reach?

A picture of a small object and the region a game lets you select can differ. We want to make small targets easier to acquire while keeping the gaps usable. Typical cases include a pin on a map, an inventory slot and a switch on a tilted board. Empty space can cancel a selection, close a pop-up or move a character. A miss, an unintended action and a canceled action can have different costs.

The [Bubble Cursor paper](https://www.dgp.toronto.edu/papers/tgrossman_CHI2005.pdf#page=2) asks how the space around a target could help. [Shift](https://projects.csail.mit.edu/hci-reading/papers/chi2007-vogel.pdf#page=2) treats finger occlusion and the ambiguity of the contact point separately. [The Korean mobile design article on thumb reach](https://eopla.net/magazines/16609) suggests testing the actual posture. Those questions motivated this stress test. This is a software experiment with synthetic points. Do not infer tap distributions, comfort, speed or preference from it.

## Compare policies

Test three kinds of screen geometry. Use disks of varying size for pins, rounded rectangles for inventory and perspective-projected tiles for the board. Add inert UI that must consume direct hits. The data must contain narrow gaps, a mix of sizes and duplicate parts belonging to one ID. The targets are already in viewport coordinates. Clip or remove hidden parts before offering a target. We will test occlusion separately.

1. Accept only direct hits on visible artwork, front to back.
2. Expand every region by the same distance. Accept the first matching region, including overlap over a neighbour. Also try this with the explicit direct hit checked first.
3. Protect exact hits. In a gap, take the nearest centre among regions within reach. Compare with the nearest boundary and with leaving close decisions to the player. Treat parts of one control as one candidate. Break a distance tie by abstaining.

Use CSS pixels as a common unit for this comparison. Try reaches 4, 8, 12 and 16. For the nearest boundary try leads of 0, 2, 4, 6 and 8 over the second nearest distinct ID, measured even if it falls just outside the expansion. Use a finite cutoff. An exact hit on a blocker always stays blocked.

## Define a challenge, including deliberate misses

- Derive the requested ID from the generated action before looking at a result. Sample a central anchor and a second point closer to an edge for every part of every target. Preserve clean hits. Apply radial offsets of 4, 8, 12, 16 and 24 pixels at 16 angles to both anchors. Skip anchors covered by something else. Count out-of-viewport samples separately. Repeated samples are intentional where two actions request the same coordinates.
- Add exact blank requests on a shifted screen grid within 16 pixels of an actionable shape. These are intentional blank actions. Also probe a blocker and the exact boundary between adjacent targets. Repeat with reversed target order, keeping blockers in front. Do not call an assisted hit successful just because *some* object responded.
- For requested targets count correct, wrong neighbour, no selection, and changed direct hits. Report losses of intentional blanks separately. Give every requested action equal weight within its group. Show how the decision changes if wrong actions cost one, four or sixteen misses and if deliberate blanks are rare or common.
- Start on one compact arrangement in each family. Before a second run choose at most two candidate settings and state the tradeoffs. Test them on held-out layouts with changed spacing, target sizes, orientation or perspective. Keep failures and show a point where the preferred setting loses. The new layouts test transfer inside this harness. A new game still needs measurement.
- Check the distance calculations independently for representative geometry, including thin and rotated targets. Use deterministic fixtures and an independent selection implementation for the reported counts. Check the visualised result in a browser.

## Test commitment separately

Which object is near a point and whether a press can still trigger an action are different questions. Cover a moved target, a replaced object with the same slot, interruption, drag-out, repeated release and another pointer. Preserve an immediate gameplay action where timing requires it. For taps on a menu or turn-based board, try delaying commitment until release. Provide a route without dragging and check keyboard operation separately. See [W3C on dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements) and [Xbox guidance on input errors](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107).
