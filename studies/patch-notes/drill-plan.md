# Four posts and a sealed lens

**Follow-up fixed after reading the notes and the counts, before running the model.** We designed the example to expose a specific mistake. The cases below are constructed. They are neither a held-out test of the topic rules nor a forecast of play.

## The choice

[Brogue CE 1.14](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14) describes a repair to target assistance around unidentified equipment. [Pioneer in February 2023](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203) lists target selection and cycling. We borrow the two questions. What may assistance know? What happens when someone presses Next again? Keep the lab’s [paired hidden paths](../watch/) idea, then compare ordered selections with the counts at each individual press.

In our own scene four survey posts carry different coatings. A scanner can favor striped posts, favor dotted posts or be put away. When the scanner is active its lens is one of the first two. A cover hides which. All four posts are valid. Inspection opens the cover. Only then should the default selection favor a strong return. This timing is a choice for our scene.

## Same view in two games

A 640 × 360 display has origin at top left. Start 2D sprites A, B, C, D at x positions 192, 304, 336, 448 and y positions 180, 116, 244, 180. Move them left by 64, 32, 64, 32 pixels respectively per unit camera travel. In 3D use a pinhole with focal length 256 pixels and center (320, 180). Look along positive Z with positive Y up. Move the eye right by the same travel. World positions in order are (−2, 0, 4), (−1/2, 2, 8), (1/4, −1, 4), (4, 0, 8).

Use travel k / 256 for k = 0, each integer from 248 through 264, and 512. These poses deliberately surround the crossing of B and C. Retain the integer column containing the center, rounding down. Even at a shared column the posts have distinct rows, visible IDs and independent controls. Compare the two projections exactly. Count a matched case only once.

## Sealed and open

Give each post one of three coatings, striped, plain or dotted. Test all assignments, including repetitions. Score the favored coating +1, plain 0 and the other −1. Compare the two lenses at every assignment and pose. Do not change the display, the current selection or the input between a sealed pair.

- **Rank by return.** Sort by descending score, then column and letter.
- **Mask.** While sealed, start with the same ranked list, hide the score and use a stable sort by column. After inspection use the original ranking.
- **Map.** Always sort by column then letter.
- **Switch.** Use map order while sealed and ranked order once inspected.

With no selection, take the first post. With a selection, go to its successor, wrapping around. Start manually on each post and preserve the starting letter throughout the comparison. Test these separately.

1. While sealed, do the sets of options agree? At each of the next four presses, do destination counts pooled across the four starts agree?
2. Does the **default** agree? Starting at a given post, when do the ordered traces first disagree within four presses? Count affected views and starts. Test for the case where the first press passes and the second fails.
3. Once open, does the default attain the greatest available return? Give full credit to ties. Repeat with the list of posts supplied in a different order to check the public tie rule.

We expect reversing two score groups can rotate a list without changing any successor. A third coating may break this. A masked score could still matter at equal columns through the order received. Keep both negative controls. Derive counts independently of the sorting routine.

## Try to break the recommendation

Leave the scanner sealed. Keep all four posts present. For every strictly increasing triple of poses and its reverse, put the initial selection on each of the four letters. Press Next once at each pose. Compare a fresh map sort at each press with keeping the first order for the whole gesture. Continue to project the highlight at the selected post’s current position.

Count traces that visit all four posts exactly once including the starting selection. Separately count traces in which each step takes the immediate successor in the current map. These promises can conflict. Give a short witness if they do. Keep coverage and current adjacency separate, with no preference weight or assumption about frame rate.

## Additional test after the first two moving policies

We saw 3,570 repeated visits under live order and 4,165 failures of current adjacency under pinned order. An immediate successor is unique, so the 3,570 traces failing under live order cannot satisfy both promises. Try a third policy on exactly these traces. Take the first unvisited post in current circular order. We expect it to cover all four on every trace and take the immediate successor throughout on exactly 4,182 traces. Check that advantage over pinning and count **individual presses** that depart from the immediate neighbor too. The full-trace and individual counts answer different questions. Keep all four targets present.

Also count the sealed views for which no single default can give a strongest return through both lenses. A common strongest default should exist only when all four posts have the same coating.

## Further challenge after trying the skip policy

Skipping previously visited IDs covered the roster with at most one departure per trace in our camera sweep. Going back across that same crossing also gave no example where pinning needed fewer departures. Remove the restriction to a single crossing. Hold the first circular order ABCD and start on A. For each subsequent press try all six circular orders of the four letters, writing A first to remove rotations. Compare Skip and Pin on all 36 ordered pairs and retain the first case in alphabetical order where Pin does better, if one exists. Compare both with the best covering path among the six possible routes, allowed to see all three orders in advance. This small challenge deals in orders, without assuming a particular camera trajectory.
