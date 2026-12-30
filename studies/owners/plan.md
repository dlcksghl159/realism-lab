# A role change and a seat change

Plan recorded 30 December 2026 after [the two questions](../doors/probes.tsv), the local guides and external documentation. No fixtures run yet. One assistant designs and checks synthetic counterexamples. We have no participant data, hardware measurements or traces of the linked games.

The [controls guide](../../skills/realism-lab/references/controls.md#find-the-owner) already says to clear held commands at interruption and decide when a stick must return to neutral. [Look](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) covers stick curves and device loss. [The earlier two-player exercise](../player-questions/results.md) turns a shared camera. [Touch cues](../touch-cues/timing.md) retire old feedback. This test keeps the view basis fixed, changes what the axes mean, then changes who may act.

## D03 · One stick for walking and aiming

Use a deliberate tap to latch Aim in a still-running session. Forward walking becomes upward pitch. Horizontal input becomes yaw. Aiming stops locomotion. The mode stays on without a held button. At 60 ticks per second a full axis turns 60 degrees per second. A rate pair in fifths moves the camera by that many fifths of a degree per tick. The trial begins at zero yaw and pitch. Use exact integers with no smoothing, limits or assist. Neutral is zero **after** a known input mapping. It must be observed on the active control. No advice on setting a physical dead zone follows.

Compare using both axes immediately, waiting for a complete neutral sample, and waiting for each component to be zero separately. Include the first sample on the toggle tick. A gate once opened stays open during that role. The starting forward vector is (0, 5).

1. Hold forward for five ticks. Compare the final pitch to a level marker and one five degrees above it.
2. Stay forward for one tick, then use (3, 4) for five. Compare the same run to three markers in yaw and pitch degrees, at (0, 0), (3, 0) and (3, 5). They stand for staying level, panning right and aiming up and right. These alternatives were chosen to distinguish control contracts.
3. Start at center then use (3, 4) for five. All policies should reach (3, 4) degrees.

Record final yaw and pitch. For a deviation from a marker, report the larger absolute component in degrees. Keep the path as well. No hit box or human threshold.

## D04 · A pad disappears at the door

In a local two-seat scene controller A initially drives seat 1 and B drives seat 2. After both disappear, cross both return orders with keeping or exchanging who uses each pad. The first returning connection takes slot 0, the second slot 1. Both present the same product name. Deliver a released button then one fresh Use press per source, first slot 0 then slot 1. Each pulse has a specified recipient. Count correct, wrong and withheld pulses, final open doors and extra seat choices. Do not let test goals into the automatic policies.

Compare assigning by slot, by a hypothetical durable physical device identity, holding all ambiguous sources, asking the first returning pad and filling the other seat by elimination, and obtaining a separate seat choice on each. Keep the supplied choices correct for the first comparison. An association from a trusted host can supply the same mapping without these choices. This is extra information. Also drop only the second pad and compare a fallback to the first live source with leaving the second seat empty.

## Challenges reserved until the first tables are recorded

- Roll around the rim with no center sample. Use all eight starting points, both directions and five ticks per point around (0, 5), (3, 4), (5, 0), (3, −4) and their negatives. Check peak excursion from the start as well as the final angles. Also remove one observed center and try substituting an invalid zero.
- Interrupt while aiming. Resume with the same deflection. Test a fresh neutral, a deliberate alternative to centering and a held confirmation. Repeat with a late sample or queued door command across pause, a live reassignment and reconnection at a reused slot.
- Challenge the assumption that the other controller must belong to the other player. Add a spare or helper with no authorization for seat 2. Also supply a wrong claim. Keep costs of asking, withholding and misrouting separate.

The goal is a check that would change a build or its prompts. No ranking of products, policies or players.
