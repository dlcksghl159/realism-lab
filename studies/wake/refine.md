# Can we spend less on the same strip?

In the [first comparison](chords.md), reducing the spacing to half a drawing pixel near the marker passed every sampled position. There was a cost. Our additional views used 2,802,060 vertices there and 1,778,400 with a plain line. Refining only the three points under test was far cheaper but missed 114 of the other probes by more than 1 mm.

## Before comparing refinements

We want to spend extra vertices only where they buy a visible change of shape. Keep the original coarse two-pixel cells and the same 0.4 m radius around the buoy. The surface query already returns a slope, label, error bound and iteration count. Test two new decisions.

- **Endpoint estimate.** Compare the slopes at both ends to the chord slope. Multiply the larger absolute disagreement by a quarter of the interval width, in metres. If this exceeds 0.45 mm, split at the middle. Stop after two splits in depth. For a quadratic this estimate is exact. Test its failure on a wave that can turn between the samples.
- **Curvature bound.** Try the [linear interpolation bound](https://www.math.umd.edu/~petersd/460/spline.pdf#page=1) for every chord. Bound the magnitude of the second derivative along the world interval, then include the endpoint error from the inverse. Subdivide until the sum fits 1 mm, with at most eight levels. Flag any cell the method cannot settle within that limit. Derive the bound from the actual parametric waves in this fixture and show its assumptions.

Keep the uniform line and the half-pixel interval as controls. Include a sine wave with equal endpoint heights and derivatives for a deliberately adverse check. Compare method costs by the full length of the submitted line, actual calls to the inverse and evaluations of its forward function. Collect a separate local timing series for the complete line construction, with pose and camera held fixed across methods. A bound can pay for extra arithmetic even when it submits fewer points. Keep the mathematical guarantee in exact arithmetic separate from sampled results.

## New poses

Use two camera settings, A at 12 Hz and B at 30 Hz. Run an entire eight seconds of both. Sample settings absent from one or both of the earlier sweeps, including a nearly uncompressed wave and the maximum setting, a single wave and a crossing one. Use 5%, 57%, 81%, 87% and 90%. Test four buffer sizes at 304 × 277, 413 × 359, 858 × 733 and 1,271 × 597. At each frame evaluate 25 positions inside ±0.36 m at a moving subcell phase. Include the center separately. Keep samples independent of where the renderer put its vertices. Use the tighter inverse at each location. Count absolute misses over 1 mm, the single worst displacement, and actual and estimated work for each policy.

The default can be the cheap estimate if it keeps every **tested** point within 1 mm, actually takes less time than local half-pixel spacing and does not add more than 15% to the coarse vertex count. Otherwise keep local half-pixel spacing if it passes. Prefer a conservative bound for optional verification. Indicate if it is impractical at playback speed. If an untested size shows a failure later, keep that separate.
