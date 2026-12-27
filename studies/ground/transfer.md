# Does a denser contact grid travel?

**Timing of this follow-up.** We have seen the first geometry cohort. The 5 × 5 narrow grid covered 87 of 165 assets at the original threshold, below our goal of 75%. All 6,105 exact projections agreed with a separate Three.js read to within one millionth of a model diagonal. This check was specified before acquiring the new geometry cohort for support analysis or evaluating the denser grid. Descriptors and category counts were known. Some inputs have appeared as props or catalog items elsewhere in this project.

## One change

Keep the same angular domain as in [the first protocol](design.md). Subdivide each direction cell into four equal squares. The result has 81 directions (9 × 9) with 64 possible cells. It still uses only the four corners of the selected cell per query. Include the original 25 directions and a further subdivision to 289 directions for sensitivity. Keep the same lower and upper tests, tolerance, direct scan fallback and geometry checks. The equal-angle wide grids do not enter this comparison. The earlier conclusion stands even if this new method works.

## Data and directions

- Include every available 1K descriptor in Tools & Equipment, Food & Kitchen, Decor & Art, Apparel & Personal Items, Industrial & Infrastructure, Office & Stationery, Leisure and Lighting from the same [intake list](../intake/cohort.json). This gives 215 available descriptors. One office item has no such file. Keep the initial exclusion rules. Tools, clothing, decor and lamps challenge very different silhouettes. Some have no ordinary floor pose. This is a geometry query, not an inference about where they belong.
- Use the same 37 orientations as before. Also evaluate 24 fresh normal directions common to all models. Use CPython's `random.Random(43129)` and draw tilt first, then azimuth, using two `random()` values per direction. For the first 12 use tilt `1 + 6u` degrees. For the next 12 use `7 + 8u`. Use azimuth `30(i mod 12 + v)` degrees, where i starts at 0. Record the actual angles in the ledger.
- Report per-asset acceptance on the old 24 shallow directions and the new 24. Report stress fallbacks at 35°. Record any violation of the same tolerances as before. Recheck direct heights through a second loader. Include the point count of a full hull as an exact geometric alternative.

## Decision

For each set of 24, pass an asset only when at least 22 directions are accepted from the interval alone. For the 9 × 9 method to meet our transfer criterion, **at least 75% of eligible assets must pass in each set** with no accepted result beyond tolerance. Show both fractions even if one fails. Do not silently replace the method with 17 × 17. Report each category separately, and identify cases where extra construction or memory saves no exact scan.

The native pose and 35° stress examples do not enter this decision. The separate [tire illustration](https://polyhaven.com/a/old_tyre) comes from Vehicles & Transport and is outside both cohorts. It will demonstrate contact along a rotation, not the success rate of the cache. The claims are geometric, independent of a timing or preference experiment.
