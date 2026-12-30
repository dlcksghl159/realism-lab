# What survives a longer walk?

The [planned comparison](plan.md) stopped at half size. The first follow-up kept the four-connected threshold, put the player's tag on top and tested smaller displays in [two ways](distance.py). Pick one pixel per square block or average the encoded gray differences. In both, try every starting offset. Unchanged pixels contribute zero. These are exact signed means before rounding. The all-green and all-ripe frames use the same camera and foreground.

| Scale | First side, missing by sampling | First side, missing by averaging | Other side, sampling | Other side, averaging |
| --- | ---: | ---: | ---: | ---: |
| Half | 0 / 96 | 0 / 96 | 0 / 96 | 0 / 96 |
| Third | 4 / 216 | 16 / 216 | 4 / 216 | 18 / 216 |
| Quarter | 126 / 384 | 344 / 384 | 128 / 384 | 344 / 384 |

These rows follow the star. The other marks can react very differently. At half size, averaging salvaged **53** light-edge samples on the first side. It also lost all **58** passes of the shape change. [See each distance and plant](distance.tsv). A new filter by itself gives us no general fix.

## Second follow-up, set before the new draw

Keep the six owners and target centers. Try redrawing a compact star with a light interior and dark outer edge on the final grid at a third and a quarter. Retain the original selection tag in the normal path for comparison. Count changed pixels, missing four-pixel signals, edits outside each plant's region and interference with that selection. Also try a reserved strip for the player's marker under the fruit. Do not change the fruit or input rectangles.

Do the same on the opposite branch. Reserve a smaller grid at one sixth for a stress check. A larger mark can overwrite someone else's bush or merge two messages. Record failures even if the individual markers still look strong. If a machine check fails, pick a larger view or give the reader another route to the information. A changed pixel, a recognizable symbol and an easy tap are three different requirements.

## What broke

The middle row of [the quarter-size comparison](distance.png) is tempting. The star passes every signal check. But when we stamp it over the old art, it changes some part of the selection on **384 of 384** first-side views. On 96 it also crosses the edge of the box belonging to that bush. We count the whole footprint of an output cell. Its sampling point alone can be inside the bush while the cell reaches out of bounds.

Putting both pictures on the small grid and drawing the selection last avoids those losses. At a third the two marks have room. At a quarter the footprints intersect on **all 384** tries. At one sixth the selection covers enough of the star to lose the signal on 724 of 864 tries. Reversing the branch produces the same failure counts. See [the first two layouts](mini.tsv) and their [replay](mini.mjs).

## Third follow-up, after seeing those failures

Reserve the first seven rows of small cells for a star and the last five for a shorter striped tag. Keep only cells wholly inside the original 50 by 52 pixel bush area. Round its start inward and its end inward separately. One pixel of camera movement can change how many cells fit.

In this construction the **shortest** available height across alignments is `floor((52 - (s - 1)) / s)` whole cells, for an integer step `s`. That gives 16 rows at a third and 12 at a quarter. Even a favorable alignment at one sixth gives at most eight whole rows. Stacking these two particular marks cannot work there. The game stops at a quarter and keeps the text alternative.

| Size | Two branch directions together | Smallest connected change | Overlap, loss or spill |
| --- | ---: | ---: | ---: |
| Third | 432 checks | 5 cells | 0 |
| Quarter | 768 checks | 9 cells | 0 |

Each star changes 25 cells compared with hue alone. [All four batches](reserve.tsv) pass the chosen numerical checks. This is a repair designed on these bushes. We have yet to test another scene, another kind of marker or recognition with players. The overlay also costs detail, changes the silhouette and makes a deliberately distant object easy to notice. Keep the intended difficulty in the brief.
