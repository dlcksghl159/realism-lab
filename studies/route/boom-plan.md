# Can the camera get through the door?

A wall can miss the line to the camera while cutting through the near plane. A very large safety margin can pull the camera into the player's back even when the lens fits. Test both failure modes before choosing a controller for the delivery route.

## Geometry

The anchor is fixed. Hold orientation and projection fixed during one outward sweep. The eye lies at distance `d` from the anchor along the back axis. Let `n` be the near distance, `h = n tan(vertical field of view / 2)`, and `w = h × aspect`. The camera occupies the **solid pyramid** from the centered rectangle at `d − n`, with half sizes `w, h`, to its tip at the eye. A valid extension must clear the axis-aligned boxes at every distance from `n` through `d`. Count initial overlap separately. Such a position may need a new anchor or a shorter near plane.

The motivating references are [Godot's spring arm](https://docs.godotengine.org/en/stable/tutorials/3d/spring_arm.html), [a Unity orbit camera with near-plane casting](https://catlikecoding.com/unity/tutorials/movement/orbit-camera/) and [Eberly on separating axes](https://www.geometrictools.com/Documentation/MethodOfSeparatingAxes.pdf). We compare geometric policies in independent code. This is not a benchmark of their implementations.

## Fixed sample

Use [fixtures.mjs](fixtures.mjs) exactly. It defines 6,912 placements across a door, a post, an overhead obstruction, a corner, an aisle and a clear control. The 1,152 placements per group cross four aspects, three vertical fields of view, three near distances and 32 seeded poses. The obstacles intentionally probe the edge of the gate. Frequencies here do not estimate how often a shipping game will clip.

Compute first contact, capped at desired extension, for five policies with **no added margin**.

1. One ray to the eye.
2. The center ray and four parallel paths traced by the near-plane corners.
3. A ball centered on the near rectangle, radius `max(n, hypot(w,h))`. It contains the pyramid.
4. A rectangular box around the whole pyramid, oriented to the camera.
5. The actual pyramid swept along its axis.

Use an independent reference. For a point with local coordinates `x, y, z` along right, up and back, constrain `z ≥ 0`, `|x| ≤ w`, `|y| ≤ h` and minimize `z + n max(|x| / w, |y| / h)` inside each obstacle. The minimum over obstacles, clamped to the allowed interval, gives first contact. Split the maximum into four linear pieces and enumerate intersection vertices. Cross-check a deterministic subsample with a general linear programming solver. The reference must not call the browser collision routines.

## Decision

Exclude starts that already intersect at the minimum length from distance rates and disclose their count. Report false clearance when a returned distance exceeds the reference by more than 0.01 mm. Count unnecessary retraction over 10 mm and publish median, 95th percentile and maximum shortfall in millimetres, including zeros. Use nearest rank for the 95th percentile. Include each group, the negative control, an entire missed case and the largest pull-in. Compare at the same field of view.

Accept a policy only with zero false clearances, no false contact on clear controls and 95th percentile shortfall at most 10 mm. Prefer the smallest maximum shortfall among passes. Reject the distance test itself if either independent reference disagrees by more than 0.01 mm on a nondegenerate cross-check. Report costs separately. No conclusion about comfort, rotation between ticks, framing an animated character, or visibility through a mesh follows from a successful cast. Test the chosen method again on the playable route.
