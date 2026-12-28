# A brake setting meets a wall

The gait and 1/15 s velocity ramp passed all 768 paths on an empty plane with a scripted heading. We have not yet tried these choices on directional controls with collision. Does a stop stay precise around cover? How much of the model would go through the wall if the physical footprint just fit the green case?

## Release on a line

Approach a line at 6, 12 or 18 cm/s on a flat surface. Issue a release **at the next tick** after it arrives. At the time of the event the centre is 1, 2, 3, 4, 5, 6, 8 or 10 mm from the line. Vary the fraction of a tick until application over 0, 1/4, 1/2 and 3/4, with 60, 90, 120 and 240 Hz. Report whether the centre stops strictly beyond the line, not whether a guard sees the player. Compare the chosen brake (270 cm/s²), double braking and an instant stop. Acceleration to a nonzero request always stays at 270 cm/s². The stepper updates velocity before advancing the centre.

## Walk into a wall

Use a wall at X = 0, solid to the right. The centre starts 9 cm from its collision limit, Z = 0. Use a 3.8 cm disk, [sweep and slide](../../skills/realism-lab/scripts/motor.mjs), and the same rates, speed commands and three braking choices. Resolve each collision before animating. Remove the blocked component from the velocity. Start facing the wall, along the wall, or facing away. Turn towards each nonzero request with a cap of either 5 or 8 rad/s. Hold the yaw when input stops. Plan feet from the delivered motion with the 1/30 s observation window and 15 swings per second. Let the gait settle after stopping. Start with either triplet. Keep the covers shut, feelers static and body level.

- **Square**. Approach head-on for 2 s, hold still for 0.5 s, reverse for 1 s and stop for 0.5 s.
- **Slide**. Aim 30° left of the wall normal for 2 s, turn along the wall for 0.5 s, head away at 45° for 1 s and stop for 0.5 s.
- **Zigzag**. Angle 25° to alternating sides of the wall normal every 0.25 s for 2.5 s, reverse directly away for 1 s and stop for 0.5 s.

Report the total and identity of trials with reach-limited stance, peak knee speed relative to the body, peak swing speed, support loss and stuck recovery. At every tick that can affect a wall extremum, project the actual high-detail vertices (or a convex hull) of the six leg assemblies and closed body onto the wall normal. Measure peak plane penetration and the terminal settled gap on Square just before reversing. Compare the same replay against virtual radii 2.8, 3.2, 3.5, 3.8, 4.1, 4.4 and 4.7 cm by translating the whole path. That equivalence only holds for this single flat wall. Count what part touches the wall first. Report any settling gap over 10 mm. Treat wall intersections over 0.1 mm as a visual defect. Check the maximum across tests, including transient poses. This is a screen for a proxy shape, not a universal acceptable gap.
