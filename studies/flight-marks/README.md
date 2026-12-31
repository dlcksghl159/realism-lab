# When should the glove close?

Give the ball a clear leading edge. **Try a short trail if the ball can emerge from cover with only one pose left to see.** After a turn, preserve one more recent pose if possible. Two different arrivals can leave exactly the same trail.

These are readings from original game pixels. We have no player presses, speed votes or preferences. [The published studies](search.md) give good reasons to ask for all three separately. This first run follows the [plan](before.md). We then [tested 24 Hz](second/) with the same rules. Find out why a 40 ms glimpse and a 42 ms glimpse gave different results.

![A stitched plum ball approaches a glove in two projections. Five lines add catches on brief straight views. With 120 ms of history, the edge alone ties.](glimpse.svg)

## Where the gain comes from

Catch the first touch of felt within ±25 ms. **Fit** estimates speed from every visible leading edge. **Rim** uses the longest recent sequence that a constant speed can explain, allowing half a pixel on either side of each estimated edge. **Ink** adds the far end of a 100 ms trail if it fits those observations and stays behind the front. It treats the farthest point as the oldest.

Each cell below covers 256 matched throws. The numbers are simulated catches. A method that cannot give a time misses.

| Flight | History available | 2D Fit | 2D Rim | 2D Five + Ink | 3D Fit | 3D Rim | 3D Five + Ink |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Straight | 40 ms | 192 | 174 | **248** | 132 | 144 | **238** |
| Straight | 120 ms | 254 | 256 | 256 | 242 | 248 | 248 |
| Turn 20 ms ago | 40 ms | 0 | 76 | 76 | 0 | 34 | 34 |
| Turn 20 ms ago | 120 ms | 0 | 76 | 76 | 0 | 34 | 34 |
| Turn 65 ms ago | 40 ms | 192 | 174 | 174 | 132 | 144 | 144 |
| Turn 65 ms ago | 120 ms | 0 | 238 | 238 | 0 | 190 | 190 |

The uneven schedule has a 50 ms gap before the last pose. With 40 ms available, both bare methods decline all 64 such throws per view. On straight throws Five catches 62 of those in 2D and 60 in perspective. **Restrict the comparison to the 192 throws where both give a time and the flat result changes sides.** Five catches 186 against Fit’s 192. All six losses are at half size. In perspective it still wins 178 to 132. Against Rim the corresponding gains are 12 and 34.

Across all brief straight throws, Five gains 21.88 and 28.91 percentage points against Fit and Rim in 2D, 41.41 and 36.72 in perspective. With 120 ms available it ties Rim and beats Fit by 0.78 and 2.34 points respectively. The gains clear the first run’s five-point requirement. Every rebound ties Rim at ±25 ms, within the two-point loss budget. The [paired margins](pairs.tsv) include the ±15 and ±40 ms windows. A lead on short straight throws survives both changes. At ±40 ms two brief perspective catches after the older turn move from hits to misses against Rim.

## The rear edge can mislead

![Bare, two strokes, five, a cut rear, solid ink and a reset. After a 20 ms turn, old ink extends toward the glove. Reset clears it.](marks.svg)

**Two, Five and Solid give identical times in every case.** Their outer limits match. This reader ignores density. On the full-size flat view they occupy six, fifteen and twenty-seven visible rows respectively. All strokes survive at the tested sizes. For each drawing we compared 192 slow and fast pairs at identical last poses. All unmarked pairs match pixel for pixel. Every marked pair differs. That does little to rank their appearance.

**Cut removes about a quarter of the felt pixels.** During outward travel the cut falls on the gate side. After the turn the gate-facing edge returns. An apparent jump can force Rim to throw away older poses. With 120 ms available after a 65 ms turn, Cut gains 12 catches over Five in 2D and 16 in perspective. With a 20 ms turn it loses 12 in 2D and gains 14 in perspective. Of Cut’s 104 flat timing ranges no wider than 50 ms in that last comparison, 88 still give a missed catch. A narrow interval depends on the assumed motion and shape.

**Reset removes ink ahead of the ball.** At 20 ms that overhang can reach 18 full-size pixels in 2D or 13 in perspective. Five rejects the mark every time. Reset clears the overhang but a 20 ms trail can then pass for 100 ms. On brief views the reader accepts 104 such marks in 2D and 142 in perspective. Every one of those intervals excludes the real time. Carry the trail’s actual age if a game uses its length for timing.

Even without a reset, a turn 65 ms ago can hide inside the trail. In the brief flat view Five adds 64 predictions to Rim, wins no extra catches and gives 26 new narrow ranges whose midpoint misses. A tied hit count can hide a confident wrong cue.

## An extra pair with the same final picture

We constructed this pair **after** the first comparison. It contributes no scores to the tables.

![The gap histories meet. The two contact windows are 87.5 ms apart from center to center. Revealing a second pose resolves this example.](twins.svg)

The gap now is 2.5 radii. At 10 radii per second the straight ball has covered one radius in 100 ms. The other turned 65 ms ago and has covered one radius since then at 200/13 radii per second. Its earlier excursion stays within that span. Both leave the same extreme points. Reset also keeps the whole return leg.

All 192 pairs of complete final frames match across the six drawings, two cameras, two sizes, both directions and four offsets. All differ 50 ms earlier. In the full-size flat example, zero offset, Five gives 250.5 ms for both. Adding the earlier pose leaves the straight estimate alone and moves the rebound estimate to 167.3 ms. Its true arrival is 162.5 ms. The same single-frame press could never cover both arrivals, even at ±40 ms.

## Reproduce the first run

From the root, `python -B -S studies/flight-marks/check.py` checks the stored counts and the 16 first-run margins. For a fresh render from this folder use Node 22. No installation or network access is needed.

```sh
node score.mjs --check
node score.mjs --rows
```

The first command checks all five tables and three figures. The second prints matched readings as tab-separated values. Use `--write` to regenerate the outputs. The [scene](stage.mjs) and [clocks](clocks.mjs) also work as browser modules. [The independent checks](verify.mjs) intersect camera rays with the sphere, compute angular tangents, refit by pair differences and clip a polygon of allowed gaps and velocities. They checked 41,472 rendered poses and 18,432 sets of three predictions. All straight Rim intervals included the true contact.

| File | What to read |
| --- | --- |
| [totals.tsv](totals.tsv) | Catches per scheduled throw. Bias is positive for late presses. Absolute error and population spread use finite predictions only. `contains` counts ranges including truth, even a range from zero to infinity after a single pose. An unbounded interval gives no press. `wrong25` counts misses among ranges at most 50 ms wide. |
| [pairs.tsv](pairs.tsv) | Ink minus the comparison. Gains and losses count switches at ±25 ms. The last three differences use only pairs with two answers. |
| [rates.tsv](rates.tsv) | Split by pixel width and schedule. Marked columns use Ink. `poses` counts visible frames. |
| [reasons.tsv](reasons.tsv) | The mark is absent, too short, ahead or incompatible, or it was used. `used_outside` counts accepted ranges that exclude truth. |
| [edges.tsv](edges.tsv) | Lost felt area, ink ahead, visible rows and equal slow and fast pictures. Among 2,304 final views, 1,728 complete images are distinct. |

The [bench](bench.mjs) reuses the same throws under different schedules. Pixels have hard edges and a known palette. Each camera and the ramp are known exactly. Hiding the entire layer lets a trail build up unseen. A real post may clip some strokes, and a moving camera changes the history. Those cases and the [local player trial](before.md#a-later-local-trial) remain open.
