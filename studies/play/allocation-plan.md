# Pay for the visible difference

The [distance follow-up](distance-plan.md) did not pass. Absolute error alone spent 99,093 triangles on two outdoor pot inserts. Tightening the limit on the machine improved over uniform on 30 of 48 cameras (median reduction 20.92%), short of both the 25% target and the six-family rule. A useful result for a game should travel to other nearby camera positions.

## Calibration

Use only the original eight development views. At each of the following requested rates, simplify every object/material split independently with the uniform settings from the earlier work. Use the full source for the last tier.

`.025 .04 .06 .09 .13 .18 .24 .31 .39 .48 .58 .69 .80 .90 1`

Estimate each group's isolated value from synchronized whole-scene sweeps. For a ray, charge the original group one unit for switching group, losing a hit or exceeding the 0.5 mm depth threshold. For a switch also charge the incoming group half a unit. Don't charge the background for a missing hit. Call this **count**. Also test **mixed**, adding the following terms.

- An extra unit on both sides of a machine mask crossing.
- On a match, charge 0.15 times depth change in units of 0.5 mm and 0.35 times normal change in units of 6°. Saturate each ratio at one.
- Keep the transparent lens at full geometry in both new policies. There are no rays for the glass in this test.

For each group drop dominated tiers and build the lower convex envelope of estimated cost versus triangles. Buy upgrades by decreasing marginal value within a 365,261 triangle cap. Record unused budget and an upper bound from a fractional relaxation. An item that disappears behind another can invalidate the independent estimates. **Remeasure each assembled mesh**, including on the eight development views. Compare predicted sums with the actual losses on these views. A bound for the independent estimates does not hold for the assembled scene. Do not retune after seeing test cameras.

## Transfer

Use Python `random.Random(638899)`, eight new samples for each original view, in the original order. Repeat the [previous generation procedure](distance-plan.md) with eye amplitudes (0.155, 0.085, 0.104), aim amplitudes (0.055, 0.039, 0.024) and lens amplitude 0.132. Save all 64 poses. They are near the training cameras by design. Compare the two proposals with uniform and the previous guarded method at the same count tolerance (1%). A fresh test here is about camera motion, not generalization to a different room.

Require at least seven positive family medians, ≥40% overall median reduction in bad rays, median machine mask disagreement no higher than uniform, and no increase in median of per-view mean angle errors on unchanged groups. Also require ≥20% overall median reduction in bad rays against guarded. Among passes choose the lowest 64-view median fraction wrong. List the worst views and any regressions. Compare full distributions across the controls and room. Keep failures even if they motivate a different shipped choice. This is still a geometry experiment, with the original leaf and glass caveats.

For robustness, also move **outside** the training corridor. At six azimuths −75°, −45°, −15°, 15°, 45° and 75° use two orbit heights 0.315 m and 0.618 m. Eye = (0.74 sin a, height, 0.74 cos a), aim = (0, 0.196, 0.035), horizontal lens = 46 mm. Report all 12 without using them to choose the policy. Off-set props and walls can block the view.
