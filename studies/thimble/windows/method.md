# From poses to pixels

[Results](README.md) · [Plan written before the counts](../reading/transfer.md) · [Original render log](../cloth/renders.tsv)

Run this from the repository root with Python 3.10 or newer. It works offline and writes nothing.

~~~sh
python -B -S studies/thimble/windows/check.py
~~~

[check.py](check.py) reads the small plates, sole coordinates, earlier alpha records and published tables. It independently expands every hold, walks the loop in both directions and counts exact matches and pixel distances. It also checks the path comparisons, anonymous timing sequences, native strips, enlargements and colored mask cells. It imports none of the production or measurement scripts.

## What stayed fixed

Use the side view of [Thimble](../studio/), facing right. Hold the parent still, with no added shadow or moving scenery. Select pictures 0, 4, 8, 12, 16, 20 for the close cut and 0, 8, 10, 12, 20, 22 for the wide one. Keep each for four ticks, then repeat the comparison holding each from its own source tick until the next. Both close schedules coincide. Both are in the tables as a consistency check.

For each entry from 0 through 23, take 4 or 24 consecutive ticks with wraparound. Pair that sequence with its reverse, including every repeated picture. This balances each individual slot and preserves the drawings within a pair. Compare all forward entries to *all* reverse entries. If a particular sequence occurs five times one way and twice the other, it contributes two matches. We also flip both sets of raster images horizontally and verify the same counts. This reflection changes facing independently of order.

At 60 Hz, four ticks would span about 67 ms. Here the clock is a list of samples. We never measured their presentation on a display.

## The pictures

Use 768 × 768 full-coat PNGs for all 24 poses at render seeds 13 and 307. [reduce.py](reduce.py) checks every original’s byte count, SHA-256 and pose metadata against the earlier log before writing anything. Our 48 inputs totaled 24,466,268 bytes.

The plan fixed the sizes, area averaging in linear light, half-coverage threshold and bottom quarter. We chose the following details before counting matches.

