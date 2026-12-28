# Preserve the presentation holds and check between the keys

[Plan](skin-plan.md) · [Regular rates](skin-ship.json) · [Adaptive thresholds](skin-reduce.json) · [Sampling code](skin-tracks.mjs)

The [free arm](elbow-pick.md) and [second strip on the shoulder](shell-pick.md) are fixed for the remaining checks. The moving tracks use the same branch as the shipped round.

There are **two clocks to compare**. The duel has a 120 Hz simulation. At a resolved contact the renderer replaces both interpolation endpoints with the accepted pose. In the first parry that replacement moves Ember's blade tip up to 241 mm from the previous endpoint. Halfway through that interval, an ordinary path between the two adjacent snapshots differs from the immediate snap by 120 mm. A continuous curve cannot reproduce a jump. Verify the exact action ticks, keep all the contact poses and pauses, and publish the difference. Do not mix that presentation choice into the error of approximating a smooth curve. The portable clip interpolates consecutive snapshots, including the approach into a hit. Use the game to test input and impact latency.

## Choice made on ticks 0 through 600

The control uses regular samples at 30, 60, 120 and 240 Hz. The first 600 ticks give 601 poses at 120 Hz. Heron's blended local tracks miss the tip by 36.17 mm at tick 154.5. Doubling to 240 Hz still gives 11.48 mm. The old free palm once moved 169 mm away from the control at tick 538.5.

Select shared times separately for each skeleton, preserving every event and each adjacent tick. Evaluate 21 probes. Weight sword and foot error by the 1 mm limit and other points by 2 mm. Split the worst remaining interval until its maximum sampled error falls to 55% of the relevant limit. Use 16 source evaluations per tick for the key search. With the denser candidate grid, the fresh quarter, half and three-quarter points between retained keys peak at 0.576 mm on Heron's sword and 0.553 mm on Ember's. A grid half as dense can miss the sharp shoulder motion even when the fitting tolerance is reduced. Retain 463 and 706 poses in the five-second fit.

## Next checks

- Bake once across the whole round. A key budget is an outcome. Do not hard-code the sample count. The last counter, after tick 600, did not inform this choice. Compare the delivered glTF after float conversion, interpolation and skinning. Sample absolute time plus new interior fractions, including every contact and both feet. Inspect the largest miss and whether it occurs on a key. Keep results for imported data distinct from the double-precision prediction.
- Check both characters with both palettes, the crest, wrists, heels, guard and tip. Validate vertex counts, material groups, tangent splits, skin weights and inverse bind order. Report importer defaults and automatic resampling. If they miss the limits, publish a reproducible route through the importer or an explicit limitation.
