<!-- SPDX-License-Identifier: CC-BY-4.0 -->

# Additional checks for A1–A3

## A1 · Reed Relay

**risingHandoff.** A ground jump gives speed 9. Pressing the pad before releasing
the key keeps the shared button down, even with a repeated pad event. The courier
reaches height 9 with speed 8. On the next tick the pad comes up before the key
goes down. Both ticks end with a button held, but the second contains a release.
It cuts the rise before movement, so the next two height and speed pairs are
(13, 3) and (16, 2). Sampling only the final button state loses that short hop.

**requestRefresh.** Starting at height 20 with speed −2 gives heights 18, 15,
11, 6 and 0. A key press on tick one expires before contact on tick five. On
tick two, releasing the key and then tapping the pad creates a new request.
Contact is its fourth eligible tick. The landing must show lift at speed 4,
with land followed by spring, then a quiet tick at height 4 and speed 3.
Swapping the first two events makes the presses overlap. That leaves only the
old request, so the courier should perch with a single land cue. These two
traces separate a lost tap from a buffer that lasts too long.

## A2 · Seam Skates

**obliqueLoop.** The vectors X, Y and Z in this check form a right-handed
orthonormal frame tilted relative to the world. The normals follow Y → X → Z → Y.
Each fold is a quarter-turn. The first sends X to −Y, the second sends −Z to X,
and the last sends −Y to Z. Each leaves the remaining perpendicular axis fixed.
Thus the initial nose −Z finishes along X. The initial slide 2X − 3Z becomes
−2Y − 3Z, then 3X − 2Y, then 3X + 2Z, with one factor of 0.96 per step.
Checking each face catches a heading that sticks to a seam or loses slide speed
even though the final deck is parallel to the first.

**twoReversals.** The first fold has sine 1/8192, above the specified minimum.
Its axis is along the original nose F. The nose stays fixed and the original
right becomes R. The rider turns 45° right, so the next hinge is along R − F.
This time the normal is exactly opposite. The half-turn keeps R − F and
negates R + F, sending R to −F and F to −R. The slide 2R + 3F therefore becomes
−3R − 2F before accounting for drag. Turning back 45° leaves nose −R and right
−F. A diagonal push adds 0.45/√2 along each of those directions. This exercises
the choice of hinge, independent steering and push on consecutive steep folds.

The skating request gives no numeric tolerance. These checks allow an absolute
error of 0.00001 per component for rounding. Neither trajectory reaches the speed
cap, and these short runs say little about long-term drift.

## A3 · Lantern Orchard

**growingTangency.** At fraction t of the 32 ms swipe, the tip relative to
flower 9 is (11 − 10t, −2 + 20t). The combined radius is 5 + 10t. Squared
distance minus squared radius is 400(t − 1/2)². The discs touch just once,
at 21 ms including the initial 5 ms, with the tip at (7, 0). Flower 1 sits
1/8 px farther left and always misses because the relative x stays positive.
Splitting at the tangent must emit the same spark in the first half and none
in the second. A method looking only for a sign change can miss this contact.

**driftingTieGroup.** The tip moves at 100 px/ms and closes on three flowers at
50 px/ms. Their combined contact radius is 5 px. Flower 10 starts 55 px ahead,
so contact occurs 1 ms into the swipe, at clock time 2 ms. Flowers 2 and 1
start another 0.0000375 and 0.000075 px ahead, delaying contact by 0.00000075
and 0.0000015 ms. Only 2 joins 10 in the first group. Numeric ordering spends
both charges on 2 then 10, each at its own time and tip position. Grouping by
adjacent gaps would wrongly include 1. Flower 7 trails by at least 10 px, yet
its final centre lies on the swipe path. Freezing it there would award a false
spark. The input order also changes between samples.

The contact times avoid the allowed ambiguity around the group cutoff. Spark
values use the requested tolerance. These two strokes exercise neither a lift
and restart nor the full range of flower sizes.
