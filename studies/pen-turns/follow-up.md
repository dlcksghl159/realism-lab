# A second use for the projected clock

We chose this follow-up after seeing the first [timing](clock.tsv) and [frame](frames.tsv) tables. At +60° in perspective, 24 Hz, phase zero, the conservative split for panel timing needs 144 line segments. The screen clock helps the worst chord but moves the mark by over 60 ms. The additional spiral also shifts timing away from the mark. Keep the stylus on the original schedule.

## Change only the vertices

A perspective image of the oval can be written as an ellipse in its own angular parameter φ. Its normalized angle equals the screen clock for this family. Compare three ways to spend vertices inside each **existing** interval.

1. Keep the original panel-angle second-derivative bound.
2. Use the projected angle instead. In this parameter the larger image semiaxis bounds the second derivative.
3. Split at the midpoint of projected angle. For an ellipse arc shorter than π, a suitable endpoint tangent check can put every orthogonal projection inside the finite chord. In that case test the perpendicular gap at the angular midpoint. Split on failure or uncertainty. Check what goes wrong without the tangent condition on wide arcs.

Keep all oval rows from the first comparison, including both camera directions. Also try ±75° perspective at 12 and 24 Hz with the same phase offsets and skipped tick. Keep all three clocks. Record segment counts, end positions, split depth, tangent fallbacks and worst accepted gaps. Count positions separately from arithmetic cost. Require the same tip endpoints and the same 0.5 px centerline budget. Use an independent sample bracket on emitted edges, with an upper slack of 0.0025 px. Compare counts on matched inputs, leaving in increases or ties. Do not apply the conic midpoint test to the spiral.

## Negative controls and precision

- Stress the finite-segment assumption on the flat ellipse. Use angular centers 12°, 15°, 20° and 25°, with half widths 15°, 45° and 80°. Compare the midpoint estimate to the full chord bracket. Also test a single chord over the full cubic inflection.
- The original coarse classifications leave some intervals on both sides of 0.5 px. Keep that table. Revisit only those intervals at 0.00001 px bracket width and report any that remain unresolved.

## Event check added while writing the example

After measuring the above, a raw comparison against the integrated quarter-turn time fired a frame late in the 24 Hz example. Use a portable sensitivity check. Try a marker one floating-point step above 0.25 s. Cross it on the three original update rates and four phases, with and without the update nearest 0.25 s. Compare with an authored integer marker at 12,000 ticks on a 48,000 tick/s timeline. Include adjacent, simultaneous and skipped events. Count deliveries on the first update due. This isolates time comparison at an update boundary. It adds no conditions to the fitted curves or ink counts.
