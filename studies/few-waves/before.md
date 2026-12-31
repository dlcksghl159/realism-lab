# How many waves can a game afford to forget?

**Prospective test · 31 December 2026.** A boat turns. The artist wants the big swells, the little ripples and a change of direction under camera travel to survive on a cheaper water mesh. Keeping the tallest waves can sacrifice moving detail. Can a few real-valued directional cosines with positive energy preserve the motion cue for any straight run?

We propose choosing components by the sums that a moving view needs. The first test is algebra. The harder one is to keep motion at **other levels of detail**. [Search and alternatives](search.md)

## Before seeing two new sites

Use the two [2023 sites](../swell/) as development material. Freeze this plan before implementing and the implementation before collecting either 2024 sample. Then publish the first result before opening the second. If the program fails, preserve the failure and publish any amended test before applying it to unopened material.

1. Start with [51001 near Hawaii](https://www.ndbc.noaa.gov/station_history.php?station=51001), then [42059 in the eastern Caribbean](https://www.ndbc.noaa.gov/station_history.php?station=42059). We checked listings for all five annual NDBC tables. We have not looked at their 2024 measurements. Do not replace sites or years. Follow the [same acquisition and nearest-noon rules](../swell/before.md#freeze-the-sample) with 2024 in the filenames and all **366** UTC dates. Keep gaps and each table's original status.
2. Require both moments at every positive-energy frequency. Use the same bounds on fields and the same exceptions for zero radii and empty bins. Drop a date if the directional covariance below has an eigenvalue below −10⁻¹⁰ at any used frequency. Record the number of such bins and dates. Clip only smaller numerical violations to zero and rescale the eigenvalues to their original trace. Do not infer physical reasons for invalid moments.
3. Keep eligible dates with `4√Σ E P ≥ 0.25 m` at σ = 12 m. This is the most blurred view. Every date contributes one result per recipe, however many camera moves we try. Require at least 150 eligible dates across at least six months at **each** site to recommend anything across sites. Report the eligible fraction, status counts, per-month coverage and bounds when treating every unavailable date as passing or failing the motion tolerance.

## A reference we can draw

Use linear deep water, independent uniform phases and a world-space isotropic Gaussian before taking a section. X is east and Z north. Call a single cosine a component. For each of 46 frequency bins use the [same variance, radius conversions and dispersion](../swell/before.md#calculate-the-reference). Let `E` be the variance, `ω = 2πf`, `k = ω²/9.81` and `P = exp(−σ² k²)`. Convert degrees before evaluating trigonometry.

```text
μ  = −R1 (sin α1, cos α1)
Mxx = (1 − R2 cos 2α2) / 2
Mxz = R2 sin 2α2 / 2
Mzz = 1 − Mxx
C = M − μ μᵀ
```

Use both eigenvectors of C, largest eigenvalue first. The major axis angle from X toward Z is half `atan2(2Cxz, Cxx − Czz)`. On an exact tie use X. Turn 90° for the next vector. For each unit vector v, intersect the line `μ + t v` with the unit circle. Let its distances along the positive and negative directions be a and b. Give the positive endpoint fraction `b/(a+b)` of this chord's energy and the negative endpoint the rest. Give each chord fraction `λ/trace(C)` of E, omitting zero weights. If `1 − |μ|² ≤ 10⁻¹⁴` use the normalized mean alone.

Why this works follows from the two roots of the quadratic. The endpoint average is μ. Its variance along v is `ab = 1 − |μ|²`. The two weighted chords restore the two eigenvalues. This yields **up to 184 components**. There are many other realizations. The buoy does not supply these individual components or their phases. Compare energy, first and second moments and the motion result to the direct expressions before trusting any reduction.

## What to preserve

For unit propagation direction d define seven features at each chosen blur.

```text
P (1, ωk, ωk dx, ωk dz, k² dx², k² dx dz, k² dz²)
```

Weight by E and sum. Call the resulting scalar pair, vector and symmetric matrix `A, B, p, Q`. The height scale is `4√A`. At screen-right unit vector u and world camera velocity v, the signed score is `D = uᵀ(p − Qv)/B`. This reduces to [the earlier formula](../swell/signal_math.py) for a camera moving along u. Holding these seven numbers fixes those predictions for every u and v. It also holds slope variance on every axis at the fitted blur. It says nothing about crest positions, foam, silhouettes, crest timing, lighting or whether the player sees a difference.

**Primary budget, 14.** Match these sums at σ = 0 and 12 m. **Larger budget, 21.** Also fit σ = 4 m. Keep original wavelengths and directions, changing energies. Stream components in ascending frequency, major then minor, positive then negative. When one over budget, eliminate a linear dependence among the columns. Scale rows, pivot on the largest remaining magnitude and take one free coefficient as one. Move the weights until at least one reaches zero. Of the two possible endpoints keep the one with the smaller squared change in the energies, with the subtracting endpoint first on ties. Never use a test blur to make this choice. Numerical details will be frozen with the development implementation.

Check for strictly positive output energies on the original support, within budget, including days originally below budget. At the fitted scales require all absolute errors in A, B, p and Q divided by reference A, B, B and trace(Q) respectively to be at most 10⁻⁸. Use the largest entry per block. Require the same tolerance for the reconstruction from chords against direct buoy moments at **every** scale. Mark failures explicitly and block a recommendation at that budget. Record support and the largest component's share of total energy.

## Challenge it at the same cost in components

Use the same component caps of 14 and 21 for three other recipes.

- **Height.** Keep the largest E. Rescale their combined variance back to the full unfiltered value.
- **Slope.** Do the same with the largest `E k²`. Rescale energy in the same way. Break either tie in input order.
- **Greedy.** Fit exactly the same feature rows as the proposed recipe, approximately, with nonnegative shares summing to one. Divide each row by the same block scale as in the tolerance check. Count the off-diagonal entry once. Use full input energy times the feature column for a one-component prediction. Start at the closest column in squared distance. Add the unused column with the smallest error after an optimal step along its segment from the present fit. Break ties by input order. After each addition do up to 64 corrective steps among selected columns. Move share from the occupied column of highest directional derivative to the selected column of lowest, minimizing squared error along that segment. Stop a correction on no improvement. Never add the same column twice. Report the number retained.

Also repeat the proposed recipe in **reverse input order**. This sensitivity run cannot replace the main answer. Measure support and error at both budgets. A count of components describes shader work only roughly. Record fitting time separately, with machine and method. Time will have no role in selecting a method.

## Decide using scales left out of every fit

At **σ = 2, 3, 6 and 9 m**, compare each result with the direct seven sums. Write Δ for candidate minus reference. For each day take the worst of four conservative bounds,

```text
L = max over held-out σ of ( ‖Δ(p/B)‖₂ + 9 ‖Δ(Q/B)‖₂ )
H = max over held-out σ of |√(A candidate / A reference) − 1|
```

Use Euclidean length for the vector and absolute largest eigenvalue for the symmetric matrix. By the triangle inequality, L covers every unit screen direction and every camera velocity up to 9 m/s. A large bound can overstate the actual error. Also report the largest actual error over free screen directions for a stationary view and 7 and 9 m/s on eight bearings 45° apart. For these same moves score signs along X, Z and the two diagonals. Count a lost clear sign when `|D| ≥ 0.10` in the reference and the candidate is weak or opposite, and count strong opposites separately. Group by date. Record the worst case with its velocity and blur.

Use nearest-rank percentiles, the sorted value at one-based index `ceil(n p)`. Report median, 95th percentile and maximum of L, H and the sampled worst error, plus the fraction of dates with `L ≤ 0.10`, `H ≤ 0.05` and both. For each equal-budget pair report days won, tied and lost on L, ties within 10⁻¹⁰, and median paired difference. Report results separately at each site.

Recommend the smaller **proposed** budget that satisfies all of the following at both sites. If neither succeeds, keep the component sets as comparison tools. No choice between the other methods follows from this rule.

1. Pass coverage, positivity and all exact-scale checks.
2. At least 90% of eligible days pass both held-out tolerances, including at least 80% in reverse order. There are no strong opposites in the forward run.
3. Beat both Height and Slope on L on at least 75% of dates each. Keep the 95th percentile of L within 0.02 above Greedy or better.

These thresholds describe a **game proxy**. A 0.10 error is one direction margin and 5% is a chosen tolerance on height scale. No player threshold is known. Check one more failure outside the decision rule. At σ = 0, compare normalized height autocorrelation at a fixed point for delays 1 through 60 seconds in whole seconds, `Σ E cos(ω t) / Σ E`. Report the maximum absolute error per date. An exact average velocity cue can coexist with an artificial repeating motion. None of these procedures are for marine use.
