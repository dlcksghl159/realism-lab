# One change, then another pick

Written after the [opening report audit](audit.tsv) and before computing the experiment. The strict selection rule yields history in [2533](https://github.com/mapbox/mapbox-gl-js/issues/2533). The opener distinguishes successful drawing from continued interaction. A permissive title reading can anticipate the edit already.

Transfer just this question. When a solid region takes on a pattern during play, can the player still target it? Replace the application's edit with hover feedback in an original game. The predicted mechanism is ours. We make no claim about how Mapbox takes input.

## Setup

The player assigns a unit to a bridge or to the channel behind it. The design specifies which parts of the bridge take an order. No pointer capture. Each tick tests the cursor against the current state. A bridge hit turns the highlight on, a channel hit turns it off. Recompute every tick at the same address. Test both ways to arrive, from an unmarked board or from a marked one. No delay, stale frame or blending.

Use a 160 × 100 viewport and all pixel centers. The deck in local units spans `−4 < u < 4` and `−3 < v < 3`. In the striped shape retain both side rails of width 0.5 and three planks where `−3 < v < −2`, `−1 < v < 0` or `1 < v < 2`. Otherwise the channel shows through.

- Flat 2D map. Use 12 pixels per unit. Put the origin at the display center with positive axes right and up.
- 3D board. Camera-space position is `(u, 3v/5, 9 + 4v/5)`, looking along positive depth. Use a pinhole with focal length 108 pixels and the same center. The near end is at negative `v`.

Compute reference ownership by projecting the physical deck pieces into screen polygons. Check pickers independently by mapping each pixel center back to local coordinates. Require agreement on the masks and fail on boundary ties. Exclude points outside the enclosing deck rectangle from the main counts. Check them separately for false bridge picks.

## Alternatives

1. **Displayed alpha** accepts the parts currently painted. The image has only opaque and clear texels.
2. **Rectangle** accepts the full deck extent.
3. **Start shape** records the idle footprint once at load.
4. **Current shape** tests pickable pieces for the current game state, ignoring decorative changes. This is the authored target rule implemented in the opposite direction from the reference.

For each address, pair the next owner from cold and hot. Count persistent alternation, a stable but history-dependent choice, and a unique wrong owner separately. The desired owner is stable across both starting states. Report integer counts with the deck denominator. A first cold pick alone should miss the predicted alternation. Compare the complete highlighted images of paint and slats separately from input.

## Expected failures

First run only the two base scenes. Then unseal the fixed challenges below, without changing the methods or scoring. Both views run throughout.

| Scene | Idle appearance | Highlight | Desired bridge area | Prediction |
| --- | --- | --- | --- | --- |
| Tint, negative control | Solid | Solid recolor | Full | All agree. |
| Paint | Solid | Stripes | Full | Displayed alpha cycles in clear stripes. |
| Slats, challenge | Stripes | Stripes recolored | Striped | Rectangle steals orders from the channel. |
| Glow, challenge | Stripes | Solid | Striped | Displayed alpha keeps the old owner in the slots. |
| Open, challenge | Stripes after an explicit opening action | Stripes recolored | Striped | Both the rectangle and a full shape saved before opening steal orders. |

In Open the deck was solid at load. The opening action finishes before both arrival tests. The highlighted palette is the same for Paint and Slats. Also reverse plank order, exchanging gaps and planks between the rails, on both views. Flat totals should persist. Perspective may change their magnitude. No user behavior, hardware result or ranking of real engines is implied.
