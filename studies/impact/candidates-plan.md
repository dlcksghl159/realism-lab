# Can we afford to ask?

A second GDScript implementation reduced worst timing error at substantially higher cost per candidate in an already prepared list. This time include setup. Measure how many exact queries a whole attack still needs, then count the time spent deciding which ones to skip.

## Panel

Use the first 24 interior fixtures from the moving generator with seed 192937. Each has a blade turning while its pivot translates for 240 ms, and a guaranteed target. Add 127 upright capsules per fixture, once in a tight group and once in an open space. Scatter centres uniformly in X and Z out to ±1.5 m and ±8 m from the pivot respectively. Vary height between ±0.65 m, half length between 0.10 and 0.53 m, radius between 0.06 and 0.24 m and each horizontal displacement between ±1.2 m. Use the same draws rescaled for both arrangements. Storage order must not imply priority. Keep the guaranteed target first to challenge per-attack overhead for small lists. Use prefixes of 1, 8, 32 and 128. No hit may end the attack early.

Compare all five rules on identical arrays in Godot 4.8. Keep the full reference query for every retained candidate.

- No rejection.
- Start only. Compare the pivot with the target at its initial pose using the full reach and radii. This deliberately overlooks later translation.
- A box enclosing the whole pivot path, expanded by the maximum blade reach and radius, against each target's swept box.
- One chord bound. Enclose the four endpoint poses in an axis-aligned box. Grow by radius, numerical allowance and a bound on the error of linear interpolation over the entire span.
- Four chord bounds. Apply the same rule to four equal subintervals and compare the target and blade over the same subinterval.

## Decision

Archive the surviving target indices. For the largest lists compare every positive against the independent scalar reference on the same rounded input. Require every smaller list to keep exactly the same decisions for the shared prefix. Count misses, precision warnings, retained and unnecessary queries, and mismatches on *negative* targets too. A conservative filter can retain false candidates. It may never declare a hit on its own.

Time complete passes with each method in each order position, after warmup. Compare median elapsed time per attack within each list size and arrangement. Include setup, rejection and retained exact traces. Exclude fixture generation, disk, result serialization, physics broad phase, game logic and rendering. Do not select a single winner if the result depends on density or list length. This is a synthetic local workload. No phone frame-rate claim.
