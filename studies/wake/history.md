# Does an inactive slider move the flag?

The [first framing sweep](framing.md) changed the rate of the action under test. It missed a history a person can actually create. Set the fabric to 90 Hz, then change to the camera and set the camera to 12 Hz. Keep the crossing sea at 60° and compression at 62%. At 6⅚ seconds the tip left the top of the 1,030 × 726 view. The hidden fabric control was still driving the flag. Its pin read the nearest position from the 12 Hz travel table. For many physics steps the attachment hardly moved. It jumped across the remaining distance in one step.

## New plan before testing solutions

We want a rate control to change the one comparison it describes. Preserve the visible camera samples, water conditioning, both camera responses, and the selected rate when returning to the pennant. Recover a smooth path for an attachment when the actual motion of its parent is available. Leave the time at which the scene is **drawn** alone. Do not zoom out further to pass.

Compare a small set of possible repairs on the moving shot.

1. Reproduce all five allowed hidden cloth rates against all five camera rates. Measure the original failure at 62%, crossing on, then also sample 23%, 47%, 76% and 89% with both wave settings. Include every displayed camera tick in one loop. Check a perspective frame, world-space motion, and the loop seam. Do not count duplicate endpoint frames.
2. Lock decorative simulation to 30 Hz everywhere except the fabric trial. Still take the nearest travel position when computing a pin. This removes the effect of a hidden slider but leaves a staircase driving the flag. Test whether that matters.
3. Drive the pin from the known continuous path at the actual times of the decorative simulation. Try both 30 and 60 Hz. The visible camera trial still snaps to the selected ticks. At those times the mast stays attached. Compare tip positions at shared times across camera rates. The path of the buoy at those times is independent of rate, even though the point followed by each camera varies. Report the warm-up mismatch across two loops of the simulated flag. A flag that is periodic by array indexing can still have a bad final step.

A parallel review also suggested linear interpolation between camera samples and tried it on the earlier framing poses. Include it at 30 Hz in this comparison. Interpolation is available to a game that knows the endpoints of travel but has no continuous model of the motion.

Prefer a policy that removes the dependence on an inactive setting and on camera sampling at shared times, with no loss of the flag in the test and a small seam. Compare the actual cable extension, the number of extra simulated steps and the discrepancy from a separate 120 Hz trajectory using the continuous drive. The finer run is a sensitivity check. Changing its step changes how wind and the support path are sampled, too. Do not infer fidelity to real cloth. If shortening the step worsens the result, keep it.

After selection, check other water strengths, other view shapes and both camera methods. Include the vertices of the actual mesh at the vulnerable poses. Also try a change of trial with the same visible parameters and a saved link. Keep the previous capture available. Record any differences it makes to image comparisons. If the fixed conditions of a timing run are unchanged, avoid selecting a faster run after seeing the results.

## Results

**Locking the rate fixed the crop. It still let a camera setting move the tip by up to 139 mm.** We selected the continuous drive at 60 Hz. It samples the motion twice as often as the 30 Hz version, cuts the discrepancy with the finer trajectory in all 50 matched settings and keeps the same tip at shared times. It also spends 9.45 px of clearance in the tightest view.

| Pin sampling | Least mesh clearance (px) | Longest strand (mm) | Largest seam (mm) | Shared-time difference (mm) | Pooled tip RMS (mm) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Inherit rate and use nearest travel sample | −7.75 | 1,022.31 | 286.81 | 610.21 | 67.27 |
| 30 Hz, nearest | 33.23 | 848.39 | 0.19 | 138.84 | 39.48 |
| 30 Hz, interpolate travel | 33.65 | 848.39 | 0.00 | 12.27 | 38.98 |
| 30 Hz, continuous travel | 33.65 | 848.39 | 0.00 | 0.00 | 38.92 |
| 60 Hz, continuous travel | 24.20 | 800.25 | 0.00 | 0.00 | 13.66 |

The [450 rows](history.tsv) contain 354,240 projected views and 177,120 world-space tips. The inherited case includes five hidden settings and accounts for 196,800 views. Each other policy accounts for 39,360. For shared times compare against the same policy at 12 Hz every sixth of a second. For the last column, square each row’s RMS discrepancy with the 120 Hz run, weight by its tick count, average and take the square root. A zero in the table is at the displayed precision.

Four views clipped the mesh, including two in which every center point stayed inside. All four used the same combination of sliders. A second calculation changed the result. In a [small input perturbation test](numeric-checks.md#optional-follow-up-on-the-pin), even 1 nm at the parent could change the count. Keep the captured failure and check the drive independently. The worst seam and the largest difference at shared times occurred outside that one combination.

The [runtime](../../web/wake/motion.mjs) samples the path at the pin rate and interpolates the solved nodes for display. It then translates the whole strand so its first point coincides with the mast. Camera display ticks and the two responses under comparison stay in place. For live data check how long the next endpoint takes to arrive. A recorded interpolation using both endpoints can hide the cost of waiting for one.

Run `node studies/wake/history.mjs` to compare a new [replay](history.mjs) with the capture. The [framing sweep](framing.md) checks the selected policy in other views. The [browser regression](../../tests/wake.mjs) visits the cloth control twice, switches trials and compares the actual tip and screen capture at the offending time. The [render log](render.md) keeps earlier images separate. For the effect of the number of constraint solves per tick, use the [pennant study](limit/README.md).
