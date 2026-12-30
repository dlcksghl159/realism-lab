# Before rendering the loom

[The retained question A1](../origins/artists.md) asks whether a quieter backdrop costs us the moving tip. The [32-color bend](../palette-motion/) could reduce the jump by switching paints. Hold the palette to opaque black and white here. [Lucas Pope’s mapping trials](https://dukope.com/devlogs/obra-dinn/tig-32/) supplied the pan approximation. The shuttle, geometry, ownership test and decision bounds are ours.

## A single pass

Draw 41 poses numbered 0 through 40. Let `t = frame − 20`. In a 416 × 240 view with its origin at the center, X points right and Y down. The shuttle center is `−20 + v t` on X, with a point 70 units ahead. Start with `v = 5` and repeat at 4. One unit projects to one pixel in the central pose. Give the far round peg and near diamond peg fixed X coordinates of 0 and 70 in that pose. The shuttle runs between their depths. The peg shapes are invented witnesses.

- **Flat.** Subtract t from X in a 2D drawing.
- **Turn.** Use a pinhole lens, 64° horizontal field of view, and yaw by `t × 64° / 416` around the eye. Pure yaw gives no depth parallax. The farther rail can still disappear behind the shuttle and the nearer peg can cover its inlay.
- **Hold.** Keep the camera still while the shuttle travels. Require matching images from A and B at every pose.
- Repeat the turn at 88° and the 64° turn at 4.5 units per frame. Check ordering at both peg axes, repeated renders and jumps to earlier poses.

Use the same 4 × 4 Bayer ranks for every treatment. Output white if rank is below the requested count of white dots. A **screen** grid stays put. B **pan** moves the grid in the direction of the scene by the nearest whole pixel to width times negative yaw divided by field of view. The corresponding flat shift is −t. C **split** keeps B on the loom and shifts the shuttle grid by the projected movement of its inlay center from t = 0. Round using `floor(u + 0.5)` in each case. No history or filtering.

## Check the visible samples

Measure the inset rail (5 white dots per 16, X from −164 to 164 and Y from −7 to 7) and the nose inlay (11 per 16, shuttle X from 40 to 58 and Y from −5 to 5). Keep their authored shades constant. Do not count the carved decoration as part of either paint.

1. For each visible pixel center on those two surfaces, find its point on the object, project it back one frame and take the containing pixel. Count flips only where the same material was visible. Count arrivals separately, splitting physical occlusion or clipping from a miss at a sampled edge. Count screen flips where the same address shows that material in both poses too.
2. At rail X = 157 and shuttle X = 49, Y = 0, measure a 7 × 5 window centered on the containing pixel. Report missing windows. Pool squared errors of the white count from its requested mean over intact windows. A small odd window can expose uneven coverage that a complete tile hides.
3. Save the displayed origin and repeat over all 16 tile offsets. Use the pooled rates for decisions. Report the worst transition. These overlapping observations are descriptive. Check the browser’s drawn masks and visible ink against the independent offline calculation.
4. To prefer a shift over A for a viewer following the work, require at least 10 percentage points fewer rail flips, at most 5 points more inlay flips and at most 1.5 dots RMS local count error on each paint. Ten points is a desired saving of one switch in ten. We tolerate half that cost on the small focal mark. The shade budget is about 4.3% of a window. Try B first because it needs only one offset. Otherwise try C, then retain A. For a stationary reading task add a limit of 5 extra points in fixed-screen flips on either material. Show sensitivity to the tip allowance.
5. Ask which peg the pointed end passes first. Report geometric crossings separately. A player losing the tip in the preferred version would overturn the choice. No viewing threshold or human performance is inferred from the dot counts.

## Reserve a different motion

After the straight passes, move sideways past an oblique waterwheel at the edge of the image. Keep yaw at zero. Over 25 poses, travel 1.5 projected hub pixels per step and rotate the wheel 5° per step. Incline its plane 28° around the vertical. Track two opposite round plates of radius 9 at radius 30, both at 11 white dots per 16. Compare A, B, a single hub shift and a separate shift per plate using each projected center. Repeat with spin off. Predict equality for A and B. A single offset might steady the hub while failing on the moving rim. Report both plates even if the cost of separate offsets buys little.
