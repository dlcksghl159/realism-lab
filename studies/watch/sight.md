# The battery that disappeared in plain sight

[![A battery behind rails. 67 percent visible, zero of nine hits. Open the interactive experiment.](../../docs/media/watch/sight.jpg)](https://dlcksghl159.github.io/realism-lab/sight.html)

[Try the miss](https://dlcksghl159.github.io/realism-lab/sight.html) · [Change only the pattern](https://dlcksghl159.github.io/realism-lab/sight.html?points=3#sight) · [Use this in a project](../../skills/realism-lab/references/detection.md)

The battery exposes **35,851 of 53,417 pixels**. All nine surface checks land on the bars. Moving those nine checks into a staggered pattern gives six hits. The regular grid also gets this one right. On other masks the ranking changes.

## Measure the silhouette first

We traced the first opaque triangle from each sample in a 256 × 256 crop. The denominator is the unobstructed target area. The numerator counts those same pixels passing a foreground screen. This is an area estimate. A face or identifying light could matter more than its area. Nothing here measures a player's probability of recognition.

The [advance plan and references](https://github.com/dlcksghl159/realism-lab/blob/4b12c30/studies/watch/sight-plan.md) define six mask families at 40 settings. The targets are the original [Farwater models](../../examples/harbor/art) at rest. Skipper stands upright. The Lifeboat is long and low with railings and a cabin. The battery has a large opaque face and an open handle.

Each mesh had 24 calibration views. We froze [648 target-local points](https://github.com/dlcksghl159/realism-lab/blob/8b9249b/studies/watch/sight-bank.json) before scoring the 384 unseen views, including elevations beyond the bank. Reprojection uses the same 3D coordinates. No points were retuned on the held-out set.

### The average conceals different mistakes

Errors below are percentage points of visible area. The alert rule is at least 35% visible. The 92,160 held-out masks include 55,182 positives. A false alert and a missed alert can have different consequences in a game.

| Estimator | Mean absolute | Bias | 95th percentile | Worst | False alerts | Misses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| One chest point | 27.50 | +7.10 | 78.24 | 99.68 | 7,917 | 11,268 |
| Nine down the vertical axis | 20.99 | +8.97 | 71.87 | 98.63 | 8,060 | 6,279 |
| Regular 3 × 3 grid | 11.94 | −4.00 | 41.77 | 76.99 | 75 | 16,089 |
| Nine points from the front | 12.13 | −2.15 | 38.56 | 77.58 | 2,642 | 9,554 |
| Nine points from the nearest stored view | 8.70 | −1.04 | 24.49 | 67.12 | 1,658 | 7,429 |
| Refit from the actual test silhouette | 8.06 | +1.15 | 26.15 | 64.15 | 2,556 | 7,204 |

The grid receives a tight projected crop. The refit has access to the test mask before obstruction. It shows the remaining error of choosing only nine representatives. The bank picks one occupied pixel near the centre of each of nine equal-population groups, then stores the 3D surface positions. It needs 216 points per rigid pose, or 2,592 bytes of packed XYZ floats before any indexing or alignment. The displayed **Surface** option uses this bank.

| Masks | Grid mean | Surface mean | Views where Surface improved out of 384 |
| --- | ---: | ---: | ---: |
| Door | 8.81 | 9.80 | 188 |
| Rising edge | 9.50 | 7.07 | 330 |
| Slant | 3.62 | 5.97 | 75 |
| Centre slit | 17.68 | 7.33 | 384 |
| Rails | 8.88 | 11.96 | 129 |
| Lattice | 23.13 | 10.04 | 384 |

Averaging all six families first, Surface improved 349 of 384 views. It won 128 of 128 on Skipper, 125 on the Lifeboat and 96 on the battery. The largest mean regression was 3.57 points on the battery at 250° yaw, −28° elevation and four box diagonals away. Calibration error was 8.65 points for Surface and 11.96 for Grid across the 17,280 bank-view masks. Increasing reference dimensions to 512 changed the fraction by 0.15 points on average and flipped 186 threshold decisions. The worst individual Surface failure, shown above, occurred on rails at a different angle.

[All six methods and per-subject scores](sight.json) · [Reference counts and each projected point](sight-views.json.gz)

## When the guard turns

The [follow-up plan](https://github.com/dlcksghl159/realism-lab/blob/6b93996/studies/watch/rails-plan.md) was written after that miss. We staggered the nine checks by splitting each silhouette into nine horizontal bands with equal populations, then nine populations within each band. We take one X rank per band without repeating a rank. [The offline search](spread.py) measures all 46,656 allowed assignments against gradual edges and repeated patterns in the bank view. [These positions](https://github.com/dlcksghl159/realism-lab/blob/2a5a60f/studies/watch/spread.json) were frozen before the new tests.

Revisiting the original miss is a diagnostic. Our independent rail sweep uses 18,432 other combinations of viewpoint, spacing and phase. A complete miss counts only when at least half the silhouette is exposed and the method reports zero.

| Rail sweep | Checks | Mean absolute | 95th percentile | Worst | Complete misses |
| --- | ---: | ---: | ---: | ---: | ---: |
| Grid | 9 | 27.33 | 54.34 | 59.54 | 2,145 |
| Surface | 9 | 14.31 | 34.87 | 57.02 | 99 |
| Spread | 9 | 10.35 | 25.23 | 54.59 | 2 |
| Blend two Spread estimates | 18 | 8.51 | 22.04 | 45.76 | 0 |

Spread reduced mean absolute error against Surface on every tested rail frequency and on each subject. The original rails had favoured the grid at one particular frequency and phase. On the swept test a perfectly regular pattern could put whole columns on the wrong side of a bar.

The orbit uses 2,160 poses and six fixed crop masks per pose. Count alert changes at 35% including the last-to-first step. Change error compares the **signed** one-degree step in estimated area against the signed step in the reference. The reference changes state 34 times. It never changes state on the 288 steps crossing a nearest-yaw boundary.

| Orbit | Mean area error | Mean change error | Worst change error | Alert switches | Switches at a boundary | False alerts | Missed alerts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Grid | 13.24 | 0.12 | 0.91 | 0 | 0 | 0 | 10,102 |
| Surface | 11.04 | 2.02 | 77.89 | 588 | 150 | 82 | 5,037 |
| Spread | 8.09 | 2.01 | 55.71 | 698 | 140 | 121 | 3,431 |
| Blend | 5.96 | 1.76 | 31.06 | 576 | 15 | 135 | 1,908 |

Grid never trips on these fixed normalized masks. Its apparent stability comes at a high cost. Spread can still return zero on six orbit frames with over half the target exposed. Blending two adjacent yaw estimates sharply reduces the jumps at boundaries while still giving hundreds of transitions. This is why a steadier sample pattern alone is a weak basis for an instantaneous penalty. [Test a timed decision](notice.md) and measure it right through loss and reacquisition.

[Orbit reference and all nine projected positions per method](orbit.json.gz) · [Full orbit and sweep scores](orbit.json)

## Reproduce

The first commands use Python 3.10 or newer with no packages. The spatial scorer reclassifies every point. The orbit scorer rebuilds the four estimates and angular changes. The browser check compares the selected captures, delivered point tables and 24 Hz path data.

```sh
python -S studies/watch/sight_score.py
python -S studies/watch/orbit_score.py
python -S studies/watch/web_data.py
```

To repeat the ray casts, use Python with NumPy 1.26.4 and embreex 4.4.0.post1 in a local environment. Set `OPENBLAS_NUM_THREADS=1`. We repeated both banks and both captures on the same machine with identical uncompressed output. Edge hits or tie breaks can vary with the numerical environment. Compare counts before accepting a changed capture.

```sh
python studies/watch/cast.py fit
python studies/watch/cast.py test
python studies/watch/spread.py
python studies/watch/orbit.py
```

The browser subjects use the same geometry relit in Blender 4.5.11. We mirror the study's horizontal screen coordinate consistently for the overlay so lettering reads correctly. We check the transparent render against the geometric mask at the target pixel centres. Intersection over union exceeded 99% on all three [delivered crops](portraits.json). The area numbers use the original geometry counts even at a small viewport. The **X-ray** switch changes presentation only. The following optional commands require Blender, Pillow and FFmpeg with WebP support as well as the ray dependencies. Omit `--gpu OPTIX` for CPU rendering. Denoising and image encoding can change bytes. These commands replace the three local site images and data file.

```sh
blender -b --factory-startup --python studies/watch/portraits.py -- --gpu OPTIX
python studies/watch/web_data.py --assets --write
```
