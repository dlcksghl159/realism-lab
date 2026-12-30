# What can the cross at the end of the pennant tell us?

**30 December 2026, before this replay.** An internal review already found a difficult case. With steepness 90%, crossing waves at 60° and 60 simulation ticks per second, changing the reference from 36 × 2 to 144 × 4 reportedly moved its tip by **16.05 mm RMS**. The displayed distance for B was about **12.55 mm**. We know those two pilot values, the default comparison in [the Wake checks](../../../tests/wake.mjs) and the earlier [strand](../../strand/), [framing](../framing.md) and [pin history](../history.md) work. We have read the code. This plan specifies our measurements before running them. It is an internal plan without external registration.

## Separate four questions

1. Does the [readout](../../../web/wake/deck.mjs) faithfully report distance to the named [36 × 2 path](../../../web/wake/motion.mjs)?
2. Does refining that path materially change the distances? Does it reverse which alternative lies closer, for a whole loop or for an individual pose?
3. Does it change whether a method meets a practical limit? Try a **14.4 mm RMS** allowance, 2% of the resting length. This is an illustrative target chosen knowing the pilot. Also report the distances themselves, changes of at least 1 mm and whether the reference moved farther than the original score for B. There is no human calibration.
4. What is held fixed? Subdividing the same tick keeps the wind acceleration constant and moves the pin on a chord. Changing the tick rate also changes those inputs. Check those two inputs separately. Keep greater physical accuracy and better art outside our claims.

## Panel and direct comparison

Cross steepnesses 0, 45, 65, 89 and 90% with no crossing waves or 60°, and all five tick rates 15, 24, 30, 60 and 90 Hz. These 50 cases cover the center, default, boundaries and a neighbor of the sharp pilot. They are a purposive subset. Do not infer frequency across the UI or in other projects. Hold the buoy at the pennant trial's horizontal location. Leave the six 0.12 m links, 0.012 kg free masses, 0.0004 m/N compliance per link, damping rate 15/s, initial straight pose, prescribed mast, acceleration and loop duration unchanged.

- Run one eight-second warm-up and record the next eight seconds at the start of every tick, excluding the repeated endpoint. Read the actual deck. Replay the published [strand solver](../../../skills/realism-lab/scripts/strand.mjs) separately. Check root, full chain and scores against the deck. Stop on a disagreement over 0.00001 mm. Keep common display times within a case.
- Compare 1 × 6 (A), 2 × 3, 3 × 2 and 6 × 1 (B), with substeps first and passes per substep second. These each visit the lengths six times per tick. No timing or cost equivalence is assumed. Try 36 × 2 (R), 36 × 4, 72 × 2, 144 × 2 and 144 × 4 (F). Separate a change in passes at a fixed time step from a change in time step at fixed passes.
- Use 3D RMS tip distance as the primary ordering. Keep peak tick distance, XY-only RMS, largest tick-sampled relative length change and the time integral of the squared tip error of the linearly interpolated display separate. The same translation to restore the mast is applied to every displayed chain. Check which alternative wins at each tick. Compare R, F and an independent spring calculation. Treat differences of at most 0.00001 mm as ties. Keep ties and unfavorable results.
- Compute the smallest arbitrary change to the reference trace in the same RMS metric that could make A and B equally close. Resolve the measured shift into a component that changes that decision and a perpendicular part. Report cases that cross the decision and cases that only lose the guarantee. A measured difference between two resolutions is no bound on the unobserved error.

## Independent calculation

For these positive linear compliances, model each edge with energy (length − rest)² / (2 × compliance). Integrate the resulting forces on the six masses with linear drag and the same external acceleration. Use classical fourth-order Runge–Kutta with 2,880 and 5,760 steps per second. Every tick boundary lands on a step. Keep the tick's force through the last stage of its last step. Interpolate the mast at the actual stage times. Check the two trajectories at the same tick samples.

If RMS disagreement exceeds **0.05 mm**, peak disagreement exceeds **0.5 mm** or a case is in the closer inspection below, repeat at 11,520 steps per second. For a numerical comparison require the last pair to meet both limits. Report any unresolved cases without attributing a best physical result. Also flag nonfinite states and any evaluated spring length below 0.00001 m. A zero-length compressed edge would require a direction convention. Do not extrapolate past a turn in the refinement sequence or mistake agreement for an error bound.

Use one moving mass on one spring with a fixed pin as a separate control. Compare its damped oscillation about equilibrium against the analytic solution, including the initial transient. With one collinear edge multiple passes in one step should add no accuracy once its scalar correction is solved. Check that the selected spring calculation also keeps a loaded equilibrium.

## Inspect the default and the pilot more closely

Keep six settings, written as (steepness %, crossing angle, Hz). Include (65, 0, 30), (90, 60, 60), (90, 60, 15), (90, 60, 90), (90, 0, 60) and (0, 0, 60).

- Extend the step ladder to 288 × 4 and 576 × 4 on the same tick inputs. At the lower resolutions, compare a third simulated loop with the second and check tip continuity across the wrap. An array that wraps exactly can conceal a remaining transient.
- At fixed tick samples independently switch the chord to the known mast trajectory and the held wind to the analytic sinusoidal acceleration. Run all four combinations with the independent force integration. Require the same last-pair checks. Compare the same A and B records to these different targets. They answer different questions. Do not revise an existing run to match a new target.
- For the pilot sea at 15, 60 and 90 Hz, use the common ticks of all three clocks, 15 Hz, and examine changes in the target without changing observation times. On a common interval check the effect of using a pin chord against the directly sampled mast.

Use deterministic CPU replays in one process at a time. Save small tables, a direct record for a separate Python calculation and original diagrams. No GPU, benchmark, browser, filmed fabric, collisions, wind feedback, bending, extra mass at the fork, viewer test, or inference about another strand or a real sail.
