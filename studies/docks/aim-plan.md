# The arrow that crossed the lake twice

The [layout comparison](guide-plan.md) passed both groups. On the second set it removed 1,575 conservative overlaps and hid nothing. It still had 673 hops over 20% of the short side. In the largest one, a target at step 127, 2560 × 1080, tilt 0.18, yaw 153° to 159°, jumped right to left and back in two samples. The target before placement moved too.

[Godot 4.8](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/camera_3d.cpp#L431-L435) tests whether the point is closer along the forward axis than the near plane. The sign of the perspective divide instead changes at the eye plane. Our old code flips the screen direction whenever the near test succeeds. For a point between those planes it can flip a valid sign. We have inspected this code and the original 432 pans. No new projection data have been collected.

## Change just the projection

For a perspective camera, keep the **undivided** projected X and Y. Apply the viewport aspect, invert Y for the UI, then clamp the direction to the visible inset. Divide by positive depth only when the point belongs inside that inset. Treat points before the near plane as edge cues. Use a deterministic downward cue when the direction is degenerate. Leave collision, solver, positions, UI and resistance unchanged.

Record camera-space coordinates, eye distance along forward, previous and new targets, clipping flags, slots and blockers. Revisit all 432 pans as exploratory checks. In a new set, hold the same four eligible game poses but use 360 samples at 1° per pan, starting at yaw 0.5° and moving in reverse. Use three tilts of 0.146, 0.387 and 0.93, and six new sizes. Use 360 × 800 and 800 × 360 at ratio 3, 412 × 915 and 915 × 412 at ratio 2, and 1440 × 900 and 2160 × 900 at ratio 1. Include all three layouts.

Verify direction with an independent perspective formula for this symmetric vertical-FOV camera. Report errors over 0.5 HUD units before placement. Separately count positive depths below 0.10 m, the old sign error in that interval, box conflicts, blocked links, missing slots and large hops. Use the same thresholds as the first plan for hops and distance. Adopt the projection only if it removes the indicated sign error, leaves no new target errors in the new set, introduces no box or link conflicts and passes the hidden, hop and displacement gates. Show the largest remaining movement. A target very close to the eye can still sweep quickly.
