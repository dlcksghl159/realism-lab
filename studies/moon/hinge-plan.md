# Does the lid clear the legs?

A mechanical test suggested by a visual fault. The first side render showed gold struts coming through the green cover. The rear view of the fully open wings looked clear. We had already built and seen both poses before writing this plan. We have yet to measure crossings or intermediate poses.

## Pair the changes

Keep the legs at their authored rest positions during opening. Compare the original recessed sockets and a wider set attached to outriggers on the lower case. Keep lengths and the bend plane rule. In centimetres, mirror the X coordinates below to get the other side.

| Wider rig | Hip XYZ | Ankle XZ |
| --- | --- | --- |
| Front | 1.166, 0.814, −1.223 | 2.154, −2.428 |
| Middle | 1.39, 0.667, 0.0 | 2.926, −0.16 |
| Rear | 1.465, 0.59, 1.19 | 2.465, 2.596 |

For each rig test three paths. Let f = 0, 1/60, …, 1. First roll about local Z by 32f degrees then fan about Y by 48f degrees, mirrored by side. Use the cover pivot as origin. Compare this with a rise of 0.72 cm in the first 36% of the travel followed by those rotations in the remaining 64%. Also try the same path with 1.15 cm rise. Use linear progress through each segment for sampling. Any change of speed along the same path in the final game gets a separate check.

## Count

At each sample and on each side, take each leg (three parts together) and its own wing cover. Cast finite edge segments against the other mesh in both directions. Count a leg as crossed if a surface hit occurs strictly inside an edge, allowing 0.00001 cm of tolerance at the ends. Use all triangles on those parts in each of the three mesh budgets. Keep the same progression for the corresponding samples.

Report how many of the 61 poses have any crossing, which leg, whether the endpoints miss the problem, and the change in vertical travel. Prefer the shortest rise without crossings across mesh budgets. If all fail, publish the negatives and test an amended path separately.

## Limits

Only check leg versus lid. The shell hinge and mounts intentionally overlap their fittings. The test says nothing about clearance against the dial, the opposite shell, scenery or other legs. It can miss complete enclosure, coplanar faces, contacts between samples and hits on an edge endpoint. These are geometric witnesses. No mass, collision response or material flex is simulated. No statement about animated walking follows from a resting pose.
