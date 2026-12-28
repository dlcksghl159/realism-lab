# Less zoom during a sidestep

The [portrait study](desk-turn.md) kept the tips in frame at both cadences with the step forecast, at the cost of 1,429.497 m of summed depth changes at 60 Hz, up from 857.427 m. The first change to angle and damping alone made exits worse. Some zoom would be tolerable in a film shot. This movement happens on a phone while a person is touching the screen.

We used those routes to develop one more setting. Restore the original flank of 1.175 rad and retreat rate of 4.7. Keep the new 5.55 orbit rate, 1.37 limit and the projected step. Extending the forecast only during a step left a few other swings outside. Try small increases in the neutral span term.

| Span coefficient | Tip exits | Depth travel in m | Peak eye step in mm | Actor samples below 110 px |
| --- | ---: | ---: | ---: | ---: |
| 5.20 | 0 | 1,009.814 | 666 | 1,444 |
| 5.25 | 0 | 920.949 | 672 | 1,473 |
| 5.30 | 0 | 838.178 | 678 | 1,517 |
| 5.35 | 0 | 763.119 | 684 | 1,567 |
| 5.40 | 0 | 695.371 | 689 | 1,618 |

Take 5.35. It reduced movement by about a tenth against the speed preference while keeping the small count below that of the first step version. Treat the table as development data. We already saw previous routes while choosing it.

**Check.** Freeze this choice and compare the speed preference with the selected setting on the same 20 portrait configurations. Use 40 practice routes, seeds 73321 to 73360. Sample each tick and every fourth tick. Then repeat the interval sequence 2, 2, 3, 1, 2, 5, 2, 7, 2, 1, 1, 2 ticks. Use elapsed simulation time in the camera filter. This tests uneven samples. It does not test browser interpolation or GPU cost. Report every new exit and mark counts of the enemy point outside during a readable attack as a subset. Keep the older results alongside.
