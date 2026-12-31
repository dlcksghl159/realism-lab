# What if we let the spool lag?

Our [first guess](../plan.md) was to let the whole piece ease after the pointer. [Three local searches](../prior.md) converged on shadows. A [game development account](https://flipflogames.itch.io/t-bar-madness/devlog/1736281/t-bar-game-mechanic-breakdown) instead gave us a point on the object worth preserving. The [desk](../../../web/spool/desk/) already has the direct grip and center comparison. **Can a mathematically exact easing rule change a drop even without a missed input?** Try the fast reversal we saved.

This is a follow-up plan written after the [landing replays](../settle/), before calculating these lagged drops. We know the trajectories, the answers with direct control and the workings of both cameras. We expect an effect on at least one edge. There is no blind prediction.

## Hold one input fixed

Use the [six existing paths](../settle/before.md#replays). Start after pickup. Choose the near grip (0,26,6) mm with yaw zero, project its seated position above (q,0) mm to get the pointer and keep both views at 960 × 600. The camera is static. Only x changes along each segment, so the projected trajectory is piecewise linear too. Start the filter exactly at the first point. Keep the visible lift at 12 mm until the terminal sample, call the existing desk solver for the marked grip and lower the same proposal to test fit. Keep the table stops, original 6 mm inclusive target radius and cancellation. A miss restores the original seat.

Use a first order follower `dx/dt = k(g − x)` for a target g and `k = ln(2) / halfLife`. The primary half-life is 40 ms. Also report 5, 10, 20 and 80 ms. These are design examples. We chose 40 ms so at 60 Hz the distance to a stationary target would halve in 2.4 intervals. We make no perceptual claim about that time.

[Rory Driscoll](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/) shows how to damp toward a fixed target with elapsed time. [Spring-It-On](https://theorangeduck.com/page/spring-roll-call) and [Ryan Juckett](https://www.ryanjuckett.com/damped-springs/) address second-order systems. The [existing spring](../../../skills/realism-lab/scripts/response.mjs) holds a goal between changes. Here the hand keeps moving. Solve the first order equation on a linear segment. This model can use recorded endpoints after each arrives. It cannot know an upcoming reversal or remove acquisition latency.

## Three deliveries and a control

- **Direct.** Feed the actual pointer to both the drawn piece and the placement check. This is the reference.
- **Follow.** Ease the desired grip in the picture and use it to test the lowered placement too.
- **Catch up.** Draw the same eased piece through the final sample with the hand still holding it, then commit the direct placement. Record the extra horizontal travel needed before lowering.
- **Thread.** Keep both grip and placement direct. Apply the delayed signal only to a free decoration. Use a virtual point relative to the exact grip with an offset of one quarter of the lag vector, capped at 5 display pixels. It has no authority over a hit. This checks isolation of motion, not the artwork or a player's preference.

For each pair of delivered paths record the final placement, change in commit decision from direct, and grip error on the last held sample before lowering. Record the distance to the direct seated proposal even on a miss. For each hold also give the maximum grip error on samples and any limit. Check the pause and retreat match through the branch. No version may turn a cancellation into a release. Verify a fresh grab at the final material point. A working pickup must keep the same outcomes, the final seated point and clearance of the marked grip under the cursor through each held sample. Use 0.000001 mm and pixel tolerances for these numerical invariants. A game that intends indirect control would need a different contract.

## What could reverse a recommendation?

Use the full list of source knots plus regular samples at 30, 60, 120 and 240 Hz. Landing events always arrive at their own timestamps. Compare the exact solution for a linear goal against the same exponential fed (a) the previous sample for a whole interval and (b) the new one for the whole interval. Check all solutions against a direct integral or an independent dense method. Require the exact result to agree at each knot across the four subdivisions within the same tolerance. The held-sample alternatives intentionally solve different problems. Do not label their behavior a numerical fault.

For a lost-input control, keep only regular samples and the terminal positions. A skipped knot changes the path itself. In particular try the fast reversal at 30 Hz and report what the most accurate solver can no longer know. Finally test a deliberate pause at the center that leaves room to catch up. Compare decisions and retained error separately.

If every eased version agrees with direct on every outcome at the primary setting, report that result. If only the faster versions do, show their remaining spatial errors. If a faster response cannot protect an exact edge, look at the sign of the error on either side of a single change in direction. A result on one set of scripted inputs cannot establish the best smoothing or the best-looking take.
