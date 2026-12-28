# A depth field for a single tree card

The three-layer method failed the [original plan](canopy-plan.md). At a 176-pixel tree height, the three planes reduced median shape error by 28.9% on the main sweep but increased median signed-change error by 14.1%. All 36 main motion pairs at that size got worse. At 88 pixels the motion regression persisted at twice the reference density. Keep the flat tree as the comparison.

## Development set

On those same six trees we tried projecting each point onto a continuous sheet. Scatter point depths to a grid using triangle weights multiplied by point radius. Blur the weights and weighted depths separately, then divide. Limit the increase or decrease in depth along a row to 0.73 times the cell width. The bound keeps neighbouring samples in order up to 45° of yaw. This is a regularizer, not a solution to occlusion.

An exploratory search on the original main sweep tried 27 combinations from 1 × 16 to 60 × 128 cells. At 8 × 16 with blur 0.33 cells, median shape error fell just 5.0% at 176 pixels. At 28 × 64 with blur 0.38, it fell 17.6% and change error fell 3.7%. More cells gave little additional improvement. Those observations choose the method. They cannot validate it.

## Holdout and deployment test

Use **12 fresh branch clouds** with seeds 21430 through 21441. Repeat the six parameter tuples of the pinned generator in order, twice. No cloud with these seeds has been built for method selection. Use new angles of ±7°, ±11°, ±15°, ±19° and ±23°, plus 0° as a check. Evaluate consecutive same-side pairs only within each sweep, from the smallest to the largest absolute angle. Repeat the 88- and 176-pixel geometry measurements of the first study at two samples per axis. Include the flat and failed three-plane controls. The full-depth point projection remains the reference.

Then test the shader approximation separately. Use the flat projection as a source alpha atlas. Sample it on the output pixel centres, with area-reduced or trilinear filtering to account for projected size. Project the depth grid into a one-channel texture, sample it bilinearly and apply two inverse steps to the source coordinate. Compare against the same texture projection without displacement. Clamp the tangent to the magnitude at 35°. Test continuous coverage and the game's hard cutoff of 0.355. Use the full reference coverage for both, so the cost of binarizing the output is visible. Record the worst result, area bias and count of per-pair regressions. This is a CPU approximation. Wind, perspective, mip selection and colour compression on the GPU require a separate check.

Require at least 15% lower median shape error and no increase in median signed-change error at **both** tree sizes for the geometry. Require lower median shape error and no increase in median signed-change error against the matching flat path at both sizes for **each** sampled shader treatment. Use the same integral errors and denominators as before. Keep the default flat if any gate fails. Do not change the grid or cutoffs after scoring these clouds. Store a full record of failures and wins. A pass licenses a runtime test, not a general claim about trees.
