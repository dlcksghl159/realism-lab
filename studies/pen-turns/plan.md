# Before sampling a stroke

A tutorial animates a stylus around a seal. There is a visible cue when the point reaches a mark on the seal. The same drawing can be flat on a HUD or attached to a board in perspective. Which clock moves the tip? Which vertices draw the ink?

The [source route](sources.md) suggests a relationship between curvature and hand speed on ellipses, with documented exceptions. This is a test of proposed implementations. There is no user trial, input processing, occlusion, pressure, skeleton or display latency. Keep the camera fixed during each one-second stroke. Measure the center of a tip and the centerline of a trail in drawing pixels before rasterization.

## Primary comparison

- Trace the ellipse `(0.60 cos θ, 0.17 sin θ)` in meters for one positive turn from the right. For the flat control use 480 px/m. Compress X by half for a second orthographic control. Then put the center 1.40 m from a perspective camera with focal length 672 px. Turn the panel about its vertical axis by +60° and −60°. Positive yaw puts the right side farther away.
- Compare three clocks at fixed geometry and duration. **Panel** uses speed proportional to curvature raised to −1/3 on the panel. **Screen** applies the same relation to the projected path. **Distance** advances at constant projected arc speed. The panel clock supplies the example cue, fixed at the first quarter of the path parameter. Report the signed change in crossing time, maximum timing shift across the path and variation in projected arc speed. Keep the authored time if a screen retime would move the cue by more than one 60 Hz interval. For a mechanical scan, prefer lower variation in projected arc speed. These are separate briefs.
- Expect ordinary uniform angle on the ellipse to impersonate the curvature law. Feed the same points through `θ = u + 0.65 sin u`. Compare raw playback to a time integral that includes the distance per parameter step. Expect an affine view to preserve normalized curvature timing and a perspective view to change it. Check both by differentiating the projection and testing the predicted inverse-depth weighting.
- At 4, 8, 12, 24, 30 and 60 equal intervals around the closed ellipse, estimate projected velocity and acceleration with periodic centered differences. Fit the negative log speed versus log curvature slope as a diagnostic. Report unresolved fits on constant predictors. Compare fitted values against actual geometry. Offset the sampling grid by 0, ¼, ½ and ¾ of one interval.

## Stroke quality

Use 24, 30 and 60 updates per second with the same four phases. Include both endpoints. Also remove the interior update nearest 0.5 s, earlier on ties. Keep phase, rate and skipped update matched between clocks. A shifted grid can have an extra short interval at each end. Record interval count and the largest visible step.

For each interval measure the greatest distance from the true projected path to its own finite tip-to-tip chord. Bracket it within 0.005 px using a bound on the projected second derivative. Count failures above 0.5 px, an illustration budget. Keep threshold straddles separate. Allow extra render vertices without changing any tip samples and count how many segments a conservative second-derivative subdivision uses for the same 0.5 px budget. Reject that option if it misses the bound or changes a cue. Record its cost even if one chord was enough.

## Further checks

1. After the initial comparison, test a spiral with `r = 0.12 exp(θ log(5)/(3π))` meters, heading `θ + 0.57` radians over 1½ turns. Keep the flat control and use −43° perspective. Add a panel speed exponent of −2/3 suggested by the spiral drawing literature. Leave the other clocks, cue convention, budgets and frame schedule unchanged.
2. Test a cubic inflection `(240q, 120q³)` px for `−1 ≤ q ≤ 1`. Check the speed limit at the center, the failure of midpoint-only subdivision and the largest step at the same frame rates. Compare pure curvature timing to distance timing and a half-and-half mix of their normalized time integrals. The mix should limit instantaneous speed to twice the mean.
3. Turn from `(−210,100)` to `(−50,−110)` to `(225,100)` px, holding the corner from 0.31 to 0.35 s. Compare constant travel on each leg to rest-to-rest quintics. Skip nearest 0.33 s in the interrupted runs. Test a stroke split at the actual corner even if no frame showed the hold.

Use analytic controls where possible. For numerical timing use at least 4,096 panels and compare against a doubled resolution. Aim for movement under 0.001 px in sampled positions and 0.001 ms in cue times on refinement. Report any change to this plan separately.
