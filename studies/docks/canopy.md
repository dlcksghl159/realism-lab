# Why Farwater keeps a single tree card

**Three depth planes won all 48 still views at 176 pixels and lost all 36 changes of view.** We tried a smoother depth field on 12 new trees. It improved both measures until we applied the alpha cut used by the game. We kept one plane for the current forest.

![One conifer at 16 degrees and the change from 12 degrees. A layered tree wins the still and loses the change.](canopy.png)

Each tree above is shown at the measured size. The lower left image shows reference coverage gained (teal) and lost (gold). The two on the right show **residuals** after subtracting that reference change. Brightness uses the square root of magnitude for legibility, clipped at one. Scores use the original numbers. [Figure source](crown_figure.mjs).

## Compare motion before making the atlas

The [first plan](https://github.com/dlcksghl159/realism-lab/blob/f04dda9/studies/docks/canopy-plan.md) fixes geometry, sweeps and acceptance rules. Six original branching point clouds represent the high-detail reference. Orthographic splats use their own radii with a 0.64 sample minimum. The flat version sets depth to zero. Another quantizes depth into three parallel slices. Both preserve the same branch points, radii and 0° projection.

For a single view let `e = candidate coverage − reference coverage`. Shape error is `Σ|e|` divided by the reference area. Change error is `Σ|e₂ − e₁|` divided by the average of the two reference areas. It penalizes growth where the outline should recede. Sum over the image, including empty pixels and coverage added outside the reference. Compare matched steps on the same side of zero within a sweep. The small sweep uses 1°, 2° and 4°, the main sweep uses 8°, 12°, 16° and 20°, and stress uses 30° and 45°. Each includes both signs. There were zero boundary hits and zero shape error at 0°.

| Tree height | Main shape error | Relative reduction | Main change error | Relative change | Worse changes |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 352 px | 19.47% → 15.69% | 19.4% | 14.76% → 17.28% | +17.1% | 36 / 36 |
| 176 px | 16.88% → 12.01% | 28.9% | 10.11% → 11.53% | +14.1% | 36 / 36 |
| 88 px | 14.45% → 8.71% | 39.7% | 6.59% → 6.74% | +2.3% | 20 / 36 |
| 44 px | 11.62% → 5.69% | 51.1% | 4.47% → 3.76% | −15.9% | 2 / 36 |

At 88 pixels, doubling the linear sample density still increased median change error by 1.8%. Passing shape alone at 88 and 176 fails the decision rule. There is a real opportunity cost at 44 pixels. For those smaller crowns the two extra planes improve both geometry measures. Rendering them would triple quads per tree before culling. This experiment leaves their atlas, overdraw and shadow cost open.

<details>
<summary>All sweeps, maxima, area bias and paired outcomes</summary>

Each cell reads flat → layered, in percent of reference area. W / L counts views or view pairs with less / more error after the change. Bias is the signed area difference of largest magnitude for each method. A reversal means the change decision disagrees with the still at the end of that step. ⁺ marks the higher density run.

| px | Sweep | Shape median | Shape max | W / L | Change median | Change max | W / L | Bias | Reversals |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 352 | small | 6.96 → 4.60 | 11.83 → 8.43 | 36 / 0 | 5.49 → 5.59 | 8.46 → 8.91 | 14 / 10 | -1.22 → +0.44 | 10 |
| 352 | main | 19.47 → 15.69 | 28.64 → 22.40 | 48 / 0 | 14.76 → 17.28 | 17.76 → 21.00 | 0 / 36 | -7.70 → +2.34 | 36 |
| 352 | stress | 34.45 → 27.92 | 44.79 → 39.73 | 24 / 0 | 36.15 → 36.99 | 41.48 → 46.96 | 4 / 8 | -25.80 → -5.77 | 8 |
| 176 | small | 4.91 → 3.39 | 8.90 → 5.89 | 36 / 0 | 3.94 → 3.74 | 5.78 → 5.50 | 24 / 0 | -1.22 → +0.44 | 0 |
| 176 | main | 16.88 → 12.01 | 26.14 → 18.90 | 48 / 0 | 10.11 → 11.53 | 11.73 → 14.60 | 0 / 36 | -7.70 → +2.34 | 36 |
| 176 | stress | 32.91 → 25.17 | 43.03 → 36.61 | 24 / 0 | 31.44 → 30.38 | 35.72 → 39.07 | 5 / 7 | -25.80 → -5.77 | 7 |
| 88 | small | 3.33 → 2.24 | 6.58 → 4.00 | 36 / 0 | 2.62 → 2.43 | 3.99 → 3.24 | 23 / 1 | -1.22 → +0.44 | 1 |
| 88 | main | 14.45 → 8.71 | 23.00 → 14.56 | 48 / 0 | 6.59 → 6.74 | 7.75 → 8.76 | 16 / 20 | -7.70 → +2.34 | 20 |
| 88 | stress | 30.20 → 21.24 | 39.83 → 31.58 | 24 / 0 | 26.49 → 23.48 | 29.28 → 30.07 | 10 / 2 | -25.80 → -5.77 | 2 |
| 44 | small | 2.30 → 1.45 | 4.80 → 2.72 | 36 / 0 | 1.75 → 1.45 | 2.79 → 2.01 | 24 / 0 | -1.22 → +0.44 | 0 |
| 44 | main | 11.62 → 5.69 | 18.80 → 9.79 | 48 / 0 | 4.47 → 3.76 | 5.44 → 4.94 | 34 / 2 | -7.70 → +2.34 | 2 |
| 44 | stress | 26.74 → 16.06 | 35.72 → 24.08 | 24 / 0 | 20.53 → 16.15 | 23.13 → 18.56 | 12 / 0 | -25.80 → -5.77 | 0 |
| 88 ⁺ | small | 2.97 → 1.76 | 6.24 → 3.50 | 36 / 0 | 2.23 → 1.65 | 3.50 → 2.54 | 24 / 0 | -1.16 → +0.56 | 0 |
| 88 ⁺ | main | 14.24 → 8.44 | 22.71 → 14.28 | 48 / 0 | 6.14 → 6.25 | 7.21 → 8.31 | 15 / 21 | -7.78 → +2.38 | 21 |
| 88 ⁺ | stress | 30.03 → 21.08 | 39.74 → 31.32 | 24 / 0 | 26.17 → 23.34 | 29.06 → 29.59 | 10 / 2 | -25.82 → -5.63 | 2 |

</details>

## A smoother sheet meets the cutoff

We tried [27 grid and blur settings](search_cards.csv) on the first six trees. Each [fit](bend.py) scatters depths to a grid with triangle and radius weights. Blur weighted depth and total weight separately, divide, then cap the change along each row. We chose 28 × 64 cells at 0.38 cells of blur. The [second plan](https://github.com/dlcksghl159/realism-lab/blob/5f64f14/studies/docks/bend-plan.md) fixes the method and thresholds before generating 12 new trees and new angles of ±7°, ±11°, ±15°, ±19° and ±23°. These are fresh seeds from the same generator. They do not cover other species.

- **Sheet geometry** displaces the points to the continuous surface. It reduced median shape error by 22.46% at 88 and 18.05% at 176, above the 15% requirement. Change error fell by 6.73% and 3.24%.
- **Filtered atlas** stores depth in one byte. Two inverse lookups warp the area-reduced front mask with bilinear sampling. Compared with the same atlas without displacement, shape error fell by 16.84% and 15.81%. Change error fell by 2.35% and 1.49%.
- **Hard cut** turns both filtered images into binary masks at alpha ≥ 0.355. The reference keeps its fractional coverage. All 120 shapes at each size improved with depth, but median change error **increased** by 3.28% at 88 and 2.53% at 176. That hurt 60 and 58 of the 96 pairs respectively. The worst error actually fell at both sizes. Choosing the worst case alone would change the decision.

The change requirement applied to **every** treatment. Retain the flat card and save the sheet as a candidate for a different transparency path. These are CPU projections. They measure geometric and sampled coverage changes for an angular step. Wind, perspective, temporal sampling, mip transitions, hardware MSAA and frame pacing can all change the on-screen result. A real-time flicker claim would need a timed camera move through the game.

<details>
<summary>All 12 held-out trees, paired by processing path</summary>

Cells read matched baseline → candidate. Layers and sheet geometry use the flat point projection as baseline. Atlas and hard cut each use their own undisplaced image. Definitions follow the first table.

| px | Method | Shape median | Shape max | W / L | Change median | Change max | W / L | Bias | Reversals |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 88 | Layers | 14.77 → 9.16 | 26.09 → 17.20 | 120 / 0 | 6.58 → 6.68 | 8.63 → 9.32 | 29 / 67 | -8.82 → +2.57 | 67 |
| 88 | Sheet geometry | 14.77 → 11.45 | 26.09 → 20.21 | 120 / 0 | 6.58 → 6.14 | 8.63 → 7.96 | 93 / 3 | -8.82 → -8.65 | 3 |
| 88 | Filtered atlas | 14.72 → 12.25 | 25.68 → 21.23 | 120 / 0 | 6.03 → 5.89 | 8.14 → 7.57 | 91 / 5 | -10.26 → -10.04 | 5 |
| 88 | Hard cut | 21.45 → 19.49 | 33.84 → 30.52 | 120 / 0 | 7.73 → 7.99 | 11.37 → 10.44 | 36 / 60 | +13.52 → +13.39 | 60 |
| 176 | Layers | 17.18 → 12.67 | 30.08 → 21.95 | 120 / 0 | 9.97 → 11.50 | 12.92 → 15.68 | 1 / 95 | -8.82 → +2.57 | 95 |
| 176 | Sheet geometry | 17.18 → 14.08 | 30.08 → 24.19 | 120 / 0 | 9.97 → 9.64 | 12.92 → 12.33 | 85 / 11 | -8.82 → -8.65 | 11 |
| 176 | Filtered atlas | 17.26 → 14.53 | 30.06 → 24.92 | 120 / 0 | 9.13 → 9.00 | 11.95 → 11.47 | 76 / 20 | -10.28 → -9.98 | 20 |
| 176 | Hard cut | 20.39 → 17.44 | 33.02 → 27.93 | 120 / 0 | 10.45 → 10.72 | 13.65 → 13.43 | 38 / 58 | +9.65 → +9.65 | 58 |

</details>

## Run it

Python 3.10+ with its standard library can reproduce both verdicts and recompute all 2,418 data rows independently from the archived masks.

```sh
python -S studies/docks/canopy_score.py
python -S studies/docks/bend_score.py
python -S studies/docks/cards.py
```

[Six-tree rows](canopy.csv) · [2× masks](canopy-2.bin.gz) · [4× masks](canopy-4.bin.gz) · [holdout rows](bend.csv) · [holdout images](cards.u32.gz) · [reader](cards.py)

The first two archives pack bits most-significant first by tree, yaw, method, row and column. The last stores linear coverage × 65,536 rounded to unsigned little-endian 32-bit integers, ordered by tree, yaw, size (88 then 176), method and row. See `VIEWS`, `FRESH` and `NAMES` in the reader. Recompute the initial table from the masks, replay the exploratory search, regenerate the holdout and draw the figure with the development dependencies (NumPy, Numba, Pillow, SciPy and Playwright Chromium).

```sh
python studies/docks/canopy.py
python studies/docks/search_cards.py
python studies/docks/bend.py
node studies/docks/crown_figure.mjs
```

To regenerate the masks, add `--capture` to `canopy.py` and `cards.py`. Both write under `.local/docks/`. Compare the decompressed bytes. Related work and sources are listed in the [first plan](canopy-plan.md) and the earlier [coverage study](../foliage/).
