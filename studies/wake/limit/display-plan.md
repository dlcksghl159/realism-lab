# Follow-up on what the renderer preserves

**30 December 2026.** After the [panel](plan.md) and [display search](follow-up.md) we know the [renderer](../../../web/wake/motion.mjs) translates every interpolated link by the mast correction. It preserves every pairwise tip distance used in the readout. We also know the independently integrated trajectory changes when the inputs change. We have yet to measure a different quantity. Does that common translation help or hurt the **world position** of a tip between ticks?

## Comparison before looking at the results

Use the same six detailed settings. Choose the direct mast and continuously varying wind (CV) as one hypothetical target. It defines a trajectory between ticks and uses the same mast that the renderer tries to meet. A, B and R were simulated with the chord and a held acceleration. A discrepancy to CV can include all of those input, simulation and display differences. Also sample the CV solution itself at the tick times and reconstruct it. This fourth row isolates the display choice with zero sampled discrepancy.

At each observation, compare three ways of drawing each set of recorded tick poses. Keep the loop wrap in all cases. Preserve the simulation. Use the same policy on every compared strand.

- **Free.** Draw the interpolated world positions as they are. The root can come off the mast. This is a diagnostic only.
- **Full.** Add the live mast minus its chord to every node, as Wake does. This preserves the interpolated lengths and puts the root on the mast.
- **Taper.** Add the same correction multiplied by 1 − j/6 at node j. Root and tip now coincide with the full and free cases respectively. Lengths can change.

Compare 3D RMS and largest sampled tip distance to CV, pin distance and RMS change in individual edge lengths relative to CV at the same times. Measure the cross term between the free tip offset and the applied translation. Verify the exact squared-distance change. A rigidly translated strand should benefit from the full correction. A stationary tip should keep its position under the taper. Include constant pin motion with zero correction. Check full positions against the deck at quarter ticks.

Integrate CV at 5,760 and 11,520 steps per second. Observe at 2,880 samples per second on the second loop. Require the same 0.05 mm RMS and 0.5 mm peak agreement at the tip. Also halve the observation rate with the finer integration fixed and flag larger differences in the reported RMS or peak. Distinguish sensitivity to the observation grid from sensitivity to the solver. Treat peaks as sampled values. No extrapolation, additional parameter search, render changes, inference about tolerance or claim that one drawing is the right intention.
