# Follow-up after the first 50 settings

**30 December 2026.** The [main panel](plan.md) found one tick where A was closer to the displayed target. It also found three ticks where the A/B choice changed on switching to the separate spring calculation and five on switching to 144 × 4. At 90% steepness with crossing waves at 90 Hz, moving from 144 to 288 substeps at four passes increased RMS distance to the spring trajectory from about 7.66 to 8.11 mm. We know these results before the next checks.

## What happens between ticks?

Run a separate, bounded pass through the full discrete set for **the existing 36 × 2 reference only**. Cross the 91 integer steepnesses from 0 to 90 with both crossing settings and the five simulation rates, once per setting. Use the [deck](../../../web/wake/deck.mjs) directly. Keep unrelated controls at defaults. No browser, camera movement, GPU, timing claims or inference about viewers. Compare unrounded 3D distances before text formatting.

- At every tick read the two tip offsets from the reference. Under the screen interpolation the difference of squared distances is a quadratic in the fraction through the tick. Find all zero crossings, include the final interval back to zero and count portions where A is closer. Count each winning portion within one interval, even if A remains ahead across a tick boundary. Sum its duration. Flag a portion that has no winning tick at either end. This last test can fail even when the sampled RMS and peak calculations are correct.
- Check every interval midpoint against the live calculation. Check ties at the computed roots and take a sample within each winning portion from the live deck. Keep the same 0.00001 mm tolerance for tick ties. For the time integral use the sign of the quadratic. Report the smallest gap at a winning portion's midpoint to guard against numerical ambiguity.
- Keep one summary per crossing setting and rate, with a record of every A-winning portion. Compare both the tick RMS and its counterpart integrated over the displayed line segments. Verify any illustrated pose again after rounding its time to a microsecond. The full grid is a deterministic enumeration of these controls. It does not test all possible initial states. Keep the stronger numerical comparisons limited to their original panel.

## Is the small reversal reproducible?

Rerun all original settings with tick-order changes at either alternative target. Check the independent calculation at 11,520 and 23,040 steps per second. Report whether the reversals survive. Include the 90% crossing 90 Hz case and the default. On those two extend the fixed four-pass ladder to 1,152 and 2,304 substeps. Keep the same sampled pin and wind. Do not average away the local rise in error.

For the one-mass control, derive the two-by-two discrete update and check it against the runtime. Record its per-second decay rate and the physical model's rate. One collinear constraint cannot explain an entire 3D chain. It can isolate numerical damping when the individual correction is exact.
