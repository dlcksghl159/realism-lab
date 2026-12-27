# What survives a delayed input?

The [first jump test](handling-plan.md) aligns presses to physics ticks, uses 2 ms pulses and supplies the event history before any affected step commits. Polling at 120 Hz can look perfect under that alignment. Run a new timing grid before generalising.

## Fixed task

Keep physics at 120 Hz. The ledge supports through tick 120. Landing begins support at tick 120. Keep 12 ticks of pre-landing buffer and 10 ticks of post-ledge grace, inclusive. Test one deliberate press per episode. Simulate 37 due ticks from 102 through 138. For each due tick N, place the press at `(N − (j + 0.5) / 8) × 1000 / 120` ms for j from zero to seven. Release after 2, 12, 40, 90 or 180 ms. These synthetic durations span very short taps to longer holds. They do not model a population.

Sample from 0 through two seconds at 24, 30, 60, 90, 120 and 144 Hz. Use both the ordinary grid and the [same 90 ms gap](handling.mjs) with updates at the two endpoints. Independently delay both edges by 0, 5, 20 or 60 ms. No event becomes available to any method before its delay has elapsed. At a frame boundary process newly delivered input before advancing simulation to the frame time.

## Paired methods

1. **State** reads only the current delayed button state at the frame boundary. Stamp a newly observed press with that frame time.
2. **Receipt** gets every delivered edge but labels it with that frame time.
3. **Timestamp** gets every delivered edge and queues it at the original fractional time. Count edges clamped to an uncommitted tick. Never undo a past step.

All three use the same queue and jump rules. Compute an independent target for each episode. A ledge press fires at N through 130 inclusive and expires otherwise. A landing press is valid from N = 108 inclusive and fires at the later of N and 120. Report lost, extra, wrong-tick and correctly timed impulses separately. A correct rejection is separate from a correct impulse. Break down decisions by duration, delay, rate and gap. Include the first counterexample with nonzero delay. Verify that the timestamp path at zero delay exactly matches the target. Abort on duplicate impulses, backlog left at two seconds or an inconsistent pair count.

Keep the recommendation to use timestamped edges for this simulated task only if they have no more incorrect accept/reject decisions and no fewer correct impulses than receipt at each delay in aggregate. Report any subgroup regression even on a pass. The test cannot measure device latency or recover physical input missed by a device. In particular it does not justify adding an input delay or rewinding gameplay.
