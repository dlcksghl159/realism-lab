# Freeze the implementation on earlier observations

We [published the decision rule](https://github.com/dlcksghl159/realism-lab/commit/d1a071a1d7ad00bd23294cebf360f5254552aca5) before writing this implementation. We have used the two development archives from 2023. Neither 2024 archive has been collected yet.

## A missed direction

On 30 March 2023 at 12h10 UTC, the [Oregon record](../swell/46002-extract.tsv) has a nonzero 0.110 Hz band. Its two reported bearings are 320° and 321° and the normalized radii are 0.98 and 0.93. The variances of the direction projected onto east, north and the diagonals are about 0.00651, 0.03309, 0.00173 and 0.03787. That covers all four axes in [the first study](../swell/). All are positive. Yet the minimum over **all** directions is about −0.00263.

A negative variance is impossible in a positive mixture. We leave that date out of the new all-direction exercise and leave the earlier four-axis results intact. The [JS reconstruction](stations.mjs) checks eigenvalues in world coordinates. A separate [Python audit](score.py) uses angles relative to the first moment.

## What we saw in development

| 2023 development sample | Dates used | Both tolerances at 14 | Both at 21 | Dates with a strong opposite at 14 / 21 |
| --- | ---: | ---: | ---: | ---: |
| South Hatteras | 365 | 46 | 344 | 29 / 0 |
| West Oregon | 265 | 71 | 259 | 8 / 0 |

These are the proposed forward fits. The 95th percentile of the worst absolute autocorrelation error at 21 was about 0.67 and 0.72. **Even a successful motion fit can produce different recurrence.** No recipe has passed the new-site test yet.

## Numerics

[The fitter](thin.mjs) scales each row of the active matrix by the largest absolute value in that row, leaves all-zero rows alone, then pivots in row-major scan order with first tie priority. A largest remaining magnitude at or below 5 × 10⁻¹⁴ ends the pivot search. It sets the first remaining free coefficient to one and any others to zero. Back substitution gives a dependence. Both signs of the dependence define a nonnegative endpoint. The smallest absolute step also minimizes the squared change in energy along that line.

The chosen limiting entry is discarded. Any additional zero entries leave at the same time. A negative remainder from roundoff smaller in magnitude than 10⁻¹² of that entry's prior energy is allowed to vanish. The program guards energy and fit residuals. A thrown error must be recorded as a failure, even if a later implementation succeeds. Wave parameters cross the fit API as wavelength, amplitude, angular frequency and normalized XZ direction.

[Greedy](choose.mjs) stores a residual vector in normalized feature space. At each step it minimizes along the segment by clipping the negative directional derivative of half the squared norm divided by the squared step length. Ties favor earlier input. An unused column can get zero share. It remains available to the corrective steps. The [motion check](motion.mjs) counts 272 sign comparisons per usable day, four screen axes at four held-out filters for each of 17 motions. The two diagonals are bearings 45° and 135°.

Run with Node 22.17.0 to reproduce the numerical environment. [The replay](replay.mjs) also prints median and 95th percentile elapsed milliseconds per selection using `performance.now()` on the current host. We timed each measured day once in date order, 14 then 21, Thin, Reverse, Height, Slope then Greedy, including initial compilation. The timed region starts at the call with prepared columns and ends before [scoring](score.py). It includes any conversion to and from the wave API. Record the first measurement run. Timing is descriptive. Different engines or math libraries may change ties in the reduction. A replay reports differences beyond 10⁻⁸.

```sh
node studies/few-waves/proof.mjs
node studies/few-waves/replay.mjs 41002
node studies/few-waves/replay.mjs 46002
```

The first check used designed degenerate cases and 5,040 views from the earlier stations. The selected waves also went through [the separate encounter function](../../skills/realism-lab/scripts/encounter.mjs), including diagonal motion. The largest protected signed-score difference was below 8 × 10⁻¹⁵ here.

[Sample](sample.py) one archive explicitly at a time, then use `replay.mjs` and `score.py` with that ID. The `--record` flag is for first collection only. Neither published data nor any code from the earlier study is changed.
