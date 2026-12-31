# Can two stops explain why the train went too far?

Should we change how the scenery moves, or look for a late command? Fit a line through two stops, then challenge the explanation with a third stop and one extra timestamp.

Plan written before running the test. We know the [earlier distance results](../stars/) and the [route geometry](../trip/before.md). Use scripted commands at a constant speed of 4 m/s. No player records or rendered scenes.

## Fit the stops

Let D be the target in metres and S the recorded stop. Try `S = bD + va`, with distance scale b, speed v and fixed time offset a. [Bury and colleagues](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0241087) fitted travel against target distance. They discuss several possible sources of the offset, including the onset of felt motion, reaction, rendering and input detection.

- **Ride targets.** Fit 12 and 28 m. Divide the difference in stops by 16 for b. Subtract 12b from the first stop and divide by v for a. Reserve 20 m. Its residual is the stop minus the mean of the outer two stops.
- **Separate pair.** Fit 16 and 40 m the same way, using their 24 m separation. The intended endpoints repeat both the 6 m deck pattern and 8 m post spacing. The ride targets repeat the post phase alone. Keep the same start. Viewing time and the number of posts passed still differ.

## Give one arrival two histories

The ideal trip takes `t = D/v` seconds. Timestamp a command at E and handle it at H. Allow drawing to continue during delivery. A frame period P is 1/60 s. Run every script twice, adding either zero or 3P to the final column.

| Command | E | H before the extra wait |
| --- | --- | --- |
| On time | t | E |
| Early by 1% | 0.99t | E |
| Late by 1% | 1.01t | E |
| Fixed late press | t + 3P | E |
| Growing wait | t | E + 0.01t |
| Growing wait with a hitch | t | E + 0.01t, plus 2P when t is 5 s |

Compare the late 1% press with each growing wait under identical settings. Also compare the fixed late press without extra wait to the on-time press with 3P added. We expect 20 m to expose the hitch. A wait proportional to elapsed time could imitate a different distance scale at every target.

## Which frame counted?

Use exact fractions. Draw position `v × s` at times `s = (k + phase)P` for integers k starting at zero. Include the origin at time zero. Cross phases 0, ¼, ½ and ¾ with regular drawing and one missed draw. For the miss, omit the last scheduled draw at or before t. Include draws and presentations exactly on a scoring boundary, then repeat with ties excluded.

Record the continuous position at E and the **last position drawn by H**, our main score. The six scripts, two waits, five distances and 16 schedules give 960 cases. For each, also score the picture visible at E in a model where draws appear immediately or two periods later. [Browser timing measurements](https://peerj.com/articles/9414.pdf#page=23) alone cannot identify physical display delay.

## What could reverse?

Report signed error `S − D`, absolute error and signed log gain `ln(D/S)`. Positive error means overshoot. Positive log gain means an early stop. At 20 m, expect the on-time press to beat the early press in absolute error without the wait. Adding 3P could reverse that order. A [button timing study](https://doi.org/10.1145/3290605.3300790) ([Study 1, page 8 of the reprint](https://acris.aalto.fi/ws/portalfiles/portal/36258503/ELEC_Lee_Geometrically_compensating_chi.pdf#page=8)) found that extra delay could reduce misses in an anticipated target window.

Count wins, losses and ties over the 16 matched schedules per distance, clock and wait. Count identical endpoint pairs and disagreements at 20 m for the rival histories. Report ranges of slopes, offsets and residuals.

**One cheap observation.** Record command age `H − E` on the same clock. Count which identical pairs can now be distinguished. Repeat after rounding each timestamp separately to the nearest 1 ms and 100 ms, rounding halves up. [Event timing](https://www.w3.org/TR/event-timing/) can reveal a wait after timestamping. The earlier decision remains hidden.

**Apparent speed is a separate question.** In a future playtest, show two short rides in random order and ask which looks faster after both end. Vary one speed against a reference and estimate where either ride is equally likely to be chosen, following [Pretto and colleagues](https://cdn.elifesciences.org/articles/00031/elife-00031-v1.pdf#page=3). Include an obvious speed difference to check the task. In [a racing experiment](https://people.csail.mit.edu/lavanya/PDF/sharanetal13_MIG.pdf#page=5), changing acceleration shifted actual peak speed. Post-race ratings did not reliably distinguish the peaks. See figures 3 and 4.
