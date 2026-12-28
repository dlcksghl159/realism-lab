# Check the decoded clock at two scales

The [profile screen](mesh-plan.md) found a common setting for the clock. Keep tier 0 and add 0.02 mm at each mesh. Encode, stream and decode the actual game parts before measuring again. There are two different risks.

## A tooth that only hits once per revolution

Quantizing the Cartesian coordinates can make nominally identical teeth differ. Recover the same positive Z shoulder as before from all three decoded wheels, tolerating 0.002 mm of axial quantization. Keep the decoded pivots and the signs and ratios of the [game rotations](../../web/moon/movement.js). Check the angular law on the actual objects. Sweep both contacts through their complete repeat period, including both ends, at 120 steps per pitch. Count area over 0.000001 mm² and the maximum gap as before. The 48 and 33 tooth pair repeats after 528 pitches. The 33 and 20 tooth pair repeats after 660. The two sweeps exhaust the sampled alignments of each pair, without checking identical pairs again just to bring the third wheel home. Record all sampled pairs and the first index of any failure. Require the same zero overlaps and maximum 0.15 mm gap on both.

These are double precision calculations on the delivered vertex coordinates. The straight section represents the rims. No claim about intermediate times, the other axial sections, skinning, manufacturing or the final GPU transform.

## A gimbal in any orientation

The outer frame, three rotating rings and lunar sphere are rigid. Exclude the pins and collars that intentionally go through a bearing. Tag their triangles separately before packing and report the counts. Keep every other triangle including jewels, supports and feet. Check that the four moving pivots coincide with the stated center. Bound each part's occupied radii around that center on the decoded geometry, including the **interior** of every face.

An upper bound is the largest vertex radius. A lower bound for a triangle is the smallest signed projection of its vertices on the direction toward its centroid. Clamp to zero if the centroid is the origin or the projection is negative. A convex combination of the vertices stays between those projection limits. Its length is at least its projection. The bounds survive rotations that fix the common center, including compounded rotations. Require a strictly positive interval between consecutive shells after an inward safety allowance of 0.001 mm on each bound. Report the narrowest gap. If two bounds overlap we have learned nothing about collision there. Keep that result and use a tighter test before asserting clearance.

A pedestal wheel is outside this shell test. No claim about the pins, mounting, a translation away from the pivot or clearance to the rest of the workshop.
