# Can the spool touch down while you still hold it?

Carry the spool to the right stand and pause. In one replay let go. In another pull away and cancel. **Up to the end of the pause the game has exactly the same information.** Could we soften the landing by lowering the spool during that pause and still show that the player can take it back?

[Westling and Johansson, Fig. 1](https://www.cns.nyu.edu/~david/courses/sm12/Readings/Westling1987.pdf) measured a careful lift and replacement. The object touched the table before the grip unloaded. [Luciw, Jarocka and Edin, Fig. 2 and Table 1](https://www.nature.com/articles/sdata201447.pdf) recorded replacement and finger release separately in another lift task. Their release interval runs from support contact to release by both digits. Both tasks involved putting an object back. We borrow the distinction between events. The sideways transfer, gesture paths and animation times below are our own.

This plan follows the [grip projection](../pin/) and [static shadow checks](../paint/). We have seen those results. It precedes the moving comparisons below.

## Hold the same point

Start after pickup with the marked spool 12 mm up. Keep yaw zero and both shadows driven by the drawn height. Use the existing overhead and oblique cameras. For each view, project the local grip `(0,26,6)` on a **seated** spool with foot `(q,0)` in table X,Z. This supplies that view’s pointer. All versions receive the same pointer sequence within a view. Solve [pin](../pin/pin.mjs) at the drawn height every tick through up, with its usual stops.

Use a simple test rule. The stands are at q = −42 and +42 mm. An up within 6 mm of the right center, including the boundary, commits once at the requested q and height zero. A miss or cancellation restores the left seat with zero commits. End the grip before that reset. Use the seated solution for eligibility throughout so changing height cannot move its own trigger. Verify commit count, final pose and a fresh grab at the seated grip on the next tick. Record any stop, failed solve or grip error over 0.000001 px.

## Four ways down

For progress p from 0 to 1 use `s = p²(3 − 2p)` and height `12 + (floor − 12)s` in mm. All versions finish on the release tick.

| Version | While held |
| --- | --- |
| Hover | Stay at 12 mm. |
| Seat | Lower to a floor of zero over six ticks in range. |
| Reserve | Same clock, stopping at 3 mm, where the contact rim has faded out. |
| Distance | Same 3 mm floor. Set p to `max(0, 1 − abs(q − 42)/6)` each tick. |

Start each clock at zero. Count up one tick when both ends of an interval are in range. Count down one when the new endpoint is out. Otherwise hold. Clamp the count to 0–6 and divide by six for p. Up and cancel go straight to the terminal state.

## Replays

Count ticks at 60 Hz. Start each row at (0, −42). Pairs below give (tick, q in mm). Interpolate linearly between pairs and hold until the stated terminal event.

| Gesture | Held samples | Event |
| --- | --- | --- |
| Pause | (12, 42), (20, 42) | Up at (21, 42) |
| Pull away | Same through tick 20, then (26, 24), (32, 24) | Cancel at (33, 24) |
| Slow approach | (12, 30), (24, 42) | Up at (25, 42) |
| Correct near the edge | (12, 37), (20, 37), (23, 40) | Up at (24, 40) |
| Fast reversal | (5, 51) | Up at (6, 48) |
| Just outside | (5, 51) | Up at (6, 48.25) |

The slow approach gives the two 3 mm versions matching progress over the last 6 mm. Check that control. The reversal tests a destination first sampled on up. The pause and pull-away must match through tick 20 within each version.

## What could reverse the choice?

1. **Motion caused by lift.** Project the bottom center `(x,h,z)` and the base of the cast footprint `(x + 0.72h, 0, z + 0.36h)`. For each marker subtract its own projected position for the same pointer at zero lift. Record the length of the change in this residual each tick, the maximum and the step on up. Include the whole approach so moving a jump earlier earns no credit. End before a reset to the left. The cast marker is our primary motion measure. It is a geometric reference inside a soft shadow.
2. **Contact that comes undone.** Count entries to zero height while held, departures from zero before up and horizontal travel of the foot over consecutive held samples at zero. Report the pull-away separately. A person can deliberately set down an object and lift it again.
3. **What still shows a hold?** At ticks 12–20 of the pause and correction, compare each held picture with an immediate successful placement at that same q. Count changes of at least 12 byte levels in any RGB channel. Give the number of held samples with zero qualifying pixels. Repeat at 1, 4 and 32. Also compare consecutive pictures through release. Record the largest count of changed pixels in any sampled consecutive pair and the count on up.

Use 288 × 216 boards at 1× in both rooms. For a covered comparison ignore pixel centers within 24 px of the pointer in either frame. For a stationary pair the same disk covers both. This approximates a finger left in place and prevents the finger’s disappearance from supplying an answer. Repeat uncovered and with the disk shifted 6 px left. Use the rendered board alone. A match at 12 can still contain smaller changes. These counts cannot establish what a player perceived.

## Budget and decision

Run geometry throughout, also at 960 × 600. For pixels use pause ticks 10–21, pull-away 21–32 after the shared prefix, slow 17–25, correction 10–24 and reversal 5–6. The miss is a state check. This budgets 400 small frames across the four versions and two cameras. Add at most 32 small frames for seated references, repeats and shadows-off checks at q = 42 with h = 0, 3 and 12. A repeated pose should match exactly. Stream comparisons in memory and keep numeric records only.

A candidate for a first showing must preserve the grip, rules and recovery. Require a smaller peak cast step than Hover on the pause and slow approach in **both** small views, with no larger peak on the correction or fast reversal. Treat differences within 0.000001 px as ties. Set aside a candidate if any held sample in either stationary comparison matches placement at 12 under the centered cover where Hover still differs. Report whether changing the cover or cutoff changes that decision. Keep qualifying alternatives side by side. If none qualifies, keep Hover. For a game built around fast edge drops, a tie there alone favors the simpler route. A later showing would ask separately whether the player thought the spool was supported, whether it was still theirs to move and which motion they preferred.
