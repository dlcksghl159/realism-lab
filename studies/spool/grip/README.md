# After you change your mind

Pick up a spool. Drag it toward the other seat, come back and let go. **Now tap the empty seat.** Does the spool jump across the table?

A [player trying to clear a selection](reading.md) had described just such a surprise on a game board. Our [original test plan](../plan.md) included a fast drop at the edge and a reversal. Our [next plan](../recovery.md) included cancellation. Neither asked what the next tap on an empty destination would do.

![One press travels two pixels. A second travels nine and returns to two. Losing the intermediate point makes the cancelled drag look exactly like the tap.](distance.svg)

Use the [input helper](../../../skills/realism-lab/scripts/pickup.mjs) to keep the largest excursion, take a final reading on release and clear selection on an abandoned drag. It also lets the player choose **taps only** or **drags only**.

## A trip where we need the middle

Move along a horizontal line in CSS pixels. For this exercise the prop covers −12 to 12 and a legal destination covers 72 to 96. The numbers are ours. Two taps can transfer the object. A drag can do the same thing with one press. Crossing a travel limit permanently disarms a tap on that press.

| Press → samples → release | Next press → release | With 6 px allowed | If we only get down and up |
| --- | --- | --- | --- |
| 0 → 2 | 84 → 86 | Select, then place | Same |
| 0 → 9 → 2 | 84 → 86 | Cancel, then idle | **Place** |
| 0 → 45 → 2 | 84 → 86 | Cancel, then idle | **Place** |
| 0 → 0 | 84 → 64 → 84 | Cancel at the seat | **Place** |
| 0 → 84 | — | Drag to seat | Same |

[All twelve cases](trips.mjs) include a missed target, a second click on the selected item and a longer tap at the destination. With both methods available and 6 px allowed, one case disagrees with its requested action. Discard the intermediate samples and **four** disagree. Preserve the path but leave the item selected after a rejected drag and **four** also disagree. The two groups of four differ. Try a press ending outside at −19. Losing the middle does no harm there. Leaving the item selected does.

## A trip where even the middle cannot help

Use the first row twice. For one person, two taps with a little motion should move the spool. For another, the first press was the start of a drag they abandoned and the second press should do nothing. **Every delivered coordinate is identical.** Even a perfect record cannot distinguish both goals from that history alone.

| Allowed travel in both modes together | 0 | 2 | 4 | 5 | 6 | 8 | 9 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Disagreements out of 12 | 2 | 2 | 2 | 1 | 1 | 1 | 2 | 2 |

These are purpose-built challenges. Duplicating one row changes that count. We have no evidence about what fraction of players want either result. In a game, let people see when an object remains selected and cancel it. If possible let someone who keeps triggering the other method switch it off. Check the method before showing the controls. Try the **same** input under the two settings.

## Which tolerance fits my own clips?

For each press let `p` be the greatest distance from its start through release. For an intended tap require `p ≤ r`. A drag needs `p > r` even if it ends at the start. The largest desired tap excursion is the lower bound. The smallest desired drag excursion is an **exclusive** upper bound. Compare them before searching for an ideal radius.

~~~js
import { travelWindow } from './skills/realism-lab/scripts/pickup.mjs'

const paths = [
  { method: 'tap', points: [[84, 0], [89, 0]] },
  { method: 'drag', points: [[0, 0], [9, 0], [2, 0]] },
]
console.log(travelWindow(paths))
// { lower: 5, upper: 9, tap: 0, drag: 1, sample: 7 }
~~~

At ordinary pixel scales try `5 ≤ r < 9`. Dropping the turn leaves a lower bound of 5 and an upper bound of 2, so `sample` is null. These bounds describe whether the gesture crosses the travel limit. The actual item must still be available and the site must accept the drop. The implementation uses the same 10⁻⁹ display-unit tolerance as [Tap](../../../skills/realism-lab/scripts/selection.mjs) and checks the sample against both comparisons.

## Repeat

From the repository root, Python 3.10+ checks [the 288 results](trips.tsv), the two broken alternatives and [the figure](picture.py). The Node scripts exercise the actual skill. The larger check interleaves a second pointer, changes of revision, lost capture and blur with 11 intermediate positions and 12 release positions. It compares the predicted and returned actions in 12,672 combinations and checks 144 pairs of limits separately.

~~~sh
python -B -S studies/spool/grip/check.py
node studies/spool/grip/replay.mjs
node studies/spool/grip/check.mjs
~~~

The table contains 12 histories × 3 method settings × 8 travel limits. In `history` each character is one release. `S` selects, `D` proposes a drag, `T` proposes a tap placement, `X` clears and `.` means there was no active request. The helper never edits a game object. [Integration example](../../../skills/realism-lab/references/selection.md#try-one-more-tap)

[What changed the questions?](reading.md) · [How far does a real tap go?](../paths/before.md)
