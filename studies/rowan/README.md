# Berry Hill

[Play the row](https://dlcksghl159.github.io/realism-lab/rowan/) · [Remove the color](https://dlcksghl159.github.io/realism-lab/rowan/#en/gray) · [Add leaves](https://dlcksghl159.github.io/realism-lab/rowan/#en/edge) · [Study plan](plan.md)

Which bushes are ready? Pick every ripe one, then check the basket. A striped tag records your choices. Try the same row with four different signs. You can read the numbers below the picture at any time.

![Six numbered bushes before a mountain village at sunrise. Stars sit by ripe berries on bushes one, three and six.](orchard.png)

## A small change to one color

A [player report](../first-route/sources.tsv) led us to a short note about backing up color with shape. We would have recommended a thin rim after checking one still. A question from fruit picking changed the comparison. **What happens when a leaf crosses the fruit?** A question from mapmaking changed it again. **Which other message gets covered when we add this one?** See the [sources and decision rule](plan.md) recorded before drawing this row.

![One bush in gray. Four columns show color, a change in berry count, a rim and a star. The first row is unripe, the second ripe and the third ripe behind a branch.](compare.png)

From left to right, only the hue changes, three berries become five, a pale rim appears, or a star appears. Compare down each column. The top and middle bushes in the left column look identical in gray by design. The last row adds a foreground leaf.

### How much survives?

For each bush compare unripe and ripe at the same position, with the same leaves. The six bushes have different surroundings. Each has four leaf positions and five ways of sampling the art. We count the full frame once and every possible half-size alignment once. That gives 120 comparisons per method on one side of the row. These are repeated conditions on six plants.

| What changes | Extra paint per bush in a clear still | Misses at full size | Misses at half size | Smallest connected patch | Mean patch |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hue | 0 px | 24 / 24 | 96 / 96 | 0 px | 0.0 px |
| Cluster | 202 px | 0 / 24 | 38 / 96 | 1 px | 7.0 px |
| Rim | 59 px | 2 / 24 | 96 / 96 | 1 px | 2.7 px |
| Star | 100 px | 0 / 24 | 0 / 96 | 9 px | 32.1 px |

The extra paint column measures how many colors we edit compared with the hue-only ripe frame. The last two describe the largest connected patch of changed gray pixels in each comparison. Half size contributes four of the five samples. We keep all phases because moving one source pixel can change the result. A thin edge can survive full size and break up into isolated points at half size. The two full-size rim failures were bushes 1 and 3 under the highest leaf.

1. **One still.** Cluster, rim and star all pass on every unobstructed bush. The rim edits the least paint.
2. **Change the view.** The star alone clears every comparison. The opposite branch produces 44 cluster misses, 99 rim misses and zero star misses.
3. **Select a bush.** Draw a selection tag behind the fruit. The star now hides 6 of its 103 pixels in every one of the 24 native views. With intact tags required, the cluster wins despite its 38 misses. Draw the tag last and the star wins again. It keeps every tag pixel and the smallest maturity patch still has nine pixels.

We repeated the comparison with another pair of paints and the branch approaching from the other side. We also tried all nine pairs of thresholds below. The clear still favors the rim six times and the star three times with the original paint. The star survives all nine choices with the tag on top in each of the four branch and paint combinations. [All 576 score rows](scores.tsv) include the other outcomes.

### Make the view smaller still

[At a quarter](https://dlcksghl159.github.io/realism-lab/rowan/#en/small) the star breaks up too. Enlarge it on the final grid and it overwrites the selection. [Reserve each its own space](https://dlcksghl159.github.io/realism-lab/rowan/#en/fixed) to keep both. Tap the same spots in either view. The picture below shows the raw art, before the game draws full-size number labels over the tiny signs.

![Same six bushes at a quarter size. The top row has both marks reduced. The middle stamps a larger star over the tag. The bottom separates stars and tags into two rows.](distance.png)

Read [where that repair fails](smaller.md). A second study tests the two [translated choices](labels.md) that appear if you ask for a new row with picks still in your basket.

## Repeat on your own art

- Record the same view twice with just one state changed. Keep the original backgrounds, camera motion and markers from other systems. Check a full row as well as a single object on its own. Count edits outside the owner's area.
- Our gray copy uses `floor((54 R + 183 G + 19 B + 128) / 256)` on encoded eight-bit RGB values. Count a change when the absolute difference is at least 48 out of 255. Keep the largest patch joined along edges. We count a miss when it has fewer than four pixels. Repeat with 24, 48 and 72 levels and two, four and eight pixels.
- These cutoffs test this drawing. They have no status as perceptual thresholds. The gray copy does not simulate anyone's vision. Patterns can be detectable but ambiguous. The [reader exercise](plan.md#let-somebody-disagree) separates finding a patch, attributing it to the right bush and understanding its meaning. We have no player results.

### Reproduce

From the repository root, Python 3.10+ can score the stored pixels without a browser or packages. Node 22 can redraw them and verify the three illustrations. The [render](../../web/rowan/hedge.mjs), [small-grid rules](../../web/rowan/grid.mjs) and [page](../../web/rowan/app.mjs) share one drawing.

```sh
python -B -S studies/rowan/check.py
node studies/rowan/sample.mjs
node studies/rowan/mini.mjs
node studies/rowan/mini.mjs --reserve
node studies/rowan/gallery.mjs
```

For the full interaction test, install the repository's Node dependencies and Playwright browsers. Start a static server with `python -m http.server 4178 --directory docs`. In another terminal run `npm run test:rowan`. Set `LAB_ENGINE` to `firefox` or `webkit` to change engines. The script also opens the [single-file game](../../skills/realism-lab/scripts/rowan.html) with network requests blocked. No telemetry or online service is part of the task.
