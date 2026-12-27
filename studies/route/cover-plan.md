# Can a prop escape its camera proxy?

The [forecast trial](travel-plan.md) kept the manual orbit heading. At the new rates that orbit still crossed the painted header at the loading bay. Both radial policies missed the same twelve sight lines. The thin rail and the bottom of the terminal sign also protruded. A second issue came from rounding. Multiplication by 1600 at binary32 precision can choose a different side of a half step than the binary64 multiply in the encoder.

## Geometry

Use the game decoder on the shipped depot file. The SHA-256 of `depot.bin` is `a58687f274cb6d141113af0d09fa1fabe94c491ea488a6aa17818c9316a58a6e`. Keep the 115 authored proxies. Build an optional supplement from the decoded static meshes without looking at any camera paths. Test several cell sizes and choose one on size, development traces and construction cost. Verify that every opaque static triangle is covered by the union of the boxes in a separate check. Include the shutter volume at its current transform. Exclude alpha decals, the courier and its cargo, ghost, markers and animated parcels below the floor. Disclose unmodeled geometry. Check original and augmented results on identical poses against decoded triangles in a second program.

## Further challenge

Keep the forecast settings at the values in [the lock](travel-lock.json). Freeze the extra geometry, its use in the controller and the sampling code before running this challenge. Run the three existing paths at 25, 55, 85 and 119 Hz with four new aspect ratios (0.48, 1.144, 1.61, 2.14). Take the normal view and two new independent orbits for each combination. For time `t` in seconds use these angles in radians.

| Mode | Yaw | Pitch |
|---|---|---|
| Pan | `0.81 + 2.13 t + 0.61 sin(1.33 t)` | `0.50 + 0.56 cos(1.85 t)` |
| Return | `-0.55 - 1.83 t + 0.63 cos(1.57 t)` | `0.51 + 0.53 sin(2.11 t)` |

Stop at the end of each trip. Use both the near grid and eye to anchor segment in [sight.py](sight.py) with a 0.1 mm tolerance. Report every failure. Require zero sampled near clips, no obstructed center lines, no held or invalid poses and no change in heading. In each mode allow at most 5 cm of additional retraction averaged over all frame samples. Report maximum retraction and contraction speed as well. A new geometric threshold can expose a discontinuity. Keep the maximum visible even when the mean is small.

Repeat the [forecast test](travel-plan.md) with the new geometry as a separate diagnostic. Report speed and cost against both the original and additional obstacles. This test concerns a small, rigid environment. Deforming meshes, displaced materials, other projections and motion between sampled eyes remain open cases.
