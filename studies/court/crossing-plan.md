# When both blades turn

The earlier [arc study](../impact/) moved one rotating capsule against a translating one. An animated guard needs two rotations. The local query will assume fixed world axes, linear hub translation and constant angular speed over one interval. The rendered arms may follow a different path between updates. Measure that separately.

## Acceptance panel

Freeze one seed per group. Units are metres and radians. Test both the fixed and the changing separating directions. Use a phase tolerance of 0.000001 and a budget of 192 samples per query. Keep any uncertain interval in the results. A positive hit needs an overlapping witness. A certified miss must not remove a known crossing.

1. **One hub.** Seed 81641. Create 4,096 pairs sharing an axis, pivot and translation with different angular speeds. Limit each rotation to ±π so the relative turn fits in one revolution. Change to a frame rotating with the second object. Compare the first contact against the original single rotation query. Include a repeated run with the roles reversed. Compare witness intervals, classification and contact positions in the common world frame.
2. **Different hubs.** Seed 16907. Create 4,096 new pairs with independent axes and translation. For half, put two interior points at the same position at an interior phase and allow a perturbation shorter than the sum of radii. For half, bound one entire object away from the swept ball around the other pivot. Verify both in both orders. Repeat the first half-split and second half-split queries. Collect false answers, wide intervals and exhausted searches. The constructed conditions check existence, not first time.
3. **Boundaries.** Include a stationary target, a spinning point with a nonzero lever arm, initial penetration, a close miss and a tangent. Repeat an invalid zero axis and a turn beyond one revolution. Keep the previous 3D and 2D regression panels unchanged.

This is a geometric test with local coordinates. It cannot justify a particular parry duration or claim that a game character is easy to read.
