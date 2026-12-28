# A shin near the eye

While the [surface replay](self-plan.md) ran, the compact stance crossed a rear link while opening at rest. The original stance at 20 swings/s opened cleanly but still left the front shin inside the body in parts of room paths 988, 990 and 991. In path 988, at sample 996 of 0–1320, the right front ankle lay 7.93 mm to the right in body coordinates, inboard of the hip at 11.66 mm. The knee passed close to the eye. We also saw adjacent feet intersect on compact path 986.

## Changes

Keep the original stance, turn rate, command, 120 Hz simulation, lift height, 1/30 s forecast window and shoe projections. Cross two controls.

- Move the front two neutral feet outwards by 0, 2 or 4 mm each in local X. Leave their other coordinates and every hip unchanged. This may cost extension or room next to the centre pair.
- Swing one bank over 6, 5 or 4 physics ticks. This means 20, 24 or 30 alternating swings each second. A quicker step can increase swing speeds and become difficult to read.

Use the [export turn](bake-plan.md), room paths 985–996 and new seeds 997–1020. Try both the closed walk and a separate one-second eased opening at rest. Use high detail, 240 samples per second including both endpoints. Use the presentation solve for half ticks. The cycle returns to the same unmodified tilt and stance between tests. Keep both feelers still. Test the same 240 part pairs as the [surface check](self-plan.md). Evaluate contacts in the body frame. For the walk cache results for pairs whose relative position and orientation repeat.

## Failures and selection

Count poses with forbidden contacts, missing posts, stance reach clamps, shoe intrusions deeper than 0.1 mm and mover or ankle failures. Check the wall test on actual posed shoe hulls. Keep peak knee speed in body space and swing speed over physics ticks in support coordinates. Compare opening and moving contacts separately. Check a subset of the baseline against the first study. A moved ankle must have no effect on the controller path.

Prefer the slowest cadence without a detected defect in either batch or the opening, then the smaller shift. Include the 150 cm/s inspection warning for the two speeds, even if a setting passes. If none passes, identify the failure and try a separate approach. This test does not cover every game move, joint limit, wall contact of a strut, speed change, collision between samples or visual comfort.
