# The position is clear. Which velocity survives?

The joint-plane projection removed the move budget overruns in the [second room replay](planes-plan.md). One slower path shifted by almost 5 mm. Our controller still removed inward velocity one impact at a time. A direction that mattered during the move may no longer apply at its end. A stationary corner may have two active planes and only one recorded sweep hit.

Use the same six-pass joint projection for displacement. Compare three velocity updates after a successful tick.

- **History**. Sequentially clip the attempted velocity against the list of sweep hits.
- **Travel**. Use actual displacement divided by dt.
- **Terminal**. Project the attempted velocity onto the common allowed directions of the planes touching the final pose, within the skin and numerical tolerance.

## Checks

1. Start touching both planes from the earlier angular sector trial. For the 17 angles and 72 headings, try a velocity of magnitude 12 for one tick at 60 and 240 Hz. Use the same dimensions as that trial. Keep the outgoing velocity. Then request a direction inside that wedge, at 90° + half its width, with acceleration limited to 270 units/s² and solve a second tick. Count lost release steps when the first displacement should be zero but the second advances less than half the available first step from rest along the escape direction.
2. Approach a flat wall normally from 10%, 50% and 90% of a tick away. Release the inward request and reverse fully. Test all four original rates at 6, 12 and 18 cm/s. Compare the first outward step and residual inward velocity. Step velocity should be consistent with a static contact at the end, even when the pre-impact part of the tick travelled some distance.
3. Replay both speed sets at 60, 120 and 240 Hz for seeds 385 to 576. Record any remaining inward component over 0.001 cm/s against a final plane, any exhausted moves or failed recoveries and the difference in position against History. Also report how often Terminal differs from History while no final plane remains. Fewer residuals does not establish higher subjective quality. Check for speed above the request cap after a move.

For all options keep commanded motion distinct from measured motion. Feed the solved positions to foot placement. Do not infer the next animation velocity from a solver's internal value.
