# A controlled turn of the neighbors

Recorded 30 December 2026 after [choosing the question](question.md) and reading the studies, before writing the implementation or running the sweep. The dimensions below are constructed. We chose a tight edge after considering the angle formulas by hand. We expect a counterexample there.

## What counts as a match

A player may need to notice that a beacon is lit, or tell which way its arrow points. A designer wants to compare the arrow with two similar neighbors in a **row** and a **stack**. Keep the beacon's screen point, disk size, colors and time unchanged. Compare one arrangement at a time. Ask three separate questions.

1. Can all three disks fit without covering one another or crossing an inset?
2. Can the four distances from the target center to its neighbor centers in the two arrangements subtend one angle at a specified eye point? Allow each center to slide along its arm. Hold the target fixed.
3. Over a moving clip, can this angle stay constant as well? The positions may change every frame. We expect this stronger condition to fail in some cases that passed frame by frame.

This is a control on **angular center separation**. The apparent widths of the marks, edge gaps, scene clutter and movement of the neighbors can still differ. A perfect match can say nothing about which arrangement people prefer, notice or identify.

## Fix the geometry

- Use a flat 1280 × 720 image 640 mm wide. Pixels are square. Put a geometric eye point on the display normal through its center at 480, 720 or 1440 mm. These are example seats. Use the actual panel and eye distance in a project.
- Origin at the screen center, positive x right and positive y up. Reserve 24 px at every edge. Give each disk radius 20 px. Allow exact contact and use continuous screen coordinates. No rounding of centers. The original game layout keeps all centers 44 px from their immediate neighbor.
- For 2D put the target on the horizontal midline at x = 0 and x = 552. The outer disk in the latter row reaches the inset. Try moving the target inward in single pixels up to 44 px. Report the first shift that allows a common angle, including zero or none.
- In 3D project a point at X = 6.9 and Y = 0, camera looking along +Z with horizontal field of view 90°. Move its depth from 24 to 8 in 60 equal steps, yielding 61 samples including both ends. Draw fixed-size HUD disks at the projection and along the screen axes. At this lens the last target is at the 2D edge position by design. Repeat with a 95° lens, preserving all world positions. A wider lens changes the framing.
- Use actual rays from eye to screen. On each arm, get the angular range by testing the closest and farthest legal centers. Verify monotonicity and cross-check using another calculation. Keep the largest of all lower bounds and smallest of all upper bounds. Empty intervals fail. Use only numerical tolerance for rounding. On success pick the middle of the shared range and verify that the positions work. Count all frames, including failures.
- At the 2D edge put a possible look point directly left of the target. Try another directly above. Set both rays at the same angle from the target ray, the angle a centered 160 px offset subtends at that seat. Compare the neighbor axis with the direction toward each assumed look point in the tangent plane at the target. These points are hypotheses. We have no measured fixations.

Save the comparisons and rebuild the diagrams offline. Report when the original pixel layout remains a reasonable control. A positive result here will establish a geometric difference only. It cannot rank the layouts for people.
