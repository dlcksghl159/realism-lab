# Can the last few pixels be recovered?

In the first pass, adjusting each phase separately left 179 marked samples among 24,883,200 comparisons on the full model. The worst frame had 18, the highest channel difference was 61 and a same-time repeat had zero. The sky, plant and water shaders still perform clock arithmetic on the GPU.

Try a second implementation. Compute all time-dependent phases in double precision after composition. Reduce each result by whole turns or tiles just before supplying the shader. Keep the clock itself, the vehicle and emission histories and the moving paddle unwrapped. An offset passed to a repeating sampler may jump by a whole tile. Never pass a wrapped offset through a non-integer multiply in the shader.

1. Repeat the [first protocol](cycle-plan.md) on the same backend. Keep the additive correction as a control.
2. For a second test use a different resolution (766 × 432), eight offsets in seconds {−1/90, −1/24, 0.008, 1.5, 3.4, 7.011, 11.999, 18.737} and all eight camera paths. Compare each with the same timestamp plus one and plus 256 laps. Keep the primary unwrapped time on the CPU in double precision. Reuse the full model and standard tier.
3. Require no more than 10% of the additive method’s marked pixels at each duration for this backend, with less than 0.005% marked in any one case. Keep the ordinary two-second movement test. Inspect worst differences, including high peaks.
4. Require the selected phase at +ε and −ε around each half-revolution boundary to have a continuous sine and cosine for the trigonometric channels and a continuous point on a unit circle for repeating texture lookups. Include both signs, nested rates, and non-grid timestamps. This is a mathematical continuity check on the representation. It cannot catch a non-tiling image.
