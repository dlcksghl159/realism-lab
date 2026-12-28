# Can a small set of points cover every blend?

[Prior check](skin-surface-plan.md) · [First surface result](skin-surface-pair.json)

The first run at commit `23ed649` kept the agreed budgets on the two blades and four boots. It missed the left rear panels in motion. The largest error is 7.204 mm at tick 13.375 on Ember. Two groups, both on that side, contain all 109,521 over-budget positions. Never infer full-surface accuracy from the selected markers.

Try three methods at the same 0.55 stopping ratio over the first five seconds.

- Keep the original 21 landmarks per person.
- Add the point furthest from each joint in its bind space. Preserve all weights at that vertex.
- For each joint find the local box of **all points with nonzero weight**. Use the corners with full weight on the joint and the smallest tolerance of any affected point. At a given time, the difference between two affine transforms at a point in the box is a convex combination of their differences at the corners. Its length is bounded by the largest of their lengths. A weighted blend of such vectors obeys the same bound when weights are fixed, nonnegative and sum to one. Check source-to-file errors separately. Corner checks do not bound other times.

Prefer a conservative method if it fits within 140% of the regular 120 Hz animation payload. If it costs more, try lifting the stopping ratio to 0.7 while checking the original fit times and fresh in-between samples. If both miss, try an iterative pass that adds the worst vertex outside the budget. The file still has to pass actual imports. Include both bounds and counterexamples. Reserve the in-place clips and the extra eight subframes per tick for the second check.
