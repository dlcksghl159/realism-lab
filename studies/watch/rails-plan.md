# Nine points can all fall on the bars

In the [first layout study](sight-plan.md), a battery was 67.1% exposed at yaw 20°, elevation 22°, range 4 D. All nine bank points landed behind rails. The average over masks had favoured this method. The rail subset favoured the regular grid. Test the failure on new spacings, diagonal edges and a continuous orbit. This plan precedes changing the pattern.

## Change only the point selection and lookup

Use the same original subjects, lens, projected crop and 24-view bank per mesh. The methods below test the same foreground obstruction geometry. No frame histories, target motion or exposure smoothing. All nine-point methods return a fraction of unblocked points.

- **Grid** and **Bank** are unchanged from the [first experiment](sight-plan.md).
- **Spread.** Divide the occupied mask into nine equal populations by Y. Within each band split the population into nine by X. Select one cell per band and use each X rank once, a variant of [Latin hypercube sampling](https://www.pbr-book.org/3ed-2018/Sampling_and_Reconstruction/Stratified_Sampling). Constrain the permutations to one representative in each coarse 3 by 3 block. Use the occupied pixel nearest each selected cell's centroid. Pick a permutation once per bank view from all valid combinations. Minimize the mean squared error over cumulative population at 16 equally spaced midpoints on X, Y and both diagonals, plus the mean squared complex moment error over horizontal and vertical frequencies 1 to 6 cycles per crop. Compare to all occupied pixels. Break ties in enumeration order. Each bank holds the corresponding nine local 3D points. The [discrepancy discussion](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_and_Integration) and [jittered shadow sampling](https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-17-efficient-soft-edged-shadows-using) motivate checking both gradual edges and repeated structures. The objective and weights are specific to this test.
- **Blend.** Project the two bracketing Spread views at the nearest stored elevation. Blend their resulting visibility fractions linearly by yaw, wrapping round the circle. Do not interpolate 3D points across the object. Charge this at 18 queries. It is a temporal comparison at a higher budget.

Fit without using new test frames. Revisit the battery failure only as a diagnostic.

## One degree at a time

Orbit at yaw 0 through 359 degrees around each object, first at elevation 6 degrees and range 2 D, then 28 degrees and 3.3 D. At each of these 2,160 poses use a 256-square first-hit reference as before. Masks are fixed in the normalized crop so world motion does not confound sample movement. The following tests use `f(a) = a − floor(a)`.

| Set | Pass if |
| --- | --- |
| Vertical | `u < 0.42` |
| Horizontal | `v < 0.55` |
| Slot | `abs(u − 0.5) < 0.17` |
| Sloped slot | `abs(0.8 u + 0.2 v − 0.5) < 0.12` |
| Rail | `f(5.25 u + 0.273) < 0.54` |
| Mesh | `max(f(3.6 u + 0.35), f(3.4 v + 0.27)) < 0.67` |

In addition, freeze every fifteenth camera and sweep a whole period at 32 equally spaced midpoints for each of 2.75, 4.5, 6.25 and 8 cycles. Use the rail rule with these spacings and phases and keep the 54% opening. Give every frame the same weight.

## Checks

On swept rails the primary comparison is the mean absolute area error of Spread against Bank at equal cost. Report the Grid comparison, worst error, 95th percentile, and complete misses when reference visibility is at least 50%. On the orbits report mean absolute area error, absolute error of the signed frame-to-frame change, the worst change error and alert flips at the illustrative 35% rule. Include the wrap step. Separate steps that change the nearest bank view and report false and missed alerts. Compare Blend with the nine-point methods without erasing the query premium. Split results by subject or obstruction type. A pattern could win on static rails yet flicker more on a turn. Keep any losses. No inference about physical detection probability, in-game feel, randomized foliage or GPU performance.
