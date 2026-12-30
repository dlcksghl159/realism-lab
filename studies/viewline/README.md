# Can you replace a folding lantern with a picture?

[Camera plan](plan.md) · [Reading that changed the plan](reading.md) · [A second brief](brief.md) · [Use this in a game](../../skills/realism-lab/references/geometry.md#fit-an-image-to-a-moving-view)

**Move the eye sideways.** A picture placed on the original rays can survive a zoom or a turn around the eye perfectly. In our first test, sliding the camera just 1 mm revealed four samples of paper the original picture never saw. Every shared point was still within a quarter of a pixel on both flat versions.

The lantern is the [Mulberry shade](../shade/). We give the flat version an advantage. It can get a perfect new picture of the folding paper for **each instant** before the sideways move. No stale animation, texture filtering or lighting change can explain the difference here. We also try a version that knows the true depth of every visible point.

## What could move?

The first eye is 700 mm from the axis. The lens has a focal length of 960 pixels on a 960 × 600 reference frame. We test three folds, 4,536 material samples per pose and eight separate painted centers. A ray can hit the paper more than once. Each sample must be visible and in frame from **both** eyes to count toward the peak. A point that misses the frame in a prediction still counts if the real one stays in view.

| At 29° of fold, moving right | Shared grid points | Worst shift error, front plane | Worst error, fitted plane | Newly visible | Newly covered |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 mm | 3,064 | 0.219 px | 0.108 px | 4 | 0 |
| 8 mm | 3,054 | 1.749 px | 0.862 px | 16 | 10 |
| 16 mm | 3,042 | 3.498 px | 1.723 px | 26 | 22 |

At the first eye, **16 mm** is the smallest **tested** travel that breaks the one-pixel allowance for both planes in both directions at every fold. [Original results](initial.tsv) and [continuous travel bounds](planes.tsv). The fit gives the nearest and farthest visible depths equal sway. The front plane stays at world z = 100 mm.

Move in close with a shorter lens. Keep the same front-plane magnification, raise the eye, turn the lantern and try the [tapered pattern](near.tsv). The same 16 mm challenge still works. Now **8 mm** suffices among the offered distances. Several conditions changed together. The test does not assign the difference to the lens alone. See the [new bounds](near-planes.tsv).

The no-move control, both zooms and both turns about the eye preserve the projected positions. The perfect-depth version stays aligned wherever a point remains visible. It still has no sample for a patch that appears around a fold. Draw the surface, keep the missing layers or limit the view. Predicting **where** a point belongs does not supply the paint.

## Which part matters to the artist?

Freeze the 16 mm move, travel both ways, and replay the [480 poses](flowers.tsv) under the first laboratory camera. Each of the **960** views has a shared painted center more than a pixel out on each plane. The fitted plane reduces the maximum grid error but puts the rose more than a pixel off in all 960. The front plane never does that to the rose. Another 61 views reveal a previously hidden center, bud 5 in 49 and bud 1 in 12. In 46 views a center becomes covered. These are camera samples with repeated poses, not 960 independent experiments.

Seeing this reversal prompted a [follow-up question](brief.md). Suppose the artist wants at most half a reference pixel of drift on the rose, and three pixels everywhere on the sampled paper. Which positions can a single plane hold? Keep the full span of original visible paper depths even if a side view will hide some of them. This stricter correspondence test considers both travel directions at once.

![Minimum fraction of the budget needed at 480 times. A second painted mark makes more poses infeasible. Frame 0 has a common interval and frame 303 has none.](allowance.svg)

| Camera and brief | Eligible poses | One depth per pose works | One fixed depth for the run | Closest possible fixed fit, in multiples of the allowances |
| --- | ---: | ---: | --- | ---: |
| First eye, rose | 480 | 362 | No | 1.087 |
| First eye, rose and bud 4 | 480 | 252 | No | 2.222 |
| Lower eye, rose | 181 | 0 | No | 4.255 |
| Lower eye, rose and bud 4 | 160 | 0 | No | 4.636 |

The lower eye is a new tapered arc with 23 mm travel. The fourth bud has no source evidence at 21 of those times. They stay in the rose-only test. Neither the front plane nor the unweighted grid fit satisfies the new brief in any eligible pose. [Source depths](depths.tsv) · [All fits and conflicting pairs](choice.tsv)

### Check a conflict by hand

For parallel views and depth `d` measured along the forward axis, a sideways move of magnitude `b` shifts the point by `f b / d` pixels. A flat plane gives all points the same shift `s`. The magnitude of the residual is `|s − f b / d|`. Signs reverse together for the other direction.

At frame 303 the rose needs 25.352 px of travel. With its allowance, a plane has to move at least 24.852 px. The farthest sampled paper needs only 21.599 px, so a plane can move at most 24.599 px for the paper. The intervals miss. No amount of tuning one depth can clear both.

For each mark, subtract its allowance from its shift for the lower endpoint, add it for the upper one. Intersect all intervals. If they overlap at a positive shift, convert it back to a camera distance with `f b / s`. To diagnose a miss, take the largest pairwise shift difference divided by the sum of that pair’s allowances. Every pair must overlap for a shared solution on a line, and the largest lower endpoint must then lie below or at the smallest upper endpoint. This gives the smallest common scale on the allowances. The pair identifies a concrete conflict. A scale above one still fails the brief.

## Reproduce

From the repository root, use Node 22 and Python 3.10 or higher. The three Node runs compare the recorded tables in place. The Python checks use a separate geometry implementation and bisection for feasibility. Omit `--full` for spot checks on the dense motion grids. The study data and checks need no network, renderer or add-on packages.

```sh
node studies/viewline/first.mjs
node studies/viewline/near.mjs
node studies/viewline/choice.mjs
node tests/viewcard.mjs
python -B -S studies/viewline/check.py --full
python -B -S studies/viewline/budget.py --full
python -B -S studies/viewline/figure.py
```

A grid label like `81/13/1` means azimuth 81°, strip 13 counting from zero, one quarter along that strip. Framing changes and occlusion changes have separate columns. `bestRatio` is the minimum required scale and `first` and `second` name a pair that attains it. `-` means absent. Read frame numbers from zero.

These are geometric tests on open, opaque bands. The grid counts material sites, with no claim about screen area. The laboratory views differ from the film camera. Wrinkles, seams, translucent light, image reconstruction, cost on the target device and viewer judgments all need separate checks. The pixel allowances belong to these briefs. We did not measure perceptual thresholds or preferences.
