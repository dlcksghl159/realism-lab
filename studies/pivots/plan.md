# Before the first run

30 December 2026. I wrote this after the [prior questions](../first-route/questions.tsv) and [source reading](reading.md), before constructing or measuring the trials. This is a design record without an independent timestamp. The results will describe a model, separate from the games in those reports.

## Decide which axes should move

A survey rover needs to step left while its nose stays on a marker. Its driver wants optional seat travel and independent tracking after changing cabs. In both, a displacement can keep its length in the wrong frame. The camera also has a stronger rival. A correctly moved parent may have its movement undone by the last pose writer. A missing seat binding can give the same picture.

The existing [strafe](../moon/paths.mjs) rotates a supplied body velocity. It leaves the cursor, sign in a downwards Y system and order of aiming open. The [tracking test](../reacquire/basis.md) catches a shared frame error. It leaves open which part of a seat setting survives a change of vehicle. The [inventory](../first-route/inventory.tsv) names both gaps.

## F10 · A short step

Keep the cursor fixed in room coordinates. Start with eight compass points including diagonals, a six-pixel step and a previous heading of up. Restart for A and D. We choose A for actor left. Check the *signed* side, forward leakage, distance, opposition and final bearing. Compare a signed perpendicular with fixed X, reversed keys, copying X into Y, the previous heading, and turning only before stepping. Use a separate angle construction and named cardinal anchors. Test a shared wrong cursor mapping against an independently placed mark. Try a blocked step and a coincident cursor.

Reject a side rule if any clear single step misses a check. Treat a held orbit as a different goal. Compare tangent steps, a projection to the original circle and exact circular motion for one second at 240 room pixels/s. Use several radii, 30, 60 and 120 Hz plus a hitch. Save the final radius, unwrapped angular error and initial motion along aim. Compare with the predicted sum of squared steps. A rule that keeps range by changing the first step must report that cost.

## F12 · A bump while looking across the cab

Replay the same 13 signed suspension samples including an 80 mm crest and a rebound. Pair on and off at identical poses. Carry one preference through cab A, cab B with a different mount and seat slot, and a return to A. Change the head from still to a live yaw with translation, then introduce a 30° roll. Keep a control with tracking disabled. Independently record the seat sample, head input and final world eye.

Test composing the seat before the head against the reverse order, applying travel twice, moving the camera parent alone, a wrong seat slot, a stale sample, lifting along world Y and losing tracking. A missing binding needs explicit status. Compare each paired vector in the seat axes, including sideways movement. Test absolute eye position and orientation against a separate evaluation. A screen mark or local reading can share a bad parent. A straight vertical spring and yaw alone may leave two orders indistinguishable.

Keep the shared policy only if tracking and the full optional displacement survive every supported case, including the first pose after a switch. Count undetected faults as well as failures. Record the jump from changing the preference at peak travel. The arithmetic tolerance is 0.000001 in room px, mm or degrees as applicable. This allowance covers floating point roundoff. It has no perceptual meaning.

## Reserve and costs

After the base comparisons, transfer the choice of left to a drone moving across a banked roof. Aim into the surface normal and reverse the normal to try to break the rule. Record lost directions, speed and motion out of plane. Do not tune the main trials on this example.

Keep a read-only standard-library replay with small deterministic inputs. Account for transforms, extra state and changes to the movement contract. Compare a loose pictorial treatment and one with a fixed measuring mark in the browser. Use direct controls, quiet static frames, a reset, touch and keyboard alternatives and text outside the picture. Test 320 CSS pixels and doubled text. Keep browser rendering cost separate from the arithmetic and leave actual engine timings, tracking equipment and player comfort open.
