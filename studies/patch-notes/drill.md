# Four posts and one hidden preference

**What to ship depends on the promise of the control.** In this drill the player may select any survey post. The scanner should keep its preference quiet while the cover is closed. Once opened, its first suggestion should give the strongest return. If a game uses selection to *introduce* that information, set the reveal point earlier.

The [source games](reading.md) prompted the question. The lab already [compares hidden paths](../watch/#two-hidden-turns) and [asks when a player may act on a clue](https://dlcksghl159.github.io/realism-lab/library/?note=p793#results). This test follows an ordered control across a projection tie. [Advance design](drill-plan.md) · [Implementation](cycle.py) · [Independent checks](check.py)

## Set up the view

Place A through D at distinct heights or columns. Each can carry stripes, dots or plain paint. The lens favors stripes or dots. Give matching paint a score of 1, plain paint 0 and the opposite pattern −1. All four remain selectable.

| Post | Sprite center at rest | Left shift per unit | 3D position |
| --- | --- | ---: | --- |
| A | 192, 180 | 64 px | −2, 0, 4 |
| B | 304, 116 | 32 px | −0.5, 2, 8 |
| C | 336, 244 | 64 px | 0.25, −1, 4 |
| D | 448, 180 | 32 px | 4, 0, 8 |

In 2D subtract shift times travel from each x. In 3D move the eye right by travel `t`. The display is 640 × 360. Use `x = 320 + 256(X − t)/Z` and `y = 180 − 256Y/Z`. Both constructions give the same centers. At `t = 1`, B and C occupy column 272, **128 pixels apart vertically**. They can share a sort key without hiding one another. The [diagram](posts.svg) shows the leftmost 544 columns.

Take the floor of x as the column. Use `t = k / 256` with k at 0, every integer from 248 to 264, and 512. We packed poses around the crossing deliberately. All 81 coating assignments at these 19 poses give **1,539 views**, counted once across the matched projections. Compare both lenses at every view.

## What the player can see

| Policy | Cover closed | Cover open |
| --- | --- | --- |
| Rank | Highest return first, then column, then letter | Same |
| Mask | Feed the ranked list into a stable sort by column alone | Rank |
| Map | Sort by column then public letter | Same |
| Switch | Map | Rank |

[Python’s stable sort](https://docs.python.org/3/howto/sorting.html#sort-stability-and-complex-sorts) preserves the input order of equal keys. For [the illustration](posts.svg), give A and D stripes, leave B plain and give C dots. At the tie the stripe lens ranks **ADBC**, the dot lens **CBAD**. Sorting those lists by column produces **ABCD** and **ACBD**. The default is A in both. Manually start on D. The next two choices are A then B, or A then C.

[Godot’s array comparator](https://docs.godotengine.org/en/stable/classes/class_array.html#class-array-method-sort-custom) allows equal entries to change order. The exact traces here depend on Python’s rule. In either case supply a final key independent of the hidden preference. Alphabetical order works here because the letters are public, stable and unique. Duplicate translated names or an index assigned after ranking can defeat that assumption. Our check reverses incoming storage for every view and tries all 24 storage orders for the illustrated paint assignment at every pose.

On a build, attach a temporary ID to each visible post. Capture the incoming order, the displayed column, the tie key and the selected ID. Compare the highlight, hover card, spoken label and any vibration with the same IDs. If the set of options already differs, inspect filtering before sorting.

## What passed by accident

From no current selection take the first entry. Also start manually from each letter and press Next four times with wraparound. At any fixed press, a permutation cycle takes all four starts to all four destinations exactly once. Pooling by press erases the association with the starting post.

| Policy | Changed default out of 1,539 | Changed cycle out of 1,539 | First difference at press 1 out of 6,156 starts | First difference at press 2 | Weak default after opening out of 3,078 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rank | 1,482 | 684 | 2,052 | 684 | 0 |
| Mask | 0 | 432 | 1,296 | 432 | 0 |
| Map | 0 | 0 | 0 | 0 | 1,710 |
| Switch | 0 | 0 | 0 | 0 | 0 |

A changed cycle means **at least one start** has a different successor. A weak default scores below the best available. Both options and destination counts matched in every sealed pair. No trace first diverged later than press two in this fixture. Use a whole loop in a real test.

### Check the counts without the sort

- **Rank.** With one coating the two rankings coincide. With two, the two blocks swap. That changes the default while preserving the circular order. Try `--compare ABCD CDAB`. With all three coatings the cycle changes. Inclusion and exclusion give `81 − 3 × 16 + 3 = 36` such assignments per pose. The last post of each block changes successor. Starting on the first member of the doubled block delays the difference to press two.
- **Mask.** B and C share a column for k from 253 through 260. Only one pose has exactly equal x. At each of those eight poses B and C differ in coating for `3 × 2 × 3 × 3 = 54` assignments. Swapping them changes three successors. Only D still leads to A. Hence `8 × 54 = 432` changed cycles.
- **Map.** A is always leftmost. For one lens it is best or tied in 27 assignments when favored, 8 when plain and 1 when disfavored. That leaves `(81 − 36) × 19 × 2 = 1,710` weak defaults after inspection. A check for silence alone would reward a broken recommendation.

**Can both demands hold at once?** We checked this after seeing the counts. For the stripe lens, the best available coating has the highest value in the order dots, plain, stripes. The dot lens favors the lowest. Only three of 81 assignments have one value throughout. In the other **1,482 paired views**, keeping the default identical and always selecting a strongest return through both lenses would be impossible. Decide *when* assistance may use that information before filing a defect.

## When the camera moves

Keep all posts active and the cover closed. At three distinct poses press Next once each. Test every increasing triple and its reverse, with each possible starting selection. Count the start and the three landings.

| Promise | Rebuild map order on every press | Pin the order at the first press |
| --- | ---: | ---: |
| Visit four distinct posts | 4,182 / 7,752 | 7,752 / 7,752 |
| Always take the successor in the current map | 7,752 / 7,752 | 3,587 / 7,752 |

Start on A. Use k = 0, 264, 512. The public orders are ABCD, ACBD, ACBD. Rebuilding gives **A → B → D → A**. Pinning gives **A → B → C → D**. On the second press C is already to the left of B.

For a separate count, 14 poses give ABCD and five give ACBD. Of the increasing triples, `choose(14, 2) × 5 + 14 × choose(5, 2) = 595` cross the boundary. Reversing adds 595. On every crossing three starts repeat a post under the live order. A pinned order shares just the D → A edge with the new order. With one press after the crossing three starts miss the current successor. With two presses all four do. Each case occurs 595 times.

## Skip the posts already visited

We [added a third policy](drill-plan.md#additional-test-after-the-first-two-moving-policies) after seeing that conflict. Rebuild the order but take the first post ahead that this pass has yet to visit. In the example above this gives **A → B → D → C**. Keep moving the highlight with its post.

The current successor is unique. On the 3,570 traces where following it repeats a post, any full tour must depart from that successor at least once. Skipping reached **all four every time** and departed exactly 3,570 times in 23,256 presses. Pinning also covered all four but departed 5,355 times. In each mixed triple the final press costs three departures across the four starts under pinning. With two presses after the crossing the earlier one costs three more.

That lower bound is specific to this sweep. We then let the posts rearrange freely. Start on A with order ABCD. Try all six circular orders on the next press and again on the last one. Pinning needed fewer departures in two of the 36 cases, skipping won ten and 24 tied. Compared with the cheapest complete tour chosen with full knowledge of future orders, pinning attained the minimum in 22 cases and skipping in 30.

**Try ABCD, ADCB, ABCD.** Pinning takes A → B → C → D and departs from the current successor once. Skipping takes A → B → D → C and departs twice. After B the immediate successor is A, already visited. Skipping ahead to D looks useful until the posts move back.

For a menu promising one pass over a fixed roster, measure coverage. For screen-relative movement, count where focus actually goes. These tests leave changes in membership and mid-gesture inspection open. Add both to the capture. The model tracks IDs and projected centers. It measures no player decisions, display timing or motor effort.
