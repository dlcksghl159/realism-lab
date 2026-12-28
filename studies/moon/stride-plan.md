# Can we remove the last-tick jump?

In the [first test](tripod-plan.md) the continuously refreshed prediction had the fewest reach clamps, but peak swing speed climbed from 133.46 cm/s at 60 Hz to 537.29 cm/s at 240 Hz. The worst case involved an instant reversal. A step of similar size in a shorter tick is a clue to a discontinuity. Stopping the player from reversing could change the controls. First keep every player path identical.

## Isolate history and timing

Keep the eight courses, three intensities, four rates, two starting triplets and four command offsets. Use refreshed mid-stance arc prediction. Compare 100 ms and 1/15 s per swing, still alternating without a dwell. Compare the four observation windows below on both schedules. Record the actual number of ticks. Over 6 s score complete stances from 0.6 s through 6 s inclusive to keep the same time interval at both cadences.

- Latest tick only, as in Track.
- Motion over the last 1/30 s.
- Motion over the last 1/15 s.
- Motion over the last 1/10 s.

At each tick use the current marker and its position at the start of the observation interval. Extrapolate the turn using that elapsed time to reach the same future instant. No future commands. Keep the single-tick solution during startup if there is insufficient history. Keep the 2.8 mm lift and link lengths. Do not add smoothing after IK.

## Inspect both kinds of failure

Keep planted reach clips, drift, gap, peak knee and swing speeds from the first analysis. Count how many of the 768 paths in each condition avoid a clamp throughout stance. Keep per-rate extremes. Check the peak horizontal turn of the hip-to-ankle direction in a single tick in body space, including swings. Check the ground triangle using the three solved ankles of the supporting triplet. If the projected body origin falls outside, count the tick. This geometric support test assumes a centred body on a flat surface and ignores acceleration, contact forces and the height of unreachable feet.

We expect a time window to help peak velocity but hurt anticipation near a reversal. For each cadence prefer the shortest window that keeps the worst of all row peaks for both swing and knee below 150 cm/s and does not increase the worst turn beyond 60° per tick. Among those choose the cadence with more completely unclipped runs. Also report the slower cadence and the number of complete cycles per second. These are inspection limits for this mechanical rig, chosen after the first experiment. If no setting qualifies, record that and scope the problem before making a gameplay choice.