- Treat the delivered RGB bytes as sRGB and the alpha as linear coverage. Decode RGB, multiply by coverage and average in square blocks of 32 or 16 samples per side. Add the complementary coverage of slate (#2c3a40) in linear light. Encode back to sRGB and round to nearest byte, half up. This differs from the earlier [cloth filter](../cloth/method.md), which averaged in display space.
- Round mean alpha separately. A mask cell is filled at 128 or higher. The lower mask uses rows 18–23 or 36–47, counting from zero at the top. The band can include a tail or trouser leg. We never label those cells as boot material.
- For the second grid, shift the art right by one quarter of an output cell before filtering, 8 or 4 source samples. The displaced strip is transparent. Make the corresponding shift to the [projected sole centers](../studio/#read-the-markers) before rounding down. Count the two marks per cell without near or far identity. Mirror the completed grid for the facing check.

[plates.zip](plates.zip) contains 192 records. Each filename gives canvas width, rightward offset in quarter cells, render seed and source tick. Each pixel stores three **already composited** color bytes and one independent opacity byte. Read left to right from the top. Each ZIP entry’s comment holds the original PNG digest.

The offline check pins the combined uncompressed records. At 48 pixels it also compares every unshifted opacity byte against [the cloth archive](../cloth/small.zip). At 24 pixels it checks agreement to within one byte after averaging those rounded opacities again. The full PNGs are needed to audit the linear filtering itself.

## The second render

In [matches.tsv](matches.tsv), **paired13** and **paired307** give exact matches within each seed. Each comparison uses just one representation, either sole cells, lower mask, whole mask or color. All 24 full-color source frames were distinct at each size, grid and seed.

For each forward entry at seed 13, count locations where any component differs. Sum over ticks, including repeated exposures. Each location counts at most once per tick. The table reports minimum, median and maximum across 24 entries.

| Columns | Comparison |
| --- | --- |
| reverse13 | Smallest difference among all reverse entries at seed 13 |
| copy | Same forward entry at seed 307 |
| forward307 | Smallest difference among all forward entries at seed 307 |
| reverse307 | Smallest difference among all reverse entries at seed 307 |
| forwardCloser, tie, reverseCloser | Counts comparing the last two minima for each entry |

For the [illustrated pair](pair.svg), start at tick 10 with original wide holds. The window is 10, 10, 12, 12. The exact reversal of that window need not be its closest reverse. A reverse entry can also show four copies of 12.

| Size and representation | Change between poses 10 and 12 | Closest reverse 13, four ticks | Same entry 307, four ticks | Closest reverse 307, four ticks |
| --- | ---: | ---: | ---: | ---: |
| 24 · soles | 0 | 0 | 0 | 0 |
| 24 · lower | 7 | 14 | 0 | 14 |
| 24 · whole | 12 | 24 | 0 | 24 |
| 24 · color | 192 | 384 | 348 | 550 |
| 48 · soles | 4 | 8 | 0 | 8 |
| 48 · lower | 32 | 64 | 0 | 64 |
| 48 · whole | 86 | 172 | 0 | 172 |
| 48 · color | 668 | 1,336 | 1,744 | 2,214 |

With both alternatives at seed 307, no reverse scored closer than the nearest forward. The counts of ties equaled the within-seed match totals throughout. This compares repeated renders of the same poses. It tests neither new drawings nor recognition by a person.

## Checks added around the plan

**Anonymous timing.** [timing.tsv](timing.tsv) keeps only whether each pair of slots contains the same drawing. For instance, 10, 10, 12, 12 becomes A A B B. Reverse first, rename independently and it also becomes A A B B. The paired column allows a changed entry, while same_entry compares each window with its own reversal. The original wide stride matches only 4 of 24 at a fixed window, yet all 24 with a free entry. The added one_late control switches to the third drawing at tick 11 while keeping all other starts. Only the anonymous timing uses this edit.

**Travel.** [travel.tsv](travel.tsv) uses the original grid and seed 13. Starting at the first sample of each window, translate the reduced raster by 54 mm per stride in a 128 mm view. At slot k use the nearest whole cell to k × 54 × width / (24 × 128), rounding halves up. Extend the background to avoid clipping. The other path visits precisely those positions in reverse. For four ticks at 24 pixels the paths are 0, 0, 1, 1 and 1, 1, 0, 0.

- **tied** couples the opposite path to reverse playback. All 64 rows give zero matches. Of those, 34 had at least one stationary match to lose.
- **same** compares the two orders on the identical path. All rows recover the stationary totals.
- **crossed** pairs both paths with both orders. There are twice as many matches in twice as many entries.

This extra control isolates screen displacement after sampling. It does not simulate fractional resampling in motion or correct sliding during a held drawing. We chose the example frames and these extra controls while examining the results. The planned sizes, cuts, grid origin and window lengths stayed unchanged.

## Rebuild the tables and figures

The small archive suffices for these commands. We used Python 3.10.10 and NumPy 1.26.4. To keep this folder untouched, copy the archive into a new working directory and pass that path to each command with **--data**.

~~~sh
python -B studies/thimble/windows/measure.py
python -B -S studies/thimble/windows/figures.py
python -B -S studies/thimble/windows/check.py
~~~

To recreate the archive itself with NumPy and Pillow 9.5, point [reduce.py](reduce.py) at a folder containing the 48 verified originals. Substitute your own paths. Run the commands above with the resulting directory as **--data**.

~~~sh
python -B studies/thimble/windows/reduce.py original-plates --out new-directory
~~~

The [studio batch instructions](../cloth/method.md#render-your-own-set) can create a new render set. Renderer and device changes can alter bytes. For a new comparison, pass your own renders.tsv from the cloth counting script to reduce.py with **--manifest**, choose a new output directory and run measure.py there with **--data**. The independent check verifies the published inputs and expected results only.
