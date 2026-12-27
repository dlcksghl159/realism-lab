# Does a good transport test transfer to the actual cup?

**New check on an existing shot.** We have seen the analytic experiments, the BFECC film field and the comparison against unrelated rings. No method has been scored on the film velocity. The [production flow](bar/foam.py) adds dye, fades toward a bed pattern and uses an approximate reverse displacement. The exact reversibility of the analytic tests does not hold here. This check concerns transport of a scalar in this designed field. There is no physical reference for real crema.

## The reference

Use the production recipe from 60 frames before the 18-second pour, at 30 updates per second. The velocity map, time discretization and source injection stay fixed. At each requested grid center trace the entire sequence **backward** through the prescribed one-step displacements. The continuum recurrence at time step n is

```text
p = q − Δt v(q, t)
F[n](q) = (1 − r) ((1 − k(q, t)) F[n−1](p) + k(q, t) color(q, t)) + r bed(q)
```

where r = 0.17 Δt. Accumulate each color and bed term multiplied by the remaining weight. Evaluate motion, edge mask, color and injection at continuous positions in double precision. Use periodic bilinear reconstruction of the fixed bed and the initial dye only. Never resample an intermediate transported field onto a grid in this route. This is a reference for **one discrete flow map**, with fixed forcing and a declared reconstruction model. It does not estimate the time-integration error or preserve physical mass. Check a single step against production and check weights sum to one.

## Comparisons

- From identical input at each grid, use the production bilinear and bounded BFECC steps, plus the bounded two-pass MacCormack form in the analytic study with the same displacement reversal as BFECC. Run 128², 256² and **512²**. Initial random values can differ by resolution. Only make matched comparisons within a grid. Verify that the 512² BFECC display field reproduces the existing movie bake after 16-bit quantization.
- At frames **0, 90, 180, 240, 270, 300, 420 and 539**, query the lattice of 128 × 128 cell midpoints, rounded to the center of the containing grid cell by floor on each axis. Keep only queried centers within radius 0.95. Score mean absolute error before static grain, display rim and clipping. Also report RMS, signed bias, and mean absolute error separately at radius ≤ 0.28 and outside that circle. Share the sample table and code for independent re-aggregation. Frames along one evolving trajectory are correlated.
- At each resolution compare the two corrections with plain bilinear and BFECC with MacCormack. A useful improvement here requires at least **6 of 8** lower MAEs and **10% median** relative reduction, without a median regression above 5% in either radial region. Report all losses, including the worst absolute and relative changes. The 512² result is primary.
- At frame 240 additionally evaluate the entire 512² grid. Use identical grain, clipping and 16-bit quantization for all four variants. Render a diagnostic close-up at the static macro camera changing **only** that texture. Rebuild each time. Compare pixels on the same rectangular foam region as the cache test scaled to the output and show the actual magnitudes. This single display check is descriptive. Low numerical error need not be visible after shading and depth of field.

The surface animation is already in production. This is a transfer assessment and does not select a new film based on one favorable score.
