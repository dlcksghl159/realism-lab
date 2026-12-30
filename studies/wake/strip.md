# A tenth of a pixel at the waterline

[Open the section](https://dlcksghl159.github.io/realism-lab/wake/#en&view=2d&s=90&cross=60&t=3.335125&ink=1) · [Compare the 3D mesh](contact/) · [Use the wave sampler](../../skills/realism-lab/scripts/swell.mjs)

At 302 pixels wide the compact drawing passed. **At 303 it failed.** Our first attempt at adapting to screen size took away one subdivision. A two-pixel interval crossed the threshold before the wave was ready.

![At 302 pixels both methods register about 0.45 mm. The old limit drops a level at 303 pixels, making the worst interior error jump above a millimetre. The new rule stays under half a millimetre at the plotted widths.](step.svg)

This is a test of contact in the drawn geometry. A millimetre is an engineering target we chose. The 1.04 mm miss at that boundary is about a tenth of a pixel. It could be invisible. It matters if a tool tells you that a painted guide and a computed anchor coincide, or if you use that same line at a higher scale.

## Three ways to miss

- **Query the right surface.** A horizontal offset moves the label of a displaced wave away from its original coordinate. Start at a known label. Map forward, query the surface at that world position and compare. In [13,176 round trips](forward.tsv) the tighter inverse recovered height within 4 × 10⁻¹¹ mm in our arithmetic. That does not settle where a rendered line lands.
- **Look between vertices.** On a strip drawn every two pixels, the line between samples missed by [9.16 mm](chords.tsv) at a probe on a 320 × 285 drawing. Inserting the three named contacts made all of those pass. The [next set](chords.md) still had 114 misses above 1 mm at other positions. Check the region where the contact moves.
- **Move the limit.** Comparing slopes at both ends to the chord made the local refinement much cheaper. Limiting recursion to two levels passed the [first refinement](refine.md). Smaller views and times between the original ticks exposed the cost of that limit. A rule based on screen density helped. We tested it at the exact widths where its behavior changed.

## Choose the stopping condition

Start with the original grid. Refine only cells that touch a strip within 0.4 m of the support. Solve each vertex with tolerance 0.04 mm. For a span of length `h` metres, compare both endpoint slopes along the chord with `m = (b.y − a.y) / h`. Multiply the larger absolute difference by `h / 4`. Split in half if the result exceeds 0.45 mm.

For a quadratic the endpoint slopes differ from the chord slope by half the second derivative times the length. The largest error occurs in the middle. For other functions the estimate can fail badly. A 2 cm wave with 2 cm amplitude, no horizontal displacement and a crest at each endpoint gives **zero estimated error and a 40 mm miss** at the midpoint. This is an extra stress wave outside Wake's controls.

| On the original 13,440 camera frames | Vertices | Absolute misses above 1 mm | Largest sampled error, mm |
| --- | ---: | ---: | ---: |
| Two-pixel grid | 4,804,800 | 451 | 10.074 |
| Half-pixel spacing near contact | 7,780,260 | 0 | 0.703 |
| Slope estimate, two levels | 4,810,713 | 0 | 0.703 |
| Curvature bound, up to eight | 4,827,240 | 0 | 0.745 |
| Slope estimate, up to eight | 4,810,790 | 0 | 0.443 |

Each method used the same 349,440 probes. The first four are in [the original records](refine.tsv). We replayed [the last one](display.tsv) after the small-screen tests. It uses just 77 extra vertices over the two-level estimate in these views. The bound aims to stay under 1 mm. It can accept a larger error than a method chasing 0.45 mm.

In a separate run of 12 shuffled rounds of 320 line constructions, the [current slope rule](display-cost.tsv) took a median 112.60 ms per round, the bound 128.52 ms and local quarter steps 184.64 ms. The original grid took 110.74 ms. [Earlier timings](line-cost.tsv) had the two-level estimate slightly ahead of the plain grid. These Node 22.17.0 observations overlap, include line construction and a checksum, and exclude scene setup, rasterization and browser load.

### The limit and its replacement

In the [compact comparison](small.md) the old two-level limit lost 818 midpoints in the first set and 1,554 in the next. Every miss occurred on a cell at the limit. Allowing another level for each halving of pixels per metre under 99 [cleared those samples](small.tsv). At 320 × 300 the worst error still approached the limit. That gave a reason to **try both sides of the cutoff**.

The [next sweep](threshold.tsv) tested 23 particular widths and 1,024 further combinations at other times and sizes. We split each final cell into four equal intervals for inspection. We also kept 43 fixed positions relative to the center in every configuration. Those positions give an equal comparison because each method can generate different cells.

| Stopping policy | Extra vertices over coarse | Internal tests over 1 mm | Common tests over 1 mm | Worst common error, mm |
| --- | ---: | ---: | ---: | ---: |
| Cap based on pixel density | 5.33% | 122 / 1,939,323 | 4 / 898,528 | 1.038 |
| Allow eight splits with the estimate | 5.57% | 0 / 1,954,013 | 0 / 898,528 | 0.454 |
| Allow eight splits with the bound | 14.09% | 0 / 2,474,010 | 0 / 898,528 | 0.817 |

Only the targeted sizes exposed the failures here. The 1,024 unspecialized poses cleared all three. The totals pool widths. At 74 pixels the estimate added over 30% to the vertex count. The [shipped method](../../web/wake/strip.mjs) stops at the first acceptable estimate or at depth eight. It used at most five levels in the sweep. Replaying it on the [two compact sets](tiny.tsv) left all 1,297,768 tested midpoints within 0.456 mm. It remains a display estimate.

### Which checks travel to a different scene?

If a different wave can hide between samples, ask for an upper bound. If no such bound is available, use independent intermediate samples, include counterexamples, inspect in motion and name the scale tested. Reserve a different camera trajectory too. A line that agrees with one buoy center can still fail for a second object tracking another part of the wave.

## Where the upper bound comes from

`chordBound(sea, time, h, a, b)` is for two converged answers from the **same** wave field and time. Measure `h` between the requested horizontal points in the local XZ plane. All distances below are in metres. This argument uses exact arithmetic, smooth waves and the sum of absolute steepnesses `S < 1`. It excludes folds, discontinuities, grid rasterization and floating-point roundoff.

Let `P(u)` map a two-dimensional label to its displaced horizontal location, `Y(u)` its height and `J` the derivative of `P`. Each wave has unit direction `d`, steepness `s`, amplitude `A`, angular wave number `k` and phase `θ`. It contributes `−(s/k) sin(θ) d` to the otherwise unchanged position, and `A cos(θ)` to height. Consequently `J = I − Σ s cos(θ) d dᵀ`. The smallest eigenvalue is at least `1 − S`, so the inverse can enlarge a displacement by at most `L = 1 / (1 − S)`.

1. **Stay near a known phase.** Start with `M = L`. Every point on the world interval is within `h/2` of an endpoint. Its label is within `M h/2 + L r` of one of the two computed labels, where `r` is the larger horizontal residual. Multiply by each `k` to get a phase radius.
2. **Bound the derivative locally.** Sine and cosine each change by at most this phase radius. Add it to the larger endpoint magnitude, capping at one. Do the same for the **signed** cosine in the contraction term, using `sign(s) cos(θ)`. Use the resulting upper coefficient on each `d dᵀ` to get a lower matrix bound for `J`. Improve `M` with the reciprocal of its smallest eigenvalue. The script takes three passes. The previous bound remains valid if a pass fails to improve it.
3. **Follow the inverse along the line.** For unit world direction `w`, differentiate to get `J u′ = w` and `J u″ = −P″[u′, u′]`. Let `G = Σ A k |sin θ|`, `H = Σ A k² |cos θ|` and `F = Σ |s| k |sin θ|` with the interval bounds above. These bound the height gradient, height second derivative and horizontal second derivative in label coordinates. The world height curvature is bounded by `H M² + G F M³` by the chain rule.
4. **Pay for the endpoints too.** The [linear interpolation estimate](https://www.math.umd.edu/~petersd/460/spline.pdf#page=1) gives `(H M² + G F M³) h² / 8`. Add the larger of the two vertical query error bounds because those errors enter through a convex combination. If the result is above the limit, split or report an unresolved interval.

The [oblique test](../../tests/swell.mjs) picks an interior label or endpoint and **maps it forward** first. Two world endpoints are then placed so the known point lies between them. In 8,192 seeded cases with positive and negative steepnesses, the largest ratio of actual error to bound was 0.965 rounded up. Omitting endpoint allowances would have missed 715 cases by more than the numerical guard. The slope estimate plus those allowances underestimated 128. These are chosen test distributions with deliberately varied solver tolerances, separate from the 40 mm analytic example.

## Replay

Run from the root with Node 22. `--display` uses the current drawing policy. Omitting it on the refinement and compact programs replays the original comparison. The timing command prints fresh rows. `--write` on the measurement scripts replaces study tables.

```sh
node tests/swell.mjs
node studies/wake/chords.mjs
node studies/wake/refine.mjs --display
node studies/wake/small.mjs --display
node studies/wake/threshold.mjs
node studies/wake/line-cost.mjs --display
```

The [numerical audit](numeric-checks.md) includes an independent inverse and a check of recorded worst cases for the initial comparison. [Check the later tables](compact.py) separately.
