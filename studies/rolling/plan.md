# Before measuring the tread

The cart's old wheel animation uses an axle height and travel radius of 0.174. The tire mesh has a round section and 23 raised blocks. We have read the construction code, without measuring its vertex contacts. We want to separate three promises when a player reverses slowly beside a straight floor line.

1. The lowest point meets the floor.
2. A point bearing on the floor stays still while it carries the load.
3. A camera or crate attached to the axle moves smoothly.

## Model

Use game units. Keep the axle parallel to +X, with +Y up and increasing travel s toward −Z. Project all vertices onto the y,z plane relative to the axle. The floor is rigid, flat and infinite. Prescribe the travel of the axle. Start at the authored angle and keep rotations unwrapped. Require the axle to be strictly inside the convex hull. At a tie either extremal point can witness contact, and the one farther toward −Z starts the next forward pivot.

Compare the old 0.174 circle, a version that adjusts just the height, and a polygon rolling without slip. Also ask whether matching the perimeter with a circle fixes local errors. For the cart use `cart().root.children[2].geometry` in Node, with the old formula kept independent of any later animation changes. Use the same rigid mesh across treatments.

## Tests and possible failures

- Start with a square, a rectangle with an offset axle, a flat initial contact and distances on both sides of zero. Include repeated vertices, interior points, multiple turns and invalid axles. A full turn should travel the convex hull perimeter.
- Test 4,096 equally spaced phases per cycle. Measure the signed floor gap and the absolute horizontal speed of the lowest material point relative to unit axle speed. For a floating wheel the latter is a discrepancy at the bottom, not an observed friction force. Check the contact point in world coordinates on intervals with one pivot. For the cart also measure rotation after 4.5 units of travel.
- Keep a separate asymmetric section in reserve. Rotate the points `(−0.63, −0.25), (−0.27, −1.03), (0.41, −0.72), (1.04, 0.10), (0.19, 0.73), (−0.48, 0.55)` by +0.31 radians in the y,z plane. Include a duplicate and the origin. Test both directions at scales 0.0001, 1 and 10000. Retain failures. This local plan has no external timestamp.
- Independently integrate the maximum support from pairwise changes in the lowest point. Check selected signed distance and pose pairs from the JavaScript implementation. For ordinary scales target normalized errors below `1e−9` at these short distances.
- Budget for the cost of strict contact. Report the peak-to-peak vertical travel and the jump in vertical speed on a change of pivot. Test a deliberately coarse regular octagon representing an intended smooth tire. If following the visible facets creates height changes that vary with level of detail, a separate smooth rolling surface may better preserve that intent. No player judgments, tire deformation or collision impulses are measured.
