# The target stayed put. The boot moved.

During an evasive step at the edge of the court, the pivot of a planted boot stayed on its mark. Its leg could no longer reach. An ordinary two-link solve pulled the ankle **214 mm short** of the intended position. The next pelvis adjustment also changed the height of the sword.

[Protocol and sources](planted-plan.md) · [Use the transfer in another game](../../skills/realism-lab/references/stride.md#redirect-a-foot-in-the-air) · [Controller](../../web/court/step.js) · [Rehearsal controller](initial.mjs)

## Replay the same root

Record the resolved root, angle, motion parameters, previous pose and requested animation on each action tick. Play that tape through each solver without feeding changes back into combat. Check both actors across the [four rehearsal routes](routes.mjs). This gives 9,204 actor poses per row. Test each removal against the final system. The removals overlap in what they can fix.

| Change | Ankle misses | Sliding intervals | Largest ankle move | Largest knee move | Both feet high |
| --- | ---: | ---: | ---: | ---: | ---: |
| First rehearsal | 107 | 64 | 168.41 mm | 181.82 mm | 44 |
| Extrapolate the landing from velocity | 0 | 0 | 139.21 mm | 124.83 mm | 110 |
| Remove early release and hit correction | 104 | 62 | 160.10 mm | 143.52 mm | 85 |
| Remove dedicated dodge steps | 0 | 0 | 138.81 mm | 115.98 mm | 38 |
| Remove lateral stagger | 0 | 0 | 124.15 mm | 115.98 mm | 106 |
| Remove the boot clearance correction | 0 | 0 | 124.15 mm | 115.98 mm | 98 |
| Full controller | 0 | 0 | 124.15 mm | 115.98 mm | 98 |

The action forecast estimates where the body will be when the foot arrives. It reuses the same displacement curve as the shove. With the landing forecast disabled, the lift and release rules still know about upcoming travel. Removing the special dodge steps reduced airtime, at the cost of a faster peak ankle move. Keeping the leg lengths fixed, the new system changes the step order, swing, body offset and arm swing together. The reduced hand errors cannot be credited to feet alone.

Aim a cubic at the new landing with the current position and derivative. This preserves velocity when retargeting. It can overshoot. We verified 114,072 scalar updates against a separate Bézier evaluation. In this deliberately difficult set 39,854 samples left the interval between the start and goal of their current segment. The [test](../../tests/landing.mjs) stresses opposing velocities. It gives no population estimate for real movement.

## Put damage and presentation back

With the live rules, include the contact pose, the held ticks and the two result sequences. Over 9,408 actor poses per version, the new system kept both soles within 1 mm on all 12,642 consecutive planted intervals. The earlier version slipped on 64 of 12,430. There were 321 landings instead of 308. The largest single change in hip height fell from 111.88 to 31.18 mm. Both recorded the same 10 incoming hits, four scoring cuts, two parries, one win and one loss. [Fixed and live results](planted.json)

The first version that passed the reach check still had 49 close boot pairs on [16 mixed routes](planted-extra.json). It also spent up to 19 consecutive ticks with both forefeet and heels high. We now give a trailing step time to settle before a dodge. We separate two short horizontal boot segments along a sampled direction and carry that correction into the pending landing. The 49 warnings disappeared and the longest unsupported run dropped to 15 ticks, but the peak ankle move increased from 127.49 to 158.19 mm. These were tuning cases.

## Try new commands

Run 24 new seeded routes for 1,440 updates each. Include the initial frame of both characters. The mixed inputs do not read combat state. Practice mode keeps both fighters in play. [Full results](planted-fresh.json)

| Observation | Rehearsal | Revised |
| --- | ---: | ---: |
| Actor poses | 69,168 | 69,168 |
| Ankle errors above 1 mm | 1,005 | 0 |
| Wrist errors above 1 mm | 328 | 0 |
| Sliding intervals / consecutive planted intervals | 576 / 82,124 | 0 / 86,070 |
| Same comparison using the midpoint | 546 | 0 |
| Landings | 2,676 | 2,605 |
| Ticks moving a foot on a stationary root | 15,488 | 12,375 |
| Close boot pairs | 389 | 0 |
| Ankle displacement, 99th percentile / worst | 93.95 / 271.21 mm | 78.08 / 137.99 mm |
| Knee displacement, 99th percentile / worst | 75.23 / 216.48 mm | 61.17 / 145.27 mm |
| Vertical hip change, 99th percentile / worst | 31.65 / 127.88 mm | 15.36 / 31.29 mm |
| Unsupported pictures / longest run | 421 / 9 ticks | 1,429 / 18 ticks |
| Incoming hits / parries / scores | 83 / 6 / 4 | 83 / 6 / 4 |

**Trade.** The support warnings went up. Eighteen ticks is 150 ms at full speed. A sidestep can have a flight phase. A walking character hovering that long may need a different gait. Check it with actual players, at the slowest intended speed and with the floor visible.

## Measurement details

Run `npm run test:plant`. Read the [measurement code](planted.mjs). The game samples at 120 Hz. For each marked plant we measure two rigid sole points at local Z of −44 and +91 mm and Y of −104 mm. A slide is horizontal displacement over 1 mm between consecutive planted samples. The midpoint check uses full 3D displacement from the earlier planted point. The revised controller reconstructs the interpolated ankle in floor space. Hold frames can extend a run. An interval containing a swing on either end is excluded from slide counts. The number of excluded intervals depends on the controller.

For a support warning, both measured points on each foot must be more than 3 mm above the floor. We flag close boots if any of three samples along one boot come within 120 mm of any of three on the other. This is a proximity test. It cannot prove that detailed shoes, thighs, armour or cloth never intersect. Positions at the midpoint cannot establish the worst case over the full curve. We did not evaluate stairs, moving platforms or motion capture.
