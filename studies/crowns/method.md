# How the ride is scored

[The question](README.md) · [Initial plan](plan.md) · [Follow-up](follow-up.md) · [Model](grove.py) · [Scoring](measure.py) · [Checks](check.py)

## One camera and two histories

The eye moves on the track at x = 0, 2.8 m above the datum. Positive z runs down the track. The first row sits at z = 0 and the next two at 9.6 and 19.2 m. If the eye is d metres short of row one, project a point in metres to

```text
x_pixel = 192 + 300 x / (z + d)
y_pixel = 128 − 300 (y − 2.8) / (z + d)
```

The 384 × 216 test aperture has a shifted horizon. The viewer draws at twice the linear sampling rate and scales with the window. Width is the difference between the extreme projected crown vertices before clipping. The changing trees fit at their switches. The closest view clips some outer trees. The union mask always clips to the aperture. At 1920 × 1080 with matching framing, multiply analytical widths by five and measure coverage again.

At 30 samples per second, 3 and 24 m/s give 0.1 and 0.8 m steps. The regular legs include 68 and 20 m. The second grid starts and finishes half a step inside those endpoints. Each approach starts outside the fine range. Every tree reaches its final tier before the return. The viewer reconstructs the appropriate history on either monotone leg when seeking. It shows the regular grid only.

## One crown

Five overlapping solids form a crown. A solid has six points around its middle and two poles. Each triangle splits into four by adding shared midpoints. Push those midpoints outward for the detailed tree. The wide cases stretch the cheap x and z displacements from each local centre by 1.48 before the fit. The wide and narrow trees also have different seeds, so their difference cannot isolate scale alone.

| Table key | Mesh rule |
| --- | --- |
| `cut` | Use the fine mesh at trunk depth ≤52 m. |
| `far` | Use 62 m. |
| `offset` | Keep a stable cut per tree, displaced by ±1.6 or ±4.8 m with each offset used once per row. |
| `hold` | Enter at 52 m. Keep the fine mesh until depth exceeds 54 m. |
| `fit` | Hold and horizontally rescale each cheap solid. |
| `morph` | Hold and interpolate vertices over 10 m. |
| `both` | Combine the fit, hold and interpolation. |
| `shoulders` | As above, with alternating heights on the cheap mesh. |
| `cheap`, `fine` | Fixed controls for the whole ride. |

For each of 16 equally spaced horizontal directions take the maximum dot product of the direction with each vertex relative to the clump centre. Given the resulting cheap and fine supports `c` and `f`, the least squares scale is `sum(c f) / sum(c²)`. Scale x and z by this factor and round to millimetres. A width fit still permits missing area above the equator.

For the repair let `m` be the midpoint height of the poles and `h` half their vertical separation. Set alternating middle vertices at `m − 0.6 h` and `m + 0.6 h`. The [last ten exploratory settings](screen.tsv) sample the approach every fifth tick on 47 and 918. That check uses a single sample per pixel. At the selected horizontal size, 60 and 65% differ by only 0.0025 percentage points on 47. The factor is an asset choice.

At 52 m the fine triangle list reproduces the coarse surface exactly, with its edge vertices at the midpoints. Interpolate all fine vertices from that surface to full detail with `clamp((52 − depth) / 10, 0, 1)`. On exit a retained fine list beyond 52 m stays collapsed until released. The shape can stop changing while the cost stays high.

The replay checks opposite edge pairs and the sign of every repaired face relative to the midpoint between its clump's poles. For a triangle with linearly moving endpoints, the signed determinant is cubic in the interpolation weight. Group its eight terms by the number of final positions selected. All four coefficient sums are positive, and their weights `(1−t)³`, `t(1−t)²`, `t²(1−t)` and `t³` are nonnegative. This checks face orientation throughout the move. Different clumps intentionally intersect.

## Reading the tables

