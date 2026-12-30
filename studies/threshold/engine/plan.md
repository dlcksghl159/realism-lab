# Before the engine run

The player starts a turn while carrying a parcel. Can a straight shape cast decide whether the parcel clears the doorway? If a pose or cast misses, can a small interval test tell a designer which approach deserves a closer look?

This plan fixes the tests after working out the [thin-wall case](../sources/turn.md) and inspecting the intended Godot 4.8 interfaces. We calculated the finite-depth labels and the two sampling phases before running Godot. This file records the order of work. It is a local plan, without an external timestamp.

## Geometry and controls

1. Keep the source coordinates, yaw, parcel half-sizes 0.60 and 0.20, and half-opening 0.62. Replace each ray by a static rectangle 1 unit wide, extending from the inside jamb to the outside. Use half-depth `h = 0.002` around z = 0. In the thick control use 0.05. In 2D use 1,000 pixels per unit, +z down and negative rotation. In 3D use one unit per unit and positive yaw around +Y. Give the boxes an overlapping vertical interval. Keep the test query at each prescribed pose even after a hit.
2. With speed `V = 1`, run B, B displaced by half a sample on the clock, C, the presses 35 through 38 ticks early, and thick C. Use `t = (n + phase)/60` for n from −16 through 16 inclusive. This window contains all possible contacts because `|V t| ≤ q + h`. Phase is zero except where specified.
3. Compare against the sharp continuous geometry, counting touch as contact. Slice the jamb at z = s. That moves the crossing to `t = s/V` and changes the lead to `L + s/V`. With `q = √(R² − c²)`, a hit occurs for `|L| ≤ acos(c/R)/ω + (q + h)/V`. Expect B to have one contact sample at phase zero and none at half a tick, 35 and 37 to miss at phase zero, and C to change from clear to blocked in the thick control.
4. Test fixed orientations separately on the thin jamb. Sweep from −2.5 to 2 on z with zero yaw, then at the widest angle α. Expect clear then hit. Begin a third cast already intersecting at z = 0 at α and move to z = 2. Record the initial overlap, direct cast fractions, ShapeCast fractions and the node's collision flag separately. These results test calibration and initial contact handling. A complete straight cast from the turn's initial pose has zero yaw in every moving case.

## Competing tests

- At each clock sample, use a stationary overlap query. For each following interval also try translating the fixed start pose through one tick. Treat any changed direct cast pair from `[1, 1]` as a candidate. Include initial overlaps when making a combined decision. Keep the raw cast signal separate.
- Divide each tick into 16 equal parts. Test each true midpoint pose. Also enclose the subinterval in a single slightly larger box at that pose. Add to each half-size the corresponding absolute projection of the half-translation, plus `2R sin(Δθ/2)`, where Δθ is the largest angular distance from the midpoint to either endpoint. Use stationary overlap queries for both boxes. A midpoint overlap is a witness in the queried model. A guard alone is a reason to refine. A guard miss is conclusive only under exact containment and intersection. Compare the engine to independent sharp-box projections at the same times.
- Record the number and first time of positive samples, cast intervals, midpoint poses and enclosing boxes. Locate intervals by their starts. Determine the reference first contact separately. A pose attaining maximum reach need not be the first collision. No trajectories are integrated from solver output.
- Run GodotPhysics2D, GodotPhysics3D and Jolt Physics headless. Use zero query and shape margins as the baseline. Change the query margin alone to 0.001 game units. In 3D also try a 0.04 parcel shape margin alone, then both shape margins at 0.04 with query margin zero. The sharp reference stays fixed to reveal model differences. A changed verdict at a nonzero margin need not be a solver error.

## Challenge kept separate

Before inspecting the challenge results, freeze the method, margins and resolution. With the thin jamb and zero margins, mirror the yaw, use speed 1.25, shift the samples by a quarter tick and set the leads one millisecond on each side of the new exact limit. Expect the smaller lead to hit and the larger to clear. The question is whether the 16-way test resolves both, marks one for refinement, or returns a wrong decisive answer. Preserve failures. This pair is chosen near a boundary and gives no estimate of prevalence in games.
