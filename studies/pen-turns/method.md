# Calculating the motion and the ink

The [guide](README.md) gives a worked example. These are the assumptions behind [strokes.py](strokes.py), [measure.py](measure.py) and [ink.py](ink.py). Every trial lasts one second. Each timing rule consumes the same geometry.

## Build a clock

Let `p(q)` be a regular planar curve and `v` its tangential speed. Use absolute curvature κ. To make `v` proportional to `κ^(−β)`, integrate a **time density** and normalize it over the stroke.

```text
ds/dq = |p′|
κ     = |det(p′, p″)| / |p′|³
ρ(q)  = |p′| κ^β
t(q)  = integral(ρ, start, q) / integral(ρ, start, end)
```

Invert this last function to sample at a given time. For constant travel use β = 0. For β = 1/3 the density reduces to the cube root of the absolute determinant, the planar affine relation discussed by [Pollick and Sapiro](https://www.sciencedirect.com/science/article/pii/S0042698996001162). Tangent direction then changes at rate `κv`, proportional to `κ^(2/3)`. The power on angular speed differs from the one on travel speed.

The ellipse `p = (A cos q, B sin q)` has constant determinant `AB`. Thus panel time is simply `q/(2π)`. With `q = u + 0.65 sin u` the determinant picks up a factor `(dq/du)³`. Its cube root supplies exactly the needed change of variable. [warp.tsv](warp.tsv) tests 4,097 uniform parameter values for timing and 4,097 uniform times for position. Omitting `ds/du` and integrating only `κ^(1/3)` on the warped curve moves the cue to 139.67 ms and the tip by up to 287.08 px.

The held-out spiral uses `r = 0.12 exp(gq)` with `g = log(5)/(3π)`, heading `q + 0.57` and `0 ≤ q ≤ 3π`. Its distance per radian is proportional to `r` and curvature to `1/r`. Thus panel time is `expm1(wq) / expm1(3πw)` with `w = (1−β)g`. [Huh and Sejnowski](https://pmc.ncbi.nlm.nih.gov/articles/PMC4517202/) measured a mean spiral exponent near 0.70. The `steeper` row tries **β = 2/3 for travel**, shifting the cue from 159.91 to 202.16 ms. Treat it as a separate hypothesis for this shape.

## Change the view

For yaw α and board coordinate `p = (x, y)` in meters, write the image point `P` relative to the projected board center. The flat control has zero yaw. The orthographic squeeze uses α = 60° and `h = 0`. The perspective camera has focal length 672 px and the board center at 1.40 m.

```text
C = diag(cos α, 1)        h = sin α / 1.40       z = 1 + hx
P = 480 C p / z
P′ = (480 C p′ − z′ P) / z
P″ = (480 C p″ − z″ P − 2z′ P′) / z
det(P′, P″) = 480² cos α det(p′, p″) / z³
```

The last term in `P″` is parallel to `P′`. The other terms use the same linear map `480 C (I − p [h,0]/z) / z` on `p′` and `p″`. The matrix in parentheses has determinant `1/z`. Hence for β = 1/3, constant factors disappear on normalization and the image clock weights panel time by **inverse depth**. A fixed nonsingular affine view preserves this normalized timing.

For the oval `A = 0.60` m and `B = 0.17` m. Set `r = hA` and `k = √(1−r²)`. Unwrap the following angle φ from zero to one full turn.

```text
φ = atan2(k sin q, cos q + r)
dφ/dq = k / (1 + r cos q)
P = (a (cos φ − r), b sin φ)       a = 480 A cos α / k²       b = 480 B / k
```

Screen curvature time is `φ/(2π)`. At the quarter-turn mark this gives `0.25 − asin(r)/(2π)` seconds. The image clock also gives us a convenient way to generate **intermediate vertices** with any tip clock. For a mesh on the actual board, get image angles from `ImageOval.subdivide(lo, hi)[0]`, recover the panel parameter with `ImageOval.original(φ)` and evaluate the original curve. Keep the original endpoints. All these formulas require positive depth throughout and a fixed camera. Reproject the existing drawing if the camera moves. A moving view adds time dependence to projected speed.

## Check the fit

[fit.tsv](fit.tsv) uses N equally spaced times on the loop with offset `phase/(4N)` and periodic indexing. Compute `V = N(P₊ − P₋)/2` and `D = N²(P₊ + P₋ − 2P)`, then regress log speed on log curvature with an intercept. The reported β is minus the slope. A centered sum of squares at or below 10⁻¹⁸ counts as unresolved. A dash marks unavailable values.

For a uniformly advancing image angle with step `d = 2π/N`, the discrete determinant is `2ab N³ sin(d)(1−cos d)` at **every** key. Since estimated curvature divides this by `|V|³`, a varying predictor automatically yields β = 1/3 and R² = 1. On the flat ellipse, four keys starting on the axes give the same samples under constant-distance timing. Its speed between samples cannot be recovered from them. The flat oval’s first chord lies on `X/(480A) + Y/(480B) = 1`. At `q = π/4` the normal gap is `480(√2−1) / √(1/A²+1/B²)` pixels.

## Bound the gap

For any parameter span Δ with `|P″| ≤ M`, the straight interpolation of its endpoints differs from the curve by at most `MΔ²/8`. Apply the scalar interpolation remainder in the direction of the error at each point. The interpolant lies on the finite segment, so this also bounds distance to that segment.

For the oval use `g = 0`. For the spiral use `g` above. Both satisfy `|p| ≤ A`, `|p′| ≤ A√(1+g²)` and `|p″| ≤ A(1+g²)`. With `R = |h|A`, substituting these in the projection derivatives gives

```text
M = 480 A (1+g²) (1+R) / (1−R)³      px/rad²
n = max(1, ceil(Δ √(M / (8ε))))
```

For drawing, divide the angular interval into n equal pieces with ε = 0.5 px. For measurement, set ε = 0.0025 px and measure the maximum distance m of those samples to the **original finite chord**. Distance to a segment is convex, so along each short linear interpolant it cannot exceed m. The whole path's maximum lies between m and `min(MΔ²/8, m + MΔ²/(8n²))`. These analytic bounds use ordinary floating-point evaluation. The TSVs round to seven decimals.

[frames.tsv](frames.tsv) stores the largest step between updates, lower and upper estimates of the largest gap, definite misses, undecided intervals, conservative edge counts and largest per-edge bound. Grids include both endpoints. A nonzero quarter-frame phase adds one interval. A skip drops the sample nearest 0.5 s, earlier on ties. We kept all 61 initial straddles and [checked them again](border.tsv) with ε = 0.00001 px. All resolved below 0.5 px. In total, 3,710 of 11,016 oval intervals and 3,980 of 7,344 spiral intervals exceeded the target. These are repeated schedules over related motions.

## Spend vertices

The [follow-up](follow-up.md) keeps every update fixed. First use the same bound in image angle with `M = max(a,b)`. Then try a recursive split. For the projected oval only, require a span shorter than π and a positive dot product between the chord and both endpoint tangents. The derivative along the chord is sinusoidal, with successive zeros π apart. It stays positive throughout this span. Every perpendicular foot is therefore on the segment.

For a normal to this chord, the signed coordinate of the ellipse is a sinusoid plus a constant. Equal endpoint values put the extremum at the angular midpoint. Accept the chord if the midpoint gap is within budget, allowing a 10⁻⁹ px guard. Bisect on failure or uncertainty. Without the tangent test, [one wide arc](wide.tsv) gives 139.46 px at the midpoint while the actual maximum exceeds 143.53 px.

This also gives us an independent check of every original oval interval. At center angle m and half width d, project onto the chord normal `(b cos m, a sin m)`. The gap is `ab (1−cos d) / √((b cos m)² + (a sin m)²)` whenever the tangent check passes. It passed for all 11,016 scheduled intervals. The formula confirms every reported oval miss count and all 37 refined oval brackets.

| [Matched cases](ink.tsv) | Board bound | Image bound | Guarded midpoint | Midpoint used fewer / same / more edges than image bound |
| --- | ---: | ---: | ---: | ---: |
| First 288 schedules | 30,877 | 17,063 | 15,412 | 157 / 125 / 6 |
| 96 more at ±75°, 12 and 24 Hz | 14,192 | 3,850 | 4,302 | 0 / 32 / 64 |

These totals combine different views and update rates. To isolate the view, keep panel timing at 24 Hz, start at phase zero and omit the half-second sample. On the flat board the midpoint method used **56** segments to the image bound’s **71**. At +60° it used **56** to **55**. Binary splitting can overdivide an interval that three equal pieces would cover.

No scheduled span needed a tangent fallback. We rechecked the accepted gaps with the board-angle brackets and recovered the vertices through both parameterizations. The largest guarded gap was 0.49972 px. These counts exclude curve evaluations, memory and draw cost.

## Handle a bend or a stop

For [the cubic](bend.tsv) `P(q) = (240q, 120q³)` with `−1 ≤ q ≤ 1`, the curvature clock is `t = 0.5 + 0.5 sign(q) |q|^(4/3)`. Its inverse has infinite slope at the center. The mixed clock averages that t with cumulative arc length divided by total length L. Its derivative with respect to distance is at least `1/(2L)`. With a 24 Hz grid starting at zero and the middle update removed, the largest steps for curvature, mix and constant speed were 74.45, 59.51 and 47.30 px. The full S reaches its worst chord error at `|q| = 1/√3`. A single midpoint test misses both lobes.

A straight leg gives zero curvature mass throughout. Use explicit leg timings. For [the corner](corner.tsv), the eased legs progress as `10u³ − 15u⁴ + 6u⁵` over normalized leg time u. This is a straight rest-to-rest minimum-jerk construction with zero endpoint velocity and acceleration, motivated by [Flash and Hogan](https://newmanlab.mit.edu/wp-content/uploads/2017/09/1985-the-coordination-of-arm-movements-an-experimentally-confirmed-mathematical-model.pdf#page=4). The hold runs from 310 to 350 ms. The skipped sample is nearest 330 ms. If a single interval spans both boundaries, `corner_ink` inserts the exact knot.

## Keep the authored tick

While testing the example, the integrated quarter-turn was 0.2500000000000254 s on one run. A literal crossing comparison delivered that cue on step 7 at 24 Hz. Even the next representable float above 0.25 s delays the event on **3 of 24** tested schedules. Each has a sample exactly at 250 ms.

We authored the cue at tick 12,000 on an illustrative 48,000 tick/s timeline. All tested update phases have exact integer ticks on that grid. For forward playback, collect ordered marker indices in `(previous, current]`. This delivers each due event on the first eligible update, including simultaneous events and both boundaries of a skipped hold. Handle any initial cue at zero separately. Seek, loop and reverse behavior need their own policy.

## Reproduce

Run `python -B -S check.py` here. For one table use `python -B -S measure.py clock` or another TSV stem. [clock.tsv](clock.tsv) records crossing times, the signed shift from panel time, the largest absolute time shift and the projected speed ratio over 4,097 uniform parameter samples, plus projected length. The largest time shift and the ratio of extreme speeds are sampled estimates.

The timing integral uses 4,096 Simpson cells with positive quadratic density controls and local bisection. [check.py](check.py) doubles that resolution, checks sampled positions and cue times to 0.001 px and 0.001 ms, checks analytic controls and reconstructs [the figures and replay](figures.py). The replay rounds drawing coordinates to 0.01 px and plays precomputed poses. Its display cadence depends on the browser. All reported geometry uses unrounded coordinates.
