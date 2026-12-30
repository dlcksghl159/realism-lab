# A cheaper second look

This addition follows the [main run](plan.md). We saw the alarm on clear 38 and the rounded B cast before designing it. The two mirrored cases remain unopened. Preserve the original columns for every trial and compare them after adding this test.

**Can a conservative search settle the ambiguous cases?** Keep the 32 tick intervals. Start with one enclosing box per interval. Skip the interval if that box misses. If it overlaps, test the actual midpoint pose. Return a hit as soon as any midpoint overlaps. Otherwise search the earlier half, then the later one. After eight splits, mark an interval with only a guard overlap as unresolved. Continue looking for a witness elsewhere. Give a witness precedence over unresolved intervals, and call the entire trial clear only when all branches were rejected.

In the 3D shape-margin runs, cap the guard's requested radius at 0.016. This keeps Jolt's ideal rounding fixed while enlarging the box. The original fixed grid instead keeps the margin *setting* fixed. Its guards can have a larger effective radius. The independent rounded-geometry check is also an addition prompted by the first results.

Count only the stationary overlap calls made inside this search. Record the first witness found by the traversal, without treating it as the earliest physical contact. The search stops at 1/256 tick. Expect it to resolve sharp 38 and rounded B as clear with fewer than 1,024 calls each. Check all primary and challenge rows. Keep disagreements and undecided outcomes. This depth is an explicit diagnostic budget, with no claim about the ideal depth in a game.