- [Summary](summary.tsv) takes the worst value for each measure independently. [Rides](rides.tsv) keeps one row per seed, rule, speed, direction and phase. The 208 legs include repeated poses of four constructed stands. They are correlated. Blank cells were outside that test.
- Subtract the fine width at each pose from the candidate width. Take the absolute difference of successive signed errors. `step_px` gives the worst tree and `row_px` the worst sum over a simultaneous row of four. `row_id` and `eye_m` give the first such maximum on that leg and the remaining distance to row one. `drift_px` compares individual widths six intervals apart. [Trace](trace.tsv) keeps the raw widths of the inner right tree in row one. `in` approaches and `out` retreats.
- For each sample on a 2 × 2 grid per pixel, form the union of the twelve opaque crowns. Let `e` be the candidate bit minus the fine bit. Shape mismatch is `100 sum(abs(e)) / fine_area` averaged over frames. Peak change is the largest `100 sum(abs(e_now − e_previous)) / mean_fine_area` for a pair of adjacent frames. Opposite errors count twice. No other scenery enters this pass. [Sampling](sampling.tsv) repeats the three key methods with both face orientations at 1, 4 and 9 samples per pixel. Both orientations together agree with front faces alone at four samples on these comparisons.
- `flips_in` and `flips_out` count changes of submitted mesh after arriving exactly at the watched tree’s threshold from the far and near side. Hold for one second and oscillate ±0.8 m three times. `height_step_px` is an extra height check on the regular 24 m/s approach. On 918 it **rose** from 0.39 px for the instant switch to 0.73 px after repair.
- `hitch_px` skips eleven updates from 52 to 42.4 m or back. The repaired peak becomes 1.35–1.89 px. Even without a gap, the worst 200 ms drift reaches 2.49 px. A smoother transition can still look like growth.

## Cost and transfer

Each tree uses 40 or 130 indexed positions and 60 or 240 triangles. `mean_pct` and `peak_pct` charge all submitted crown triangles before culling relative to twelve fine trees. The mean limit is 65% per leg. A packed implementation using three 32-bit floats per position would need 480 and 1,560 bytes per tree for the two position sets. A second explicit position per fine vertex adds another 1,560 bytes, or 18,720 per stand. Edges can also reconstruct those targets. These figures omit indices, surface attributes and alignment.

The illustrative [WebGL renderer](landscape.js) instead expands flat-coloured triangles on the CPU with seven floats per corner. Its crown buffer spans 60,480 to 241,920 bytes **per panel**. The ground shade is fixed. Rendering two views, building buffers, shadows, materials, motion vectors and streaming require their own timing in a game.

[Ground distance](radial.tsv) is a later check of the distance convention. Measuring horizontally from each trunk naturally spreads the switches, but the largest instant row still jumps 17.56 px on 802. At 42 m of track depth none of the twelve trees reaches full shape with a 42 m radial end. The widest offset reaches just 62.26% of its interpolation. Finishing at 46 m of ground distance restores all twelve. The worst individual step across the four stands then rises to 0.71 px. This transfer tests width, detail and triangle counts only.

## Verify or rebuild

The default replay checks all 208 legs, 96 more ground-distance legs, [coverage probes](probes.tsv), the width trace and [viewer input](grove-data.js). It uses up to four worker processes. Add `--serial` for one. The optional browser test needs the repository’s Playwright and Chromium installation. All commands run from the root.

```sh
python -B -S studies/crowns/check.py
python -B -S studies/crowns/check.py --extra
node studies/crowns/test.mjs
```

The second command adds the exploratory screen and the three coverage grids. To replace the tables and viewer input explicitly, run the Python command with `--save`. To rebuild the three WebP figures, run the Node command with `--save`. They use the local system font.

On Python 3.10.10 and Chromium 145 with SwiftShader, 3,172 viewer widths matched the saved values within 0.000006 px. At 32 poses and methods, raw mask counts differed by at most 9 of 331,776 samples from the CPU pass. This count check allows 20 for edge rounding and cannot locate each differing sample. The test exercises playback, scrubbing, reversal, keyboard, a simulated touch layout and context loss. No physical phone, target GPU or player session was measured.
