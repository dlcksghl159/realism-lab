# Six feet and a moving knee

A target can stay on the floor while the rendered foot slides or the knee snaps. In [Farwater](../docks/gait.md) we locked a tread in deck space. What happens on a shorter leg close to full extension when the player turns in place?

## Motion

Use [the wider rig](limbs.py) and its exact lengths. The two diagonals are left front, right middle, left rear and the complementary triplet. Alternate swings every 100 ms. One triplet lifts and the other supports. A swing moves between horizontal endpoints with 3x² − 2x³ at progress x, and adds 2.8 mm × 16x²(1 − x)² vertically. Keep the ankle centre 1.18 mm above the flat floor on contact. Use an upward knee pole and a rigid body at rest height. The player trajectory stays fixed.

We chose an alternating pattern for a mechanical character after looking at [insect variation](https://pubmed.ncbi.nlm.nih.gov/24156806/) and [tiger beetle pursuit](https://pmc.ncbi.nlm.nih.gov/articles/PMC4006266/). The timing, turns and proportions below are invented. The animation problem also appears in [foot cleanup](https://graphics.cs.wisc.edu/Papers/2002/KSG02/), [a procedural rig](https://sethwrightgamedev.com/project-spider-animation), [Godot two bone IK](https://docs.godotengine.org/en/4.8/classes/class_twoboneik3d.html) and [Unity's two bone constraint](https://docs.unity3d.com/Packages/com.unity.animation.rigging@1.3/manual/constraints/TwoBoneIKConstraint.html).

Simulate at 60, 90, 120 and 240 ticks per second. Start at the neutral stance. Run six seconds and ignore the first 0.5 s for scoring. Test offsets of 0, 25, 50 and 75 ms in the input schedule, both starting triplets, and these routes at three intensities each.

| Course | Root command |
| --- | --- |
| Straight | Forward at 6, 12 or 18 cm/s |
| Strafe | Right at 6, 12 or 18 cm/s |
| Pivot | Yaw at 2, 4 or 6 rad/s |
| Orbit | Forward at 6, 12 or 18 cm/s and yaw at 1, 2 or 3 rad/s |
| Weave | Same forward speeds. Yaw rate 2, 4 or 6 rad/s times a 1.25 Hz sine |
| Stop | Same forward speeds for 0.4 s then idle 0.4 s, repeatedly |
| Reverse | Same speeds. Flip between forward and back every 0.4 s |
| Corner | Same speeds. Alternate 0.5 s forward and 0.3 s of turning in place at 2, 4 or 6 rad/s |

Integrate piecewise constant local velocities along a circular arc. Sample commands at the tick midpoint. Negative Z is forward. Apply schedule offsets before taking the modulus or sine. Idle periods still play the same gait to isolate foot placement.

## Landing choices

All variations use a stationary stance target. At liftoff save the previous anchor. Project the neutral ankle from the moving body to generate the next. At touchdown freeze it. Conditions 2–4 fix the destination based on motion up to liftoff.

1. **Under**. Land at the neutral marker at touchdown. Follow that moving destination throughout swing.
2. **Chord**. Extend the last observed displacement of each marker linearly to the middle of the next stance.
3. **Arc**. Extend the last rigid motion along a constant turn to the same time.
4. **Touch**. Extend along the turn only to touchdown. This separates inertia from mid-stance lead.
5. **Track**. Refresh the arc prediction every swing tick. Target the same future time at the middle of the next stance.

Use only delivered transforms. The start may lack velocity. Clip the ankle radially to the two-link reach interval and **measure the result after clipping**. Keep both bone lengths. Do not translate the body, stretch links or change cadence in this comparison.

## Readouts

Record each route, speed, rate, offset, triplet order and method. Count clipped planted samples, maximum and 95th percentile horizontal drift from the first solved ankle per complete stance, peak absolute gap to the support, peak knee speed in body space, and peak swing foot speed in world space. Keep one position per tick. Compare rates separately for speed extremes. Include the worst row, counts of worse paired runs and a zero-slide control. A high speed is a warning to inspect the frame. It cannot establish a perceptual threshold.

Expect reach limits to matter on fast outside turns. A refreshed guess might help on reversals but allow an abrupt jump on the last swing tick. Reject a blanket recommendation if one route improves at another's expense. Log the cost of any later cadence change separately.
