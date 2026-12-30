# Does a wider transition save samples?

**Follow-up plan, 30 December 2026.** This question arose **after** the [initial measurement](raster.tsv). It is separate from the [first plan](plan.md). The 1 px near stripe had 192 empty samples in 641 positions under a cut, both linear ramps and the 30 px cubic. A cubic half-width of 72 px gave 181. This might be an artifact of limiting the sweep to ±80 px. In the near case that widest ramp can affect positions out to ±96 px.

## Discriminate between two explanations

- If the wider ramp genuinely reduces losses **over a complete crossing**, it should still give fewer empty positions after the whole transition lies in range.
- If it only moves some losses outside the observed region, the totals should agree once both ends sample the ordinary endpoint projections. For a monotonically expanding backward map, two unit-spaced samples read chart positions at least 1 px apart. With a unit stripe they cannot both detect the same center. Under an integer endpoint shift of 24 px per side, that suggests 48 displaced samples times four quarter-step positions, or 192 misses. Check locations as well as totals.

Keep the [same near layer](plan.md) and all seven geometric methods, including both full images and the cut. Extend the sweep to ±160 px in 0.25 px steps. Use eight phases spaced 0.125 px apart. For each, count empty positions and measure total estimated horizontal coverage by counting samples. Repeat with two samples per pixel at offsets ±0.25 px, each with weight 0.5. Compare both estimates with the continuous horizontal covered length. Report the minimum and maximum missed counts over phases, the union and intersection of missed positions, true gaps of zero length, total length over the scan and the worst error of each length estimate. No color thresholds.

As a second control, change the stripe width to 1.49 and 1.5 px in chart space. For a continuous one-to-one map whose backward derivative is bounded by 1.5, a 1.5 px stripe should span at least one output pixel, even at the largest slope. Expect no such guarantee at 1.49. The same argument suggests that two regularly spaced samples suffice for a 1 px stripe in the bounded case. Neither fix can recover an interval with no geometric support.

All predictions concern one horizontal scan, no clipping, a fixed phase per scan and sharp, vertical, half-open stripes. The two-sample comparison is an idealized reference. It does not model a GPU sample pattern or a filter in a particular engine.
