# A motion-dependent history weight

**Status.** This follow-up was proposed after inspecting the static and combined-motion results. The other two paths are being rendered. We have not run or seen reconstruction comparisons for those paths. They share the same scene and trajectories, so they are internal checks. Our first [protocol](design.md) and methods remain unchanged.

## Reasons to try it

In the stopped case the fixed 7/8 history averaged consecutive subpixel phases effectively. Applying a strict depth test rejected 20.97% of previous samples where the guard only partly covered the pixel. In the simultaneous-motion case the two validation rules lowered temporal error but gave higher single-frame error than the current sample at rotor transitions. A long history can blur moving detail. Repeatedly throwing the history away can make stationary edges sparkle.

## Rule

Use the full rigid displacement field, the same bilinear lookup and the same two validation rules. For each pixel compute speed in output pixels per frame. Expand speeds by a 3 × 3 maximum. Combine the current speed and the speed at the nearest previous reprojected location by taking their maximum s. Use zero previous speed on the first frame. Keep the same nine-frame warm-up. No part ID enters the weight except through its rigid motion.

- **Control** is the original full-motion result with 0.5% depth rejection and the RGB neighborhood clamp.
- **Weight only** substitutes w = 0.875 / (1 + s/k) for the constant weight.
- **Joint** uses the same w and blends the raw old color toward its validated counterpart by min(1, 2s/k). The validated counterpart is the clamped old color if the depth test passes, otherwise today's sample. Outside the frame discard history unconditionally. Keep one recursive color buffer per method. No future frames.
- Use k = 1 pixel/frame for the two comparisons above. Also report k = 0.5 and 2 for joint as sensitivity tests. These are hand-selected scales. They are not intended to transfer to different display densities, frame rates or filters.

## Decision before comparing

Keep the same regions, phases, pooling and two errors as in the first study. Promote joint to a candidate for similar conditions **only** if, at k = 1, it lowers both full-frame errors against the control in **each** of the two previously unscored paths, rotor only and camera only. Report the original static and simultaneous cases as exploratory. Also compare the weight-only rule, the current sample alone, all phase starts and the transition and guard regions. Report failures, including any loss of motion stability. Do not select a different scale after observing results. No engine-cost or perceptual claim follows from this study.
