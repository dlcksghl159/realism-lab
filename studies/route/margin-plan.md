# Test uncertainty on turns

The [coverage challenge](cover-plan.md) found a remaining fault. In the return orbit at 119 Hz, the carrier changed direction near the bridge. The forecast saw the sign five frames before crossing it. The camera still moved in 1.82 m at once. A similar miss at pickup occurred just after acceleration from rest. No near-plane intersection is needed for a bad transition.

## Development and decision

Keep the decoded geometry and shutter motion, controls, release spring, 11 m/s intended approach, hard current cast and unmodified gaze. Compare the locked 300 ms forecast to a turn-dependent margin on future obstacles. The margin is zero on the present cast. Choose one rule on the existing two orbits. Keep the old forecast if a new trial fails. Report all 240 paired shots, including ordinary drives. A radius change across respawn has no continuity requirement. Keep the first split second at pickup.

Use the maximum inward radial change per second in each shot. Pool only the manual views for the main metric. Require at least a 20% reduction in the nearest-rank 95th percentile of those peaks, no increase in their maximum or median, no increase in the ordinary drive maximum, no blocked or held view, no changed heading and no sampled near or center obstruction on the decoded geometry. Allow 0.08 m of mean extra contraction per mode across its frames. Count additional frames at 0.68 m or closer and any shot that gets worse. Report failures without suppressing extreme views. This measures a camera parameter, not human comfort.

## Unseen trials

Use the existing jump, bridge and recovery drives at 27, 43, 78 and 112 Hz and aspect ratios 0.535, 0.89, 1.76 and 2.21. Run each with the ordinary gaze and four independent looks. Time `t` is in seconds. Angles are in radians. Clamp pitch to the game's range from −0.063 to 1.098.

| Look | Heading | Pitch |
|---|---|---|
| Circle | `0.19 + 2.43 t + 0.29 sin(2.13 t)` | `0.51 + 0.55 sin(1.61 t + 0.31)` |
| Back | `-1.26 - 2.31 t + 0.39 cos(1.87 t)` | `0.50 + 0.59 cos(1.93 t)` |
| Scan | `2.04 sin(1.44 t + 0.61) + 0.14 sin(4.1 t)` | `0.39 + 0.38 sin(2.038 t)` |
| Stops | `0.24 + 1.43 tri(2.03 t)` | `0.42 + 0.52 tri(1.507 t + 1.03)` |

Here `tri(x) = (2 / π) asin(sin(x))`. Stop reversals are deliberately abrupt. Each camera only sees prior samples and the current simulation pose. Lock the candidate and runner before acquisition.
