# Is the next test going to tell us anything new?

## Decision to make

An object appears to slide on a moving sea. We have time to inspect four readings, each available as a yes or no comparison with the intended replay. Should we choose broad alarms, or readings that tell causes apart? Would that choice hold on a different shot? Which two explanations would still be tied?

This is a prospective engineering exercise. We have already seen and tuned the [Wake](../wake/) scene, the math and some poses. We wrote this plan before generating or scoring the panels. Four readings is a fixed count. It gives no estimate of equal engineering cost, human time or information at other resolutions. The inputs are a list of explanations we constructed ourselves. We cannot test for an unknown cause merely by taking more subsets.

## Candidate explanations

Use the 3D camera trial. Replace one part at a time. The clean replay uses the current center and tilt, the inverse wave query, the moving-segment follower and a current water surface. Keep the following ten alternatives.

1. Use a wave label directly for the center height.
2. Use the previous time to query height at the current horizontal point.
3. Use the previous horizontal coordinate to query height at the current time.
4. Display the previous body transform.
5. Use the previous camera position.
6. Follow the latest endpoint for a whole tick.
7. Read a tangent at the center instead of fitting the tilt over the four supports.
8. Delay body and camera together but leave the water current.
9. Delay the full frame, including the water.
10. Translate body and camera together by 8 cm along world X.

One step back means one sample of the camera trial, wrapping around the eight-second loop. Cases 1–3 keep the intended tilt to isolate height. The previous full transform includes tilt. The last case is a common offset. Also check a duplicate of the clean target and an unobserved field as negative controls. The candidate list, not an inference of cause from a noisy photograph, defines this test.

## Observable readings

Each row compares the same landmark(s) between a version and the clean replay. Mark a change if the largest difference over eight times strictly exceeds two CSS pixels. Use magnitude of scalar change or Euclidean length in the image plane for vectors. Coordinates precede clipping, lighting, quantization and occlusion. These are instrumented projections. A pixel threshold here is an engineering resolution, not a perceptual threshold.

| Family | Four rows in order |
| --- | --- |
| Follow shot | Larger of center and lamp displacement, center displacement, position of a fixed point at (0.8, 0.65, −2), position of water at world X = 0. |
| Side view | Horizontal center, vertical center, vector from center to lamp, signed gap between center and actual water at its current world X. |
| Locked tripod | Horizontal center, displacement of the lamp, vector from center to lamp, vertical position of the water at world X = 0. |
| Flat horizontal map | Repeat the follow shot with wave compression zero and crossing waves disabled. Still use the full vertical wave. Read the larger displacement, center displacement, relative vector to the lamp and water at world X = 0. |

World Y is up. All points without a depth use Z = 0. Use the local lantern center at (0, 1.142, 0). Use the same default perspective lens for follow and tripod except for the tripod eye aimed at X = 0 with distance 6.7 m and yaw −0.8 radians. Side view uses the cutaway scale. Each observation family can be lost together. We test worst case after removing one entire family, including the possibility that it held several selected rows.

## Freeze selection before checking other views

Use a 1,030 × 726 viewport at 24 Hz, 65% compression, no crossing waves. Query at 0.13, 0.37, 0.94, 1.81, 2.27, 3.73, 5.45 and 7.04 seconds, rounded to the camera tick. Compare these fixed rules at four rows.

- **Broadest alone.** Rank each row by how many alternatives it separates from the clean replay. Add the four highest. This maximizes the sum with duplicate alarms.
- **Any alarm.** Maximize the number of distinct alternatives separated from clean.
- **All pairs.** Maximize the number of distinct pairs separated among the eleven columns, including clean.
- **One view lost.** Maximize the fewest pairs still separated when any one family is removed.

Keep **all** optimal panels for each rule. Use source order for the first example. Show the range over ties. Do not choose a tied winner by looking at a new view. Also report a uniform choice of four rows over the whole set. Compare all 1,820 panels. Report the smallest number of rows separating every pair when possible. A tie, a win for broad alarms or a failure to generalize is a useful result.

For evaluation keep the memberships fixed. Recompute observations with an additional 0.071 s phase shift across the product of two viewports (390 × 347 and 1,376 × 612), three tracking rates (12, 30, 60 Hz), three steepnesses (17%, 54%, 86%) and two crossing angles (0°, 60°). Use the same threshold for all 36 conditions. Report how many pairs the chosen readings separate **within** each condition. Check separately how often the exact pattern from the initial scene still names the right alternative without a new calibration. Count an ambiguous training pattern separately from a wrong unique answer or an unseen pattern.

Use no training scores from these 36 views. Keep complete input rows and per-condition results, including silent sensors. In a secondary check vary the threshold to one and four pixels without choosing again. If measurements disagree with intuition, inspect an actual pose before explaining why.
